/* PAGE-130 done — /admin/finance/disputes */

import { FileText, ShieldCheck, Scale, ListChecks } from "@/components/icon";
import { AdminShell } from "@/components/admin/admin-shell";
import { Tile } from "@/components/ui/tile";
import { Badge } from "@/components/ui/badge";
import { AhKpi, AhCard, AhTableWrap, AhTh, AhTd } from "@/components/admin-heat/ah-ui";
import {
  AhDisputes,
  AhDisputeStats,
  AhEvidenceTemplate,
  ahUsd,
} from "@/components/admin-heat/admin-data";

export const metadata = { title: "Dispute defense" };

/* Chargeback & dispute defense: bank-initiated chargebacks get automated
   evidence assembly (server IP log, device fingerprint, server top-up log,
   player nickname receipt), staged representment, then arbitration. */

const stageTone = {
  new: "accent",
  "evidence-review": "warn",
  arbitration: "danger",
  won: "ok",
  lost: "neutral",
} as const;

const stageCount = AhDisputes.reduce(
  (m, d) => m.set(d.stage, (m.get(d.stage) ?? 0) + 1),
  new Map<string, number>(),
);

const openCases = AhDisputes.filter(
  (d) => d.stage === "new" || d.stage === "evidence-review" || d.stage === "arbitration",
);
const evidenceFull = openCases.filter((d) => d.evidence.every((e) => e.ready)).length;

export default function DisputesPage() {
  return (
    <AdminShell
      title="Dispute defense"
      subtitle="Chargeback queue with automated evidence assembly — IP logs, device fingerprints, top-up receipts"
      actions={
        <Badge tone="accent" dot={false}>
          COMPLIANCE_OFFICER scope
        </Badge>
      }
    >
      <div className="space-y-4">
        {/* KPI strip */}
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          <AhKpi label="Open disputes" value={String(AhDisputeStats.open)} hint={`${stageCount.get("evidence-review") ?? 0} in evidence review`} />
          <AhKpi label="Win rate (90d)" value={AhDisputeStats.winRate.toFixed(1) + "%"} deltaPct={2.8} hint={`${AhDisputeStats.won} won · ${AhDisputeStats.lost} lost`} />
          <AhKpi label="Disputed last 30d" value={ahUsd(AhDisputeStats.disputed30dCents)} hint="0.48% of GMV" />
          <AhKpi label="Representment rate" value={AhDisputeStats.representmentRate.toFixed(1) + "%"} hint="answered before deadline over 90d" />
          <AhKpi label="Evidence-ready opens" value={`${evidenceFull}/${openCases.length}`} hint="full 4-item pack staged" />
        </div>

        {/* Dispute queue */}
        <AhTableWrap label="Dispute queue">
          <thead>
            <tr>
              <AhTh>Case</AhTh>
              <AhTh>Order</AhTh>
              <AhTh>Gateway</AhTh>
              <AhTh align="end">Amount</AhTh>
              <AhTh>Reason</AhTh>
              <AhTh align="end">Evidence due</AhTh>
              <AhTh>Evidence</AhTh>
              <AhTh align="end">Stage</AhTh>
            </tr>
          </thead>
          <tbody>
            {AhDisputes.map((d) => {
              const ready = d.evidence.filter((e) => e.ready).length;
              return (
                <tr key={d.id}>
                  <AhTd className="font-mono font-semibold text-ink">{d.id}</AhTd>
                  <AhTd className="font-mono text-2xs text-ink-faint">{d.order}</AhTd>
                  <AhTd>
                    <Badge tone="neutral" dot={false}>
                      {d.gateway}
                    </Badge>
                  </AhTd>
                  <AhTd align="end" className="font-mono font-semibold text-ink">
                    {ahUsd(d.amountCents)}
                  </AhTd>
                  <AhTd className="text-ink-soft">{d.reason}</AhTd>
                  <AhTd align="end">
                    <span className="tnum font-mono text-2xs text-ink-faint">{d.evidenceDue}</span>
                  </AhTd>
                  <AhTd>
                    <span className="flex items-center gap-1" aria-label={`${ready} of ${d.evidence.length} evidence items ready`}>
                      {d.evidence.map((e, i) => (
                        <span
                          key={i}
                          aria-hidden
                          className={`size-2.5 rounded-pill ${e.ready ? "bg-ok" : "bg-card-muted border border-line"}`}
                        />
                      ))}
                    </span>
                    <span className="ms-1.5 tnum text-2xs text-ink-faint">{ready}/{d.evidence.length}</span>
                  </AhTd>
                  <AhTd align="end">
                    <Badge tone={stageTone[d.stage]} dot={false}>
                      {d.stage.replace("-", " ")}
                    </Badge>
                  </AhTd>
                </tr>
              );
            })}
          </tbody>
        </AhTableWrap>

        <div className="grid gap-3 lg:grid-cols-12">
          {/* Evidence pipeline */}
          <AhCard title="Automated evidence pipeline" note="staged per case on launch" icon={<ListChecks className="size-4" />} className="lg:col-span-7">
            <ul className="space-y-2.5">
              {AhEvidenceTemplate.map((t, i) => (
                <li key={t} className="flex items-start gap-3">
                  <span className="tnum flex size-7 shrink-0 items-center justify-center rounded-tile-md bg-card-muted font-mono text-2xs font-bold text-ink-soft">
                    {i + 1}
                  </span>
                  <span className="min-w-0">
                    <span className="block text-[13px] font-semibold text-ink">{t}</span>
                    <span className="block text-2xs text-ink-faint">
                      collected server-side at delivery; attached with case {readyNote(i)}
                    </span>
                  </span>
                  <ShieldCheck className="ms-auto size-4 shrink-0 text-ok" aria-hidden />
                </li>
              ))}
            </ul>
          </AhCard>

          {/* Defense playbooks */}
          <AhCard title="Defense playbooks" icon={<Scale className="size-4" />} className="lg:col-span-5">
            <ul className="space-y-2.5 text-[13px] text-ink-soft">
              <li className="flex items-start gap-2">
                <FileText className="mt-0.5 size-3.5 shrink-0 text-accent" aria-hidden />
                <span>
                  <strong className="text-ink">Unauthorized:</strong> attach IP similarity proof + liveness step; the terminal
                  fingerprint match wins ~74% of these representments.
                </span>
              </li>
              <li className="flex items-start gap-2">
                <FileText className="mt-0.5 size-3.5 shrink-0 text-accent" aria-hidden />
                <span>
                  <strong className="text-ink">Product not received:</strong> supplier delivery confirmation + server top-up
                  log + in-game nickname receipt is the whole case.
                </span>
              </li>
              <li className="flex items-start gap-2">
                <FileText className="mt-0.5 size-3.5 shrink-0 text-accent" aria-hidden />
                <span>
                  <strong className="text-ink">Duplicate charge:</strong> reverse mismatched capture shown against void
                  journal entry (JE reference required).
                </span>
              </li>
            </ul>
          </AhCard>
        </div>

        <Tile tint="sage" className="p-4">
          <p className="text-xs text-ink-soft">
            Dispute cases are administrative only — settlements themselves post refunds as{" "}
            <strong className="text-ink">claim</strong>-type journals at the ledger (refunds already exercised the
            customer-cash side). Losing a dispute books gateway loss; winning reverses the claim entry.
          </p>
        </Tile>
      </div>
    </AdminShell>
  );
}

/* stages collect different evidence slices; short tag per template row */
function readyNote(i: number): string {
  return ["with the retry fingerprint pack", "with the delivery pack", "within 2 minutes of representment", "within 2 minutes of representment"][i];
}
