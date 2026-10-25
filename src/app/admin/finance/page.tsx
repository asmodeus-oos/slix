/* PAGE-122 done — /admin/finance */

import { Coins, Gamepad, Percent, Wallet, Zap } from "@/components/icon";
import { AdminShell } from "@/components/admin/admin-shell";
import { Tile } from "@/components/ui/tile";
import { Badge } from "@/components/ui/badge";
import { AhKpi, AhCard, AhDelta, AhTableWrap, AhTh, AhTd, AhLegend } from "@/components/admin-heat/ah-ui";
import { AhLines } from "@/components/admin-heat/ah-charts";
import {
  AhPnlKpis,
  AhPlSeries,
  AhGameLeaderboard,
  AhGateways,
  ahUsd,
} from "@/components/admin-heat/admin-data";

export const metadata = { title: "Finance home" };

/* Executive financial command center (huge_plan PAGE-122). KPI strip, 14-day
   P&L burn chart (line SVG, token colors only), game profitability
   leaderboard, and a gateway health strip. All accounting remains read-only —
   posting happens exclusively in /admin/finance/ledger/adjustments.        */

export default function FinanceHomePage() {
  return (
    <AdminShell
      title="Finance home"
      subtitle="GMV, net revenue, supplier COGS and gateway health — refreshed on settlement"
      actions={
        <Badge tone="accent" dot={false}>
          FINANCE_DIRECTOR scope
        </Badge>
      }
    >
      <div className="space-y-4">
        {/* KPI strip */}
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          <AhKpi
            label="GMV today"
            value={ahUsd(AhPnlKpis.gmvTodayCents)}
            deltaPct={AhPnlKpis.gmvDeltaPct}
            hint="vs same weekday"
          />
          <AhKpi
            label="Net profit (30d)"
            value={ahUsd(AhPnlKpis.netProfitMonthlyCents)}
            deltaPct={AhPnlKpis.netProfitDeltaPct}
            hint="after COGS + fees"
          />
          <AhKpi
            label="Avg order value"
            value={ahUsd(AhPnlKpis.aovCents)}
            deltaPct={AhPnlKpis.aovDeltaPct}
            hint="trailing 7 days"
          />
          <AhKpi
            label="Merchant fee loss"
            value={AhPnlKpis.merchantFeeLossRate.toFixed(2) + "%"}
            deltaPct={AhPnlKpis.merchantFeeDeltaPct}
            inverse
            hint="of GMV — gateway MDR"
          />
          <AhKpi
            label="Refund rate"
            value={AhPnlKpis.refundRate.toFixed(2) + "%"}
            deltaPct={AhPnlKpis.refundDeltaPct}
            inverse
            hint="of paid orders"
          />
        </div>

        <div className="grid gap-3 lg:grid-cols-12">
          {/* Burn / P&L chart */}
          <AhCard
            title="Revenue vs COGS vs overhead"
            note="14-day trailing window, daily settlement basis"
            icon={<Zap className="size-4" />}
            headerExtra={<Badge tone="neutral" dot={false}>USD, integer cents</Badge>}
            className="lg:col-span-8"
          >
            <div className="h-44">
              <AhLines
                height={176}
                series={[
                  { label: "Revenue (net merchandise)", values: AhPlSeries.map((d) => d.revenueCents), color: "var(--accent)" },
                  { label: "Supplier COGS", values: AhPlSeries.map((d) => d.cogsCents), color: "var(--warn)" },
                  { label: "Overhead burn", values: AhPlSeries.map((d) => d.overheadCents), color: "var(--danger)" },
                ]}
              />
            </div>
            <div className="mt-1.5 flex justify-between px-0.5 text-2xs text-ink-faint">
              <span>{AhPlSeries[0].day}</span>
              <span>{AhPlSeries[Math.floor(AhPlSeries.length / 2) - 1].day}</span>
              <span>{AhPlSeries[AhPlSeries.length - 1].day}</span>
            </div>
            <div className="mt-2">
              <AhLegend
                items={[
                  { label: "Revenue", color: "var(--accent)" },
                  { label: "COGS", color: "var(--warn)" },
                  { label: "Overhead", color: "var(--danger)" },
                ]}
              />
            </div>
          </AhCard>

          {/* Month summary */}
          <AhCard title="Month to date" icon={<Wallet className="size-4" />} className="lg:col-span-4">
            <dl className="flex flex-col">
              {[
                { k: "GMV", v: ahUsd(8_642_100) },
                { k: "Supplier COGS", v: ahUsd(6_069_400) },
                { k: "Gateway fees", v: ahUsd(199_610) },
                { k: "Refunds & CB", v: ahUsd(41_290) },
                { k: "Overhead burn", v: ahUsd(245_150) },
                { k: "Net profit", v: ahUsd(2_084_000) },
              ].map((r, i, a) => (
                <div
                  key={r.k}
                  className={`flex items-baseline justify-between py-2.5 ${i < a.length - 1 ? "border-b border-line" : ""}`}
                >
                  <dt className="text-[13px] text-ink-soft">{r.k}</dt>
                  <dd className="tnum font-mono text-[13px] font-semibold text-ink">{r.v}</dd>
                </div>
              ))}
            </dl>
            <p className="mt-2 text-2xs text-ink-faint">
              True-up runs nightly 04:00 UTC against gateway recon files (trial balance page 132).
            </p>
          </AhCard>
        </div>

        {/* Game profitability leaderboard */}
        <div className="grid gap-3 lg:grid-cols-12">
          <div className="lg:col-span-8">
            <AhTableWrap label="Game profitability leaderboard">
              <thead>
                <tr>
                  <AhTh>Game</AhTh>
                  <AhTh align="end">Units (30d)</AhTh>
                  <AhTh align="end">GMV (30d)</AhTh>
                  <AhTh align="end">Net margin</AhTh>
                  <AhTh align="end">Trend</AhTh>
                </tr>
              </thead>
              <tbody>
                {AhGameLeaderboard.map((g) => (
                  <tr key={g.game}>
                    <AhTd>
                      <span className="flex items-center gap-2 font-semibold text-ink">
                        <Gamepad className="size-4 text-ink-faint" aria-hidden />
                        {g.game}
                      </span>
                    </AhTd>
                    <AhTd align="end">{g.units.toLocaleString("en-US")}</AhTd>
                    <AhTd align="end" className="font-mono">
                      {ahUsd(g.gmvCents)}
                    </AhTd>
                    <AhTd align="end">
                      <span
                        className={`font-mono font-semibold ${
                          g.marginPct >= 30 ? "text-ok" : g.marginPct >= 20 ? "text-ink" : "text-warn"
                        }`}
                      >
                        {g.marginPct.toFixed(1)}%
                      </span>
                    </AhTd>
                    <AhTd align="end">
                      <AhDelta pct={g.dir === "up" ? 4.1 : g.dir === "down" ? -3.4 : 0} />
                    </AhTd>
                  </tr>
                ))}
              </tbody>
            </AhTableWrap>
          </div>

          {/* Gateway health strip */}
          <AhCard
            title="Gateway health strip"
            icon={<Percent className="size-4" />}
            note="auth rate + next recon"
            className="lg:col-span-4"
          >
            <ul className="flex flex-col">
              {AhGateways.map((g, i, arr) => (
                <li
                  key={g.name}
                  className={`flex items-center gap-3 py-2.5 ${i < arr.length - 1 ? "border-b border-line" : ""}`}
                >
                  <span className="flex size-8 shrink-0 items-center justify-center rounded-tile-md bg-card-muted text-ink-soft">
                    <Coins className="size-4" aria-hidden />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[13px] font-semibold text-ink">{g.name}</p>
                    <p className="tnum text-2xs text-ink-faint">
                      MDR <span className="font-mono">{(g.mdrBps / 100).toFixed(2)}%</span> · recon {g.reconDate}
                    </p>
                  </div>
                  <Badge
                    tone={g.status === "live" ? "ok" : g.status === "degraded" ? "warn" : "danger"}
                  >
                    {g.status}
                  </Badge>
                </li>
              ))}
            </ul>
          </AhCard>
        </div>

        {/* Footer note tile */}
        <Tile tint="sage" className="p-4">
          <p className="text-xs text-ink-soft">
            Ledger is append-only double-entry — every figure here traces to a journal. To post anything,
            use <strong className="text-ink">Adjustments</strong> in the sidebar; manual writes require
            Σdebit = Σcredit and dual approval.
          </p>
        </Tile>
      </div>
    </AdminShell>
  );
}
