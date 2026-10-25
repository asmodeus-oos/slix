/* PAGE-134 done — /admin/finance/forecasting */

import { Activity, Clock, ListChecks, TrendingUp } from "@/components/icon";
import { AdminShell } from "@/components/admin/admin-shell";
import { Tile } from "@/components/ui/tile";
import { Badge } from "@/components/ui/badge";
import { AhKpi, AhCard, AhTableWrap, AhTh, AhTd, AhMeter } from "@/components/admin-heat/ah-ui";
import {
  AhForecastScenarios,
  AhForecastAssumptions,
  AhForecastEvents,
  ahUsd,
} from "@/components/admin-heat/admin-data";

export const metadata = { title: "Forecasting & reserves" };

/* Cash-flow float forecasting: probability-weighted scenario model for the
   next 30 days across supplier floats, refund reserve and season launches.
   Model is a display surface — actual float moves wire out via page 131. */

/* probability-weighted: optimistic 25%, baseline 60%, pessimistic 15% */
const probs = [0.25, 0.6, 0.15];
const pWeighted = (pick: (s: (typeof AhForecastScenarios)[number]) => number) =>
  AhForecastScenarios.reduce((a, s, i) => a + probs[i] * pick(s), 0);

const expRevenue = pWeighted((s) => s.revenueCents);
const expCogs = pWeighted((s) => s.cogsCents);
const expMargin = ((expRevenue - expCogs) / expRevenue) * 100;
const expReserve = pWeighted((s) => s.refundReserveCents);
const nextEvent = AhForecastEvents[0];

export default function ForecastingPage() {
  return (
    <AdminShell
      title="Forecasting & reserves"
      subtitle="Probability-weighted float requirements across supplier sides and refund reserve"
      actions={
        <Badge tone="accent" dot={false}>
          FINANCE_DIRECTOR scope
        </Badge>
      }
    >
      <div className="space-y-4">
        {/* KPI strip */}
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <AhKpi label="Expected revenue (30d)" value={ahUsd(expRevenue)} deltaPct={9.2} hint="probability-weighted scenarios" />
          <AhKpi label="Expected COGS" value={ahUsd(expCogs)} hint={`margin ${expMargin.toFixed(1)}%`} />
          <AhKpi label="Refund reserve need" value={ahUsd(expReserve)} hint={expReserve >= 53_100 ? "baseline-weighted" : ""} deltaPct={0} />
          <AhKpi label="Next catalyst" value={nextEvent.date} hint={`${nextEvent.label} — +${nextEvent.liftPct}% lift`} />
        </div>

        {/* Scenario table */}
        <div className="grid gap-3 lg:grid-cols-12">
          <div className="lg:col-span-8">
            <AhTableWrap label="Scenario table">
              <thead>
                <tr>
                  <AhTh>Scenario</AhTh>
                  <AhTh align="end">Probability</AhTh>
                  <AhTh align="end">Revenue</AhTh>
                  <AhTh align="end">COGS</AhTh>
                  <AhTh align="end">Gross margin</AhTh>
                  <AhTh align="end">Refund reserve</AhTh>
                  <AhTh align="end">Float need</AhTh>
                </tr>
              </thead>
              <tbody>
                {AhForecastScenarios.map((s, i) => {
                  const margin = ((s.revenueCents - s.cogsCents) / s.revenueCents) * 100;
                  const share = (s.revenueCents / pWeighted((x) => x.revenueCents)) * 100;
                  const tone = i === 0 ? "ok" : i === 1 ? "accent" : "warn";
                  return (
                    <tr key={s.key}>
                      <AhTd>
                        <span className="flex items-center gap-2">
                          <Badge tone={tone} dot={false}>
                            {s.key}
                          </Badge>
                        </span>
                      </AhTd>
                      <AhTd align="end">
                        <div className="flex items-center justify-end gap-2">
                          <AhMeter value={s.revenueCents} max={AhForecastScenarios[0].revenueCents} color={tone === "ok" ? "var(--ok)" : tone === "accent" ? "var(--accent)" : "var(--warn)"} height={4} label={`${s.key} revenue scale`} />
                          <span className="tnum w-10 font-mono">{s.probability}</span>
                        </div>
                      </AhTd>
                      <AhTd align="end" className="font-mono font-semibold text-ink">
                        {ahUsd(s.revenueCents)}
                      </AhTd>
                      <AhTd align="end" className="font-mono text-ink-soft">
                        {ahUsd(s.cogsCents)}
                      </AhTd>
                      <AhTd align="end">
                        <span className={`tnum font-mono font-semibold ${margin >= 30 ? "text-ok" : "text-ink"}`}>
                          {margin.toFixed(1)}%
                        </span>
                      </AhTd>
                      <AhTd align="end" className="font-mono text-ink-soft">
                        {ahUsd(s.refundReserveCents)}
                      </AhTd>
                      {/* float requirement = COGS side brackets */}
                      <AhTd align="end">
                        <span className="tnum font-mono text-ink-soft">
                          {share.toFixed(0)}% of peak
                        </span>
                      </AhTd>
                    </tr>
                  );
                })}
              </tbody>
            </AhTableWrap>
          </div>

          {/* Event catalysts */}
          <AhCard title="Season & event catalysts" note="historical lift applied" icon={<TrendingUp className="size-4" />} className="lg:col-span-4">
            <ul className="flex flex-col">
              {AhForecastEvents.map((e, i, arr) => (
                <li key={e.date} className={`py-3 ${i < arr.length - 1 ? "border-b border-line" : ""}`}>
                  <div className="flex items-center justify-between gap-2">
                    <span className="tnum font-mono text-2xs font-bold text-ink-soft">{e.date}</span>
                    <Badge tone="accent" dot={false}>
                      +{e.liftPct}%
                    </Badge>
                  </div>
                  <p className="mt-1 text-[13px] font-semibold text-ink">{e.label}</p>
                  <div className="mt-1.5">
                    <AhMeter value={e.liftPct} max={100} color="var(--accent)" height={4} label={`${e.label} lift ${e.liftPct}%`} />
                  </div>
                </li>
              ))}
            </ul>
          </AhCard>
        </div>

        <div className="grid gap-3 lg:grid-cols-12">
          {/* Assumptions */}
          <AhCard title="Model assumptions" icon={<ListChecks className="size-4" />} className="lg:col-span-7">
            <ul className="space-y-2.5">
              {AhForecastAssumptions.map((t, i) => (
                <li key={i} className="flex items-start gap-2 text-[13px] text-ink-soft">
                  <Activity className="mt-0.5 size-3.5 shrink-0 text-accent" aria-hidden />
                  {t}
                </li>
              ))}
            </ul>
          </AhCard>

          {/* Reserve desk */}
          <AhCard title="Reserve desk memo" note="daily snapshot" icon={<Clock className="size-4" />} className="lg:col-span-5">
            <dl className="flex flex-col">
              {[
                { k: "Reserve requirement (month)", v: ahUsd(Math.max(...AhForecastScenarios.map((s) => s.refundReserveCents))) },
                { k: "Refund reserve today", v: ahUsd(48_900) },
                { k: "Open claim exposure", v: ahUsd(9_988) },
                { k: "Reserve as % of expected revenue", v: `${((expReserve / expRevenue) * 100).toFixed(1)}%` },
              ].map((row, i, a) => (
                <div key={row.k} className={`flex items-baseline justify-between py-2.5 ${i < a.length - 1 ? "border-b border-line" : ""}`}>
                  <dt className="text-[13px] text-ink-soft">{row.k}</dt>
                  <dd className="tnum font-mono text-[13px] font-semibold text-ink">{row.v}</dd>
                </div>
              ))}
            </dl>
            <p className="mt-2 text-2xs text-ink-faint">
              Pessimistic branch governs the reserve: size against the 15% case so a Black-Friday-away chargeback spike
              never breaches the float. The memo only reads the ledger — it never posts.
            </p>
          </AhCard>
        </div>

        <Tile tint="sage" className="p-4">
          <p className="text-xs text-ink-soft">
            Forecast seeds come from the trailing 7-day delivery curve and season-launch history — not the journal. Before
            any recommendation turns into cash movement it must first hit{" "}
            <strong className="text-ink">Payout wire engine</strong> (page 131) with dual approval, then post as its
            ledger journal.
          </p>
        </Tile>
      </div>
    </AdminShell>
  );
}
