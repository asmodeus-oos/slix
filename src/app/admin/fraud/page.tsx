/* PAGE-135 done — /admin/fraud */

import { Activity, Ban, Globe, Scale, Shield, Zap, AlertTriangle } from "@/components/icon";
import { AdminShell } from "@/components/admin/admin-shell";
import { Tile } from "@/components/ui/tile";
import { Badge } from "@/components/ui/badge";
import { AhKpi, AhCard, AhTableWrap, AhTh, AhTd, AhMeter, AhLegend, AhDelta } from "@/components/admin-heat/ah-ui";
import { AhBars, AhDonut } from "@/components/admin-heat/ah-charts";
import {
  AhFraudKpis,
  AhFraudVerdict24h,
  AhRuleHits,
  AhGeoRisk,
  ahNum,
  ahPct,
  type AhSeverity,
} from "@/components/admin-heat/admin-data";

export const metadata = { title: "Fraud command center" };

/* Real-time risk monitor: incoming transaction verdicts from the V-01…V-05
   rule chain (src/lib/fraud.ts), velocity throttle state, geo origins of
   flagged checkouts. Read-only — rules themselves are page 136. */

const verdictTotal = AhFraudKpis.verdicts24h.allow + AhFraudKpis.verdicts24h.review + AhFraudKpis.verdicts24h.block;
const allowPct = (AhFraudKpis.verdicts24h.allow / verdictTotal) * 100;

const hitTone: Record<AhSeverity, "neutral" | "accent" | "warn" | "danger"> = {
  low: "neutral",
  medium: "accent",
  high: "warn",
  block: "danger",
};

export default function FraudPage() {
  return (
    <AdminShell
      title="Fraud command center"
      subtitle="Live transaction risk evaluations, velocity state and bot mitigation events"
      actions={
        <Badge tone="ok" dot={false}>
          <Activity className="size-3" aria-hidden />
          throttle: {AhFraudKpis.throttleState}
        </Badge>
      }
    >
      <div className="space-y-4">
        {/* Live risk gauges */}
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          <AhKpi
            label="Avg platform risk"
            value={String(AhFraudKpis.riskScoreAvg)}
            deltaPct={AhFraudKpis.riskAvgDeltaPct}
            inverse
            hint="0–100 score, lower is safer"
          />
          <AhKpi
            label="Velocity throttle"
            value={AhFraudKpis.throttleState}
            hint="max 3 orders / card / 60 min"
          />
          <AhKpi label="Blocked (24h)" value={ahNum(AhFraudKpis.verdicts24h.block)} hint="mostly V-03 turn storms" />
          <AhKpi
            label="Block rate"
            value={ahPct(AhFraudKpis.blockRate, 2)}
            deltaPct={AhFraudKpis.blockRateDeltaPct}
            inverse
            hint="of all checkout verdicts"
          />
          <AhKpi
            label="Chargeback ratio"
            value={ahPct(AhFraudKpis.chargebackRatio, 2)}
            inverse
            hint="gateway-B depends < 0.50%"
          />
        </div>

        <div className="grid gap-3 lg:grid-cols-12">
          {/* Verdict distribution */}
          <AhCard
            title="Verdict mix (last 24h)"
            icon={<Scale className="size-4" />}
            note={`${ahNum(verdictTotal)} evaluated`}
            className="lg:col-span-4"
          >
            <div className="flex items-center gap-5">
              <AhDonut
                size={132}
                segs={[
                  { value: AhFraudKpis.verdicts24h.allow, color: "var(--ok)", label: "allow" },
                  { value: AhFraudKpis.verdicts24h.review, color: "var(--warn)", label: "review" },
                  { value: AhFraudKpis.verdicts24h.block, color: "var(--danger)", label: "block" },
                ]}
              >
                <div>
                  <p className="tnum font-mono text-base font-bold text-ink">{ahPct(allowPct, 2)}</p>
                  <p className="text-2xs text-ink-faint">allowed</p>
                </div>
              </AhDonut>
              <ul className="min-w-0 flex-1 space-y-2">
                {[
                  { label: "allow — auto-ship", color: "var(--ok)", n: AhFraudKpis.verdicts24h.allow },
                  { label: "review — queue", color: "var(--warn)", n: AhFraudKpis.verdicts24h.review },
                  { label: "block — hard stop", color: "var(--danger)", n: AhFraudKpis.verdicts24h.block },
                ].map((s) => (
                  <li key={s.label} className="flex items-center gap-2 text-2xs text-ink-soft">
                    <span className="size-2 shrink-0 rounded-pill" style={{ backgroundColor: s.color }} aria-hidden />
                    <span className="min-w-0 flex-1">{s.label}</span>
                    <span className="tnum shrink-0 font-mono font-semibold text-ink">{ahNum(s.n)}</span>
                  </li>
                ))}
              </ul>
            </div>
          </AhCard>

          {/* Hourly stream */}
          <AhCard
            title="Verdict stream by watch hour"
            icon={<Zap className="size-4" />}
            headerExtra={<Badge tone="neutral" dot={false}>stacked counts</Badge>}
            className="lg:col-span-5"
          >
            <div className="h-40">
              <AhBars
                height={160}
                stacked
                series={[
                  { label: "allow", values: AhFraudVerdict24h.map((h) => h.allow), color: "var(--ok)" },
                  { label: "review", values: AhFraudVerdict24h.map((h) => h.review), color: "var(--warn)" },
                  { label: "block", values: AhFraudVerdict24h.map((h) => h.block), color: "var(--danger)" },
                ]}
              />
            </div>
            <div className="mt-1.5 flex justify-between px-0.5 text-2xs text-ink-faint">
              <span>00:00</span>
              <span>12:00</span>
              <span>24:00</span>
            </div>
            <div className="mt-2">
              <AhLegend
                items={[
                  { label: "allow", color: "var(--ok)" },
                  { label: "review", color: "var(--warn)" },
                  { label: "block", color: "var(--danger)" },
                ]}
              />
            </div>
          </AhCard>

          {/* Rule hits */}
          <AhCard title="Rule hits (24h)" icon={<Shield className="size-4" />} note="V-01 … V-05 chain" className="lg:col-span-3">
            <ul className="flex flex-col">
              {AhRuleHits.map((r, i, arr) => (
                <li key={r.rule} className={`flex items-center gap-2.5 py-2.5 ${i < arr.length - 1 ? "border-b border-line" : ""}`}>
                  <Badge tone={hitTone[r.severity]} dot={false} className="font-mono">
                    {r.rule}
                  </Badge>
                  <span className="min-w-0 flex-1 truncate text-2xs text-ink-soft">{r.name}</span>
                  <span className="tnum shrink-0 font-mono text-[13px] font-semibold text-ink">{ahNum(r.hits)}</span>
                </li>
              ))}
            </ul>
            <p className="mt-2 text-2xs text-ink-faint">
              Rule chain mirrors <span className="font-mono">src/lib/fraud.ts</span> — configure thresholds on page 136.
            </p>
          </AhCard>
        </div>

        {/* Live threat map */}
        <div className="grid gap-3 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <AhTableWrap label="Threat map — flagged checkout origins">
              <thead>
                <tr>
                  <AhTh>Country</AhTh>
                  <AhTh align="end">Attempts (24h)</AhTh>
                  <AhTh align="end">Share</AhTh>
                  <AhTh align="end">Blocked</AhTh>
                  <AhTh align="end">Intensity</AhTh>
                </tr>
              </thead>
              <tbody>
                {[...AhGeoRisk].sort((a, b) => b.attempts - a.attempts).map((g) => {
                  const totalAttempts = AhGeoRisk.reduce((a, x) => a + x.attempts, 0);
                  return (
                    <tr key={g.country}>
                      <AhTd>
                        <span className="flex items-center gap-2">
                          <span className="flex size-7 items-center justify-center rounded-tile-md bg-card-muted font-mono text-2xs font-bold text-ink-soft">
                            {g.country}
                          </span>
                          <span className="font-semibold text-ink">{g.label}</span>
                        </span>
                      </AhTd>
                      <AhTd align="end" className="font-mono font-semibold text-ink">
                        {ahNum(g.attempts)}
                      </AhTd>
                      <AhTd align="end">
                        <span className="tnum font-mono text-ink-soft">{ahPct((g.attempts / totalAttempts) * 100)}</span>
                      </AhTd>
                      <AhTd align="end">
                        <span className={`tnum font-mono font-semibold ${g.blockedPct >= 5 ? "text-danger" : g.blockedPct >= 2.5 ? "text-warn" : "text-ok"}`}>
                          {ahPct(g.blockedPct, 1)}
                        </span>
                      </AhTd>
                      <AhTd align="end">
                        <div className="flex w-36 items-center justify-end">
                          <AhMeter
                            value={g.blockedPct}
                            max={7}
                            color={g.blockedPct >= 5 ? "var(--danger)" : g.blockedPct >= 2.5 ? "var(--warn)" : "var(--ok)"}
                            height={6}
                            label={`${g.label} blocked ${g.blockedPct}%`}
                          />
                        </div>
                      </AhTd>
                    </tr>
                  );
                })}
              </tbody>
            </AhTableWrap>
          </div>

          {/* Escalation memo */}
          <AhCard title="Incident posture" icon={<AlertTriangle className="size-4" />} className="lg:col-span-5">
            <ul className="space-y-2.5 text-[13px] text-ink-soft">
              <li className="flex items-start gap-2">
                <Ban className="mt-0.5 size-3.5 shrink-0 text-danger" aria-hidden />
                <span>
                  TR and RO origins sit at the top of the intensity band — CIDR <span className="tnum font-mono">45.133.7.0/24</span>{" "}
                  is already shadow-banned on the blacklist (page 137).
                </span>
              </li>
              <li className="flex items-start gap-2">
                <Globe className="mt-0.5 size-3.5 shrink-0 text-accent" aria-hidden />
                <span>
                  Sticky origins (DE, US) stay below 1% blocked: no action needed; the geo throttle only tightens on reload of
                  V-01 velocity.
                </span>
              </li>
              <li className="flex items-start gap-2">
                <Scale className="mt-0.5 size-3.5 shrink-0 text-ink-faint" aria-hidden />
                <span>
                  Chargeback ratio 0.31% vs the 0.50% gateway-B covenant — 0.19pp of headroom before. Rising past it trims
                  Apple Pay auth to challenge-mode.
                </span>
              </li>
            </ul>
            <div className="mt-3 flex items-center gap-2">
              <span className="text-2xs text-ink-faint">avg risk 7-day trend</span>
              <AhDelta pct={0} />
            </div>
          </AhCard>
        </div>

        <Tile tint="sage" className="p-4">
          <p className="text-xs text-ink-soft">
            Verdicts stream from the checkout risk engine; review-queue items land in the order desk, blocks get mirrored to
            the SIEM log (page 141). Tuning knobs live on <strong className="text-ink">Fraud rules</strong> — nothing here
            mutates the chain.
          </p>
        </Tile>
      </div>
    </AdminShell>
  );
}
