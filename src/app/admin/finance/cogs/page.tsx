/* PAGE-126 done — /admin/finance/cogs */

import { Banknote, BarChart, FileText, Scale } from "@/components/icon";
import { AdminShell } from "@/components/admin/admin-shell";
import { Tile } from "@/components/ui/tile";
import { Badge } from "@/components/ui/badge";
import { AhKpi, AhCard, AhTableWrap, AhTh, AhTd, AhMeter } from "@/components/admin-heat/ah-ui";
import { AhCogsRows, AhCogsAdjusts, ahUsd, ahNum } from "@/components/admin-heat/admin-data";

export const metadata = { title: "Supplier COGS ledger" };

/* Derived totals — unit-level cost tracking stays honest to the seed rows.
   The write-side lives only in the ledger journals; this page is forensics. */

const totalCost = AhCogsRows.reduce((a, r) => a + r.cost30dCents, 0);
const totalRetail = AhCogsRows.reduce((a, r) => a + r.units30d * r.retailCents, 0);
const blendedMargin = ((totalRetail - totalCost) / totalRetail) * 100;
const netAdjust = AhCogsAdjusts.reduce((a, r) => a + r.cents, 0);

const bySupplier = [...AhCogsRows.reduce((m, r) => m.set(r.supplier, (m.get(r.supplier) ?? 0) + r.cost30dCents), new Map<string, number>())]
  .sort((a, b) => b[1] - a[1]);
const topSupplierShare = (bySupplier[0][1] / totalCost) * 100;

export default function CogsPage() {
  return (
    <AdminShell
      title="Supplier COGS ledger"
      subtitle="Wholesale cost forensics across distributors — unit costs tracked against retail revenue"
      actions={
        <Badge tone="accent" dot={false}>
          FINANCE_DIRECTOR scope
        </Badge>
      }
    >
      <div className="space-y-4">
        {/* KPI strip */}
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          <AhKpi label="COGS (30d)" value={ahUsd(totalCost)} hint={`${ahNum(AhCogsRows.length)} SKUs, 7 packs`} />
          <AhKpi label="Retail base (30d)" value={ahUsd(totalRetail)} hint="list price × units delivered" />
          <AhKpi label="Blended gross margin" value={blendedMargin.toFixed(1) + "%"} deltaPct={1.9} hint="all pack sizes" />
          <AhKpi
            label="Top supplier share"
            value={topSupplierShare.toFixed(1) + "%"}
            hint={`${bySupplier[0][0]} — ${ahUsd(bySupplier[0][1])}`}
          />
          <AhKpi label="Cost adjustments net" value={ahUsd(netAdjust)} hint="rebates less write-offs, 30d" />
        </div>

        {/* SKU table */}
        <div className="grid gap-3 lg:grid-cols-12">
          <div className="lg:col-span-8">
            <AhTableWrap label="Item-level COGS ledger">
              <thead>
                <tr>
                  <AhTh>SKU</AhTh>
                  <AhTh>Supplier</AhTh>
                  <AhTh align="end">Unit cost</AhTh>
                  <AhTh align="end">Retail</AhTh>
                  <AhTh align="end">Gross margin</AhTh>
                  <AhTh align="end">Units (30d)</AhTh>
                  <AhTh align="end">Cost (30d)</AhTh>
                </tr>
              </thead>
              <tbody>
                {[...AhCogsRows].sort((a, b) => b.cost30dCents - a.cost30dCents).map((r) => {
                  const margin = ((r.retailCents - r.unitCostCents) / r.retailCents) * 100;
                  return (
                    <tr key={r.sku}>
                      <AhTd>
                        <span className="font-semibold text-ink">{r.sku}</span>
                        <span className="block text-2xs text-ink-faint">{r.game}</span>
                      </AhTd>
                      <AhTd className="text-ink-soft">{r.supplier}</AhTd>
                      <AhTd align="end" className="font-mono">
                        {ahUsd(r.unitCostCents)}
                      </AhTd>
                      <AhTd align="end" className="font-mono">
                        {ahUsd(r.retailCents)}
                      </AhTd>
                      <AhTd align="end">
                        <span
                          className={`font-mono font-semibold ${
                            margin >= 35 ? "text-ok" : margin >= 20 ? "text-ink" : "text-warn"
                          }`}
                        >
                          {margin.toFixed(1)}%
                        </span>
                      </AhTd>
                      <AhTd align="end">{ahNum(r.units30d)}</AhTd>
                      <AhTd align="end" className="font-mono font-semibold text-ink">
                        {ahUsd(r.cost30dCents)}
                      </AhTd>
                    </tr>
                  );
                })}
              </tbody>
            </AhTableWrap>
          </div>

          {/* Supplier roll-up */}
          <AhCard title="Supplier concentration" note="share of 30d COGS" icon={<BarChart className="size-4" />} className="lg:col-span-4">
            <ul className="flex flex-col gap-3.5">
              {bySupplier.map(([name, cents]) => {
                const share = (cents / totalCost) * 100;
                return (
                  <li key={name}>
                    <div className="mb-1.5 flex items-baseline justify-between gap-2">
                      <span className="truncate text-[13px] font-semibold text-ink">{name}</span>
                      <span className="tnum shrink-0 font-mono text-2xs text-ink-soft">
                        {ahUsd(cents)} · {share.toFixed(1)}%
                      </span>
                    </div>
                    <AhMeter value={share} color="var(--accent)" height={6} label={`${name} share ${share.toFixed(1)}%`} />
                  </li>
                );
              })}
            </ul>
            <p className="mt-3 text-2xs text-ink-faint">
              Concentration above 30% with a single float pool requires a documented fallback distributor (procurement policy
              R-4.2).
            </p>
          </AhCard>
        </div>

        <div className="grid gap-3 lg:grid-cols-12">
          {/* Adjustments */}
          <AhCard title="Recent cost adjustments" note="rebates & write-offs" icon={<Scale className="size-4" />} className="lg:col-span-7">
            <ul className="flex flex-col">
              {AhCogsAdjusts.map((a, i, arr) => (
                <li key={a.date} className={`flex flex-wrap items-center gap-3 py-3 ${i < arr.length - 1 ? "border-b border-line" : ""}`}>
                  <Badge tone="neutral" dot={false} className="font-mono">
                    {a.date}
                  </Badge>
                  <span className="min-w-0 flex-1 truncate text-[13px] text-ink-soft">{a.note}</span>
                  <Badge tone="accent" dot={false}>
                    {a.supplier}
                  </Badge>
                  <span className={`tnum font-mono text-[13px] font-semibold ${a.cents < 0 ? "text-ok" : "text-warn"}`}>
                    {a.cents < 0 ? "−" : "+"}
                    {ahUsd(Math.abs(a.cents))}
                  </span>
                </li>
              ))}
            </ul>
          </AhCard>

          {/* Costing policy */}
          <AhCard title="Costing policy" icon={<FileText className="size-4" />} className="lg:col-span-5">
            <ul className="flex flex-col gap-2.5 text-[13px] text-ink-soft">
              {[
                "Unit cost snapshots capture the supplier rate at delivery time; repricings post as adjustments, not restatements.",
                "COGS is recognized on confirmed delivery journal (liability:orders:unearned → revenue:topups).",
                "Expired inventory cards write off against expense:cogs:vouchers with a manifest reference.",
              ].map((t) => (
                <li key={t} className="flex items-start gap-2">
                  <Banknote className="mt-0.5 size-3.5 shrink-0 text-ink-faint" aria-hidden />
                  {t}
                </li>
              ))}
            </ul>
          </AhCard>
        </div>

        <Tile tint="sage" className="p-4">
          <p className="text-xs text-ink-soft">
            Read-only view — supplier rates here reconcile to the <strong className="text-ink">expense:cogs:*</strong> accounts
            in the ledger. Posting belongs to <strong className="text-ink">Adjustments</strong>; rate renegotiations
            arrive via contract annexes, never manual edits.
          </p>
        </Tile>
      </div>
    </AdminShell>
  );
}
