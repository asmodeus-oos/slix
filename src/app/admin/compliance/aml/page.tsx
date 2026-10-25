/* PAGE-140 done — /admin/compliance/aml */

import { ListChecks, Shield, Scale, Database } from "@/components/icon";
import { AdminShell } from "@/components/admin/admin-shell";
import { Tile } from "@/components/ui/tile";
import { Badge } from "@/components/ui/badge";
import { AhKpi, AhCard, AhTableWrap, AhTh, AhTd } from "@/components/admin-heat/ah-ui";
import { AhAmlThresholds, AhAmlCases, AhSarChecklist, ahUsd } from "@/components/admin-heat/admin-data";

export const metadata = { title: "AML monitoring" };

/* High-volume anti-money-laundering monitoring: $10k+/month velocity cases,
   structuring windows, funding-burst holds, and SAR preparation with goAML
   export. Case progression is audit-checked against the journals. */

const openCases = AhAmlCases.filter((c) => c.stage !== "closed");
const highest = [...AhAmlCases].sort((a, b) => b.monthlyVolumeCents - a.monthlyVolumeCents)[0];
const sarPrep = AhAmlCases.filter((c) => c.stage === "sar-prep");

const stageTone = { triage: "accent", investigation: "warn", "sar-prep": "danger", closed: "neutral" } as const;

export default function AmlPage() {
  return (
    <AdminShell
      title="AML monitoring"
      subtitle="High-value velocity surveillance, structuring window detection and SAR preparation"
      actions={
        <Badge tone="danger" dot={false}>
          {sarPrep.length} SAR in prep
        </Badge>
      }
    >
      <div className="space-y-4">
        {/* KPI strip */}
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <AhKpi label="Open cases" value={String(openCases.length)} hint={`${AhAmlCases.length} total on record`} />
          <AhKpi label="Subject velocity" value={ahUsd(highest.monthlyVolumeCents)} hint={`${highest.customer} — calendar month`} />
          <AhKpi label="SAR filings staged" value={String(sarPrep.length)} hint="goAML deadline Nov 11" />
          <AhKpi label="Unassigned" value={String(AhAmlCases.filter((c) => c.owner === "unassigned").length)} hint="owner-less cases breach 72h SLA" />
        </div>

        {/* Threshold policy table */}
        <AhTableWrap label="Monitoring threshold policy">
          <thead>
            <tr>
              <AhTh>Rule</AhTh>
              <AhTh align="end">Threshold</AhTh>
              <AhTh>Holding window</AhTh>
              <AhTh>Automated action</AhTh>
            </tr>
          </thead>
          <tbody>
            {AhAmlThresholds.map((t) => (
              <tr key={t.rule}>
                <AhTd className="font-semibold text-ink">{t.rule}</AhTd>
                <AhTd align="end" className="tnum font-mono font-semibold text-ink">
                  {t.threshold}
                </AhTd>
                <AhTd className="text-ink-soft">{t.window}</AhTd>
                <AhTd>
                  <Badge tone={t.action.startsWith("case") ? "accent" : t.action.startsWith("holds") ? "danger" : "warn"} dot={false}>
                    {t.action}
                  </Badge>
                </AhTd>
              </tr>
            ))}
          </tbody>
        </AhTableWrap>

        <div className="grid gap-3 lg:grid-cols-12">
          {/* Case register */}
          <div className="lg:col-span-8">
            <AhTableWrap label="Case register">
              <thead>
                <tr>
                  <AhTh>Case</AhTh>
                  <AhTh>Customer</AhTh>
                  <AhTh>Trigger</AhTh>
                  <AhTh align="end">Volume /mo</AhTh>
                  <AhTh align="end">Stage</AhTh>
                  <AhTh align="end">Owner</AhTh>
                </tr>
              </thead>
              <tbody>
                {[...AhAmlCases].sort((a, b) => b.monthlyVolumeCents - a.monthlyVolumeCents).map((c) => (
                  <tr key={c.id} className={c.stage === "closed" ? "opacity-60" : ""}>
                    <AhTd>
                      <span className="tnum font-mono font-semibold text-ink">{c.id}</span>
                      <span className="block tnum text-2xs text-ink-faint">opened {c.opened}</span>
                    </AhTd>
                    <AhTd className="font-semibold text-ink">{c.customer}</AhTd>
                    <AhTd>
                      <span className="block max-w-44 truncate text-ink-soft" title={c.trigger}>{c.trigger}</span>
                      <span className="block tnum text-2xs text-ink-faint">{c.sla}</span>
                    </AhTd>
                    <AhTd align="end" className="font-mono font-semibold text-ink">
                      {ahUsd(c.monthlyVolumeCents)}
                    </AhTd>
                    <AhTd align="end">
                      <Badge tone={stageTone[c.stage]} dot={false}>
                        {c.stage}
                      </Badge>
                    </AhTd>
                    <AhTd align="end">
                      <span className={`tnum font-mono text-2xs ${c.owner === "unassigned" ? "font-semibold text-warn" : "text-ink-faint"}`}>
                        {c.owner}
                      </span>
                    </AhTd>
                  </tr>
                ))}
              </tbody>
            </AhTableWrap>
          </div>

          {/* SAR checklist */}
          <AhCard title="SAR pack checklist" note={`live pre-${"filing"}`} icon={<ListChecks className="size-4" />} className="lg:col-span-4">
            <ul className="space-y-2.5">
              {AhSarChecklist.map((item, i) => (
                <li key={i} className="flex items-start gap-2.5 text-[13px] text-ink-soft">
                  <span className="tnum mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-tile-md bg-card-muted font-mono text-2xs font-bold text-ink-soft">
                    {i + 1}
                  </span>
                  {item}
                </li>
              ))}
            </ul>
          </AhCard>
        </div>

        <div className="grid gap-3 lg:grid-cols-2">
          <AhCard title="Case mechanics" icon={<Shield className="size-4" />}>
            <ul className="space-y-2.5 text-[13px] text-ink-soft">
              <li className="flex items-start gap-2">
                <Scale className="mt-0.5 size-3.5 shrink-0 text-accent" aria-hidden />
                <span>
                  Volume is computed on wallet top-up funding plus direct captures — the same data the journals sum over{" "}
                  <span className="tnum font-mono">asset:cash:*</span> entries.
                </span>
              </li>
              <li className="flex items-start gap-2">
                <Scale className="mt-0.5 size-3.5 shrink-0 text-accent" aria-hidden />
                <span>Stages run triage → investigation → sar-prep → closed, with every transition time-stamped in the SIEM event log.</span>
              </li>
            </ul>
          </AhCard>

          <AhCard title="Data-room linkage" icon={<Database className="size-4" />}>
            <ul className="space-y-2.5 text-[13px] text-ink-soft">
              <li>
                SAR packets attach a ledger excerpt produced by the audit export bundle (page 132) covering the suspect
                window — never a live DB dump.
              </li>
              <li>
                A SAR prep session freezes the subject&apos;s payout rails immediately; unfreezing needs a supervisor dual-sign,
                matching the wire release gate (page 131).
              </li>
            </ul>
          </AhCard>
        </div>

        <Tile tint="sage" className="p-4">
          <p className="text-xs text-ink-soft">
            Reporting posture is strict: false negatives (missed reports) are regulatory penalties; false positives are a
            customer-friction cost. The threshold policy above favors over-detection, resolved through case triage rather
            than passively rejecting top-ups.
          </p>
        </Tile>
      </div>
    </AdminShell>
  );
}
