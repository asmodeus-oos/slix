/* PAGE-129 done — /admin/finance/tax */

import { Landmark, FileText, AlertTriangle } from "@/components/icon";
import { AdminShell } from "@/components/admin/admin-shell";
import { Tile } from "@/components/ui/tile";
import { Badge } from "@/components/ui/badge";
import { AhKpi, AhCard, AhTableWrap, AhTh, AhTd, AhLegend } from "@/components/admin-heat/ah-ui";
import { AhDonut } from "@/components/admin-heat/ah-charts";
import { AhTaxRegions, ahUsd } from "@/components/admin-heat/admin-data";

export const metadata = { title: "Tax & VAT reporting" };

/* Regional VAT / sales tax engine: EU VAT One-Stop-Shop, UK VAT, US state
   sales tax, GST — collected per billing country and reconciled to the
   liability:tax account filings calendar. */

const taxableTotal = AhTaxRegions.reduce((a, r) => a + r.taxableSalesCents, 0);
const collectedTotal = AhTaxRegions.reduce((a, r) => a + r.taxCollectedCents, 0);
const effectiveRate = (collectedTotal / taxableTotal) * 100;
const overdue = AhTaxRegions.filter((r) => r.filings === "overdue");

const byScheme = [...AhTaxRegions.reduce((m, r) => m.set(r.scheme, (m.get(r.scheme) ?? 0) + r.taxCollectedCents), new Map<string, number>())]
  .sort((a, b) => b[1] - a[1]);
const schemeColors = ["var(--accent)", "var(--ok)", "var(--warn)", "var(--danger)"];

const filingsLabel: Record<(typeof AhTaxRegions)[number]["filings"], string> = {
  current: "current",
  "due-soon": "due soon",
  overdue: "overdue",
};

export default function TaxPage() {
  return (
    <AdminShell
      title="Tax & VAT reporting"
      subtitle="VAT / sales-tax collected per billing country — EU OSS, UK VAT, US state sales tax, GST"
      actions={
        <Badge tone="accent" dot={false}>
          FINANCE_DIRECTOR scope
        </Badge>
      }
    >
      <div className="space-y-4">
        {/* KPI strip */}
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <AhKpi label="Tax collected (Q4)" value={ahUsd(collectedTotal)} hint={`${AhTaxRegions.length} reporting regimes`} />
          <AhKpi label="Taxable sales" value={ahUsd(taxableTotal)} hint="net of tax, MTD basis" />
          <AhKpi label="Effective blended rate" value={effectiveRate.toFixed(1) + "%"} hint="collected ÷ taxable" />
          <AhKpi
            label="Filings overdue"
            value={String(overdue.length)}
            hint={overdue.length ? `${overdue.map((r) => r.region).join(", ")} — fix this month` : "all regimes current"}
          />
        </div>

        {/* Regime table */}
        <div className="grid gap-3 lg:grid-cols-12">
          <div className="lg:col-span-8">
            <AhTableWrap label="Tax by region">
              <thead>
                <tr>
                  <AhTh>Region</AhTh>
                  <AhTh>Scheme</AhTh>
                  <AhTh align="end">Rate</AhTh>
                  <AhTh align="end">Taxable sales</AhTh>
                  <AhTh align="end">Collected</AhTh>
                  <AhTh align="end">Filing</AhTh>
                  <AhTh align="end">Next due</AhTh>
                </tr>
              </thead>
              <tbody>
                {[...AhTaxRegions].sort((a, b) => b.taxCollectedCents - a.taxCollectedCents).map((r) => (
                  <tr key={r.region}>
                    <AhTd className="font-semibold text-ink">{r.region}</AhTd>
                    <AhTd>
                      <Badge tone="neutral" dot={false}>
                        {r.scheme}
                      </Badge>
                    </AhTd>
                    <AhTd align="end">
                      <span className="tnum font-mono">{r.ratePct}%</span>
                    </AhTd>
                    <AhTd align="end" className="font-mono text-ink-soft">
                      {ahUsd(r.taxableSalesCents)}
                    </AhTd>
                    <AhTd align="end" className="font-mono font-semibold text-ink">
                      {ahUsd(r.taxCollectedCents)}
                    </AhTd>
                    <AhTd align="end">
                      <Badge tone={r.filings === "current" ? "ok" : r.filings === "due-soon" ? "warn" : "danger"}>
                        {filingsLabel[r.filings]}
                      </Badge>
                    </AhTd>
                    <AhTd align="end">
                      <span className="tnum font-mono text-2xs text-ink-faint">{r.nextDue}</span>
                    </AhTd>
                  </tr>
                ))}
              </tbody>
            </AhTableWrap>
          </div>

          {/* Scheme distribution */}
          <AhCard title="Collected by scheme" icon={<Landmark className="size-4" />} note="Q4-to-date" className="lg:col-span-4">
            <div className="flex items-center gap-4">
              <AhDonut
                segs={byScheme.map(([scheme, cents], i) => ({ value: cents, color: schemeColors[i], label: scheme }))}
                size={112}
              >
                <div>
                  <p className="tnum font-mono text-sm font-bold text-ink">{effectiveRate.toFixed(1)}%</p>
                  <p className="text-2xs text-ink-faint">blend</p>
                </div>
              </AhDonut>
              <ul className="min-w-0 flex-1 space-y-1.5">
                {byScheme.map(([scheme, cents], i) => (
                  <li key={scheme} className="flex items-center gap-2 text-2xs text-ink-soft">
                    <span className="size-2 shrink-0 rounded-pill" style={{ backgroundColor: schemeColors[i] }} aria-hidden />
                    <span className="min-w-0 flex-1 truncate">{scheme}</span>
                    <span className="tnum shrink-0 font-mono">{ahUsd(cents).replace("$", "")}</span>
                  </li>
                ))}
              </ul>
            </div>
            <AhLegend items={byScheme.map(([scheme], i) => ({ label: scheme, color: schemeColors[i] }))} />
          </AhCard>
        </div>

        <div className="grid gap-3 lg:grid-cols-12">
          {/* Filing calendar */}
          <AhCard title="Filing calendar" icon={<FileText className="size-4" />} note="next 30 days" className="lg:col-span-7">
            <ul className="flex flex-col">
              {[...AhTaxRegions]
                .sort((a, b) => a.nextDue.localeCompare(b.nextDue))
                .map((r, i, arr) => (
                  <li key={r.region} className={`flex items-center gap-3 py-2.5 ${i < arr.length - 1 ? "border-b border-line" : ""}`}>
                    <span className="tnum w-20 shrink-0 font-mono text-2xs text-ink-faint">{r.nextDue}</span>
                    <span className="min-w-0 flex-1 truncate text-[13px] font-semibold text-ink">{r.region}</span>
                    <span className="truncate text-2xs text-ink-faint">{r.scheme}</span>
                    <span className="tnum font-mono text-[13px] text-ink-soft">{ahUsd(r.taxCollectedCents)}</span>
                    <Badge tone={r.filings === "current" ? "ok" : r.filings === "due-soon" ? "warn" : "danger"} dot={false}>
                      {r.filings === "current" ? "prepped" : r.filings === "due-soon" ? "needs review" : "late"}
                    </Badge>
                  </li>
                ))}
            </ul>
          </AhCard>

          {/* Compliance notes */}
          <AhCard title="Compliance notes" className="lg:col-span-5">
            <ul className="space-y-2.5 text-[13px] text-ink-soft">
              <li className="flex items-start gap-2">
                <AlertTriangle className="mt-0.5 size-3.5 shrink-0 text-warn" aria-hidden />
                <span>
                  <strong className="text-ink">California sales tax</strong> return for the Oct 31 deadline is past the prep
                  date — assign the accountant seat or request a conformed extension today.
                </span>
              </li>
              <li className="flex items-start gap-2">
                <AlertTriangle className="mt-0.5 size-3.5 shrink-0 text-accent" aria-hidden />
                <span>EU VAT OSS: all three regimes in one Irish-micro filing, remittance crosses 2026-11-07.</span>
              </li>
              <li className="flex items-start gap-2">
                <AlertTriangle className="mt-0.5 size-3.5 shrink-0 text-ink-faint" aria-hidden />
                <span>Taxable-sales and collected figures tie to the <strong className="tnum font-mono">liability:tax</strong> account balance; the annex export (page 132) reconciles both weekly.</span>
              </li>
            </ul>
          </AhCard>
        </div>

        <Tile tint="sage" className="p-4">
          <p className="text-xs text-ink-soft">
            Tax rows are read-only. Collection happens at checkout (split from the gross capture into{" "}
            <strong className="text-ink">liability:tax</strong>), and filing data was exported for the accountant — nothing
            here mutates the ledger.
          </p>
        </Tile>
      </div>
    </AdminShell>
  );
}
