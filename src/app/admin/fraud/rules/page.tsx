/* PAGE-136 done — /admin/fraud/rules */

import { GitMerge, ListChecks, History, Shield } from "@/components/icon";
import { AdminShell } from "@/components/admin/admin-shell";
import { Tile } from "@/components/ui/tile";
import { Badge } from "@/components/ui/badge";
import { AhCard, AhTableWrap, AhTh, AhTd } from "@/components/admin-heat/ah-ui";
import { AhRuleToggles } from "@/components/admin-heat/ah-forms";
import { AhFraudRules, AhRuleHits, AhHmacNote, ahNum, type AhSeverity } from "@/components/admin-heat/admin-data";

export const metadata = { title: "Fraud rules" };

/* Velocity & behavior rule chain configurator. The toggle list is a client
   island (local state only, audit-logged on save in production); thresholds
   mirror src/lib/fraud.ts. SUPER_ADMIN co-signs any block-verdict change. */

const armed = AhFraudRules.filter((r) => r.enabled).length;

const severityTone: Record<AhSeverity, "accent" | "warn" | "danger"> = {
  low: "accent",
  medium: "accent",
  high: "warn",
  block: "danger",
};

export default function FraudRulesPage() {
  return (
    <AdminShell
      title="Fraud rules"
      subtitle="Behavioral rule chain — velocity windows, spend caps, 3DS2 escalation, geo-BIN zones"
      actions={
        <Badge tone="accent" dot={false}>
          {armed} of {AhFraudRules.length} armed
        </Badge>
      }
    >
      <div className="space-y-4">
        <div className="grid gap-3 lg:grid-cols-12">
          {/* Rule chain toggles (client island) */}
          <div className="lg:col-span-8">
            <section className="rounded-tile bg-card shadow-tile">
              <header className="flex items-center gap-2 border-b border-line px-4 py-3">
                <span className="text-ink-faint [&_svg]:size-4">
                  <GitMerge />
                </span>
                <h2 className="min-w-0 truncate text-sm font-bold text-ink">Rule chain</h2>
                <span className="truncate text-2xs text-ink-faint">first-match wins · verdict {`{review, block}`}</span>
                <div className="ms-auto shrink-0">
                  <Badge tone="warn" dot={false}>
                    live at checkout
                  </Badge>
                </div>
              </header>
              <div className="p-0">
                <AhRuleToggles
                  rules={AhFraudRules.map((r) => ({
                    rule: r.rule,
                    name: r.name,
                    watch: r.watch,
                    limit: r.limit,
                    severity: r.severity,
                    verdict: r.verdict,
                    enabled: r.enabled,
                  }))}
                />
              </div>
            </section>
          </div>

          <div className="space-y-3 lg:col-span-4">
            {/* Chain semantics */}
            <AhCard title="Chain semantics" icon={<ListChecks className="size-4" />}>
              <ul className="space-y-2.5 text-[13px] text-ink-soft">
                <li className="flex items-start gap-2">
                  <Shield className="mt-0.5 size-3.5 shrink-0 text-accent" aria-hidden />
                  <span>
                    Verdicts: <Badge tone="accent" dot={false}>review</Badge> holds the order for the manual queue,{" "}
                    <Badge tone="danger" dot={false}>block</Badge> refuses checkout outright.
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <History className="mt-0.5 size-3.5 shrink-0 text-accent" aria-hidden />
                  <span>Every enable/disable is a security event written to the SIEM stream (page 141) with cd admin identity.</span>
                </li>
                <li className="flex items-start gap-2">
                  <GitMerge className="mt-0.5 size-3.5 shrink-0 text-accent" aria-hidden />
                  <span>Block-verdict changes need a second SUPER_ADMIN co-sign before the edge pushes them.</span>
                </li>
              </ul>
            </AhCard>

            {/* Hit telemetry */}
            <AhCard title="Hit telemetry" note="window 24h">
              <ul className="flex flex-col">
                {AhRuleHits.map((h, i, arr) => (
                  <li key={h.rule} className={`flex items-center gap-2.5 py-2.5 ${i < arr.length - 1 ? "border-b border-line" : ""}`}>
                    <Badge tone={severityTone[h.severity]} dot={false} className="font-mono">
                      {h.rule}
                    </Badge>
                    <span className="min-w-0 flex-1 truncate text-2xs text-ink-faint">{h.name}</span>
                    <span className="tnum shrink-0 font-mono text-[13px] font-semibold text-ink">{ahNum(h.hits)}</span>
                  </li>
                ))}
              </ul>
              <p className="mt-2 text-2xs text-ink-faint">Values refresh on the same ticker as the command center gauges.</p>
            </AhCard>
          </div>
        </div>

        {/* Reference thresholds table */}
        <AhTableWrap label="Threshold reference">
          <thead>
            <tr>
              <AhTh>Rule</AhTh>
              <AhTh>Watches</AhTh>
              <AhTh align="end">Threshold</AhTh>
              <AhTh>Severity</AhTh>
              <AhTh align="end">Verdict</AhTh>
            </tr>
          </thead>
          <tbody>
            {AhFraudRules.map((r) => (
              <tr key={r.rule}>
                <AhTd>
                  <span className="tnum font-mono font-semibold text-ink">{r.rule}</span>
                  <span className="ms-2 text-ink-soft">{r.name}</span>
                </AhTd>
                <AhTd className="text-ink-soft">{r.watch}</AhTd>
                <AhTd align="end">
                  <span className="tnum font-mono font-semibold text-ink">{r.limit}</span>
                </AhTd>
                <AhTd>
                  <Badge tone={severityTone[r.severity]} dot={false}>
                    {r.severity}
                  </Badge>
                </AhTd>
                <AhTd align="end">
                  <Badge tone={r.verdict === "block" ? "danger" : "accent"} dot={false}>
                    {r.verdict}
                  </Badge>
                </AhTd>
              </tr>
            ))}
          </tbody>
        </AhTableWrap>

        <Tile tint="sage" className="p-4">
          <p className="text-xs text-ink-soft">
            {AhHmacNote} Threshold calibration guidance: loosen first on review-verdict rules, tighten blocks slowly —
            every block is an irreversible checkout failure for a possibly-real customer.
          </p>
        </Tile>
      </div>
    </AdminShell>
  );
}
