/* PAGE-095 done — /admin/catalog/gift-cards */

import { Suspense } from "react";
import Link from "next/link";
import { AdminShell } from "@/components/admin/admin-shell";
import { AcDenseTable, AcKpiTile, AcMarginChip, AcPill } from "@/components/admin-catalog/AcUi";
import { acDenominationMatrix } from "@/components/admin-catalog/ac-reads";
import { acMarginPct } from "@/components/admin-catalog/admin-data";
import { formatUSD } from "@/components/ui/price";
import { Skeleton } from "@/components/ui/skeleton";
import { Gift } from "@/components/icon";

export const metadata = { title: "Gift cards" };

async function GiftCardsBody() {
  const rows = (await acDenominationMatrix()).filter((r) => r.kind === "voucher");
  const games = [...new Map(rows.map((r) => [r.gameId, { name: r.gameName, slug: r.gameSlug }])).entries()];
  const thin = rows.filter((r) => acMarginPct(r) < 8).length;
  const avg = rows.reduce((s, r) => s + acMarginPct(r), 0) / (rows.length || 1);
  const stockIssues = rows.filter((r) => r.stock !== "in-stock").length;

  return (
    <div className="space-y-4">
      <div className="grid gap-3 sm:grid-cols-3">
        <AcKpiTile tone="sand" label="Card brands" value={`${games.length}`} meta="wallet + streaming vouchers" />
        <AcKpiTile tone="sage" label="Average margin" value={`${avg.toFixed(1)}%`} meta="platform fees bite hardest here" />
        <AcKpiTile tone="blush" label="Thin-margin SKUs" value={`${thin}`} meta={`${stockIssues} with stock issues`} />
      </div>

      <AcDenseTable
        label="Gift cards and streaming vouchers"
        minWidth="900px"
        head={["SKU", "Brand", "Denomination", "Cost", "Retail", "Margin", "Stock"]}
      >
        {rows.map((r) => (
          <tr key={r.id} className={acMarginPct(r) < 8 ? "bg-warn-soft/40" : ""}>
            <th scope="row" className="px-4 py-3 text-start font-semibold text-ink">
              <Link href={`/admin/catalog/denominations/${r.id}/edit`} className="cursor-pointer">
                {r.sku}
              </Link>
            </th>
            <td className="px-4 py-3 text-ink-soft">{r.gameName}</td>
            <td className="px-4 py-3 text-ink-soft">
              {r.label}
              {r.badge && <span className="ms-1 text-2xs text-accent">{r.badge}</span>}
            </td>
            <td className="px-4 py-3 text-ink-faint">{formatUSD(r.costCents)}</td>
            <td className="px-4 py-3 font-semibold text-ink">{formatUSD(r.retailCents)}</td>
            <td className="px-4 py-3">
              <AcMarginChip marginPct={acMarginPct(r)} />
            </td>
            <td className="px-4 py-3">
              <AcPill tone={r.stock === "in-stock" ? "ok" : r.stock === "low" ? "warn" : "accent"}>
                {r.stock === "in-stock" ? "In stock" : r.stock === "low" ? "Low stock" : "Restocking"}
              </AcPill>
            </td>
          </tr>
        ))}
      </AcDenseTable>

      <p className="flex items-start gap-2 rounded-tile-md bg-card-muted px-4 py-3 text-2xs text-ink-soft">
        <Gift className="mt-0.5 size-3.5 shrink-0 text-ink-faint" aria-hidden />
        Voucher margin below 8% is highlighted — the gift-card margin floor rule (PAGE-098, draft) would
        auto-raise these by $0.25 once finance signs off.
      </p>
    </div>
  );
}

export default function AdminGiftCardsPage() {
  return (
    <AdminShell
      title="Gift cards"
      subtitle="Wallet and streaming voucher SKUs — thin-margin family under cost-guard watch"
    >
      <Suspense fallback={<Skeleton className="h-96" />}>
        <GiftCardsBody />
      </Suspense>
    </AdminShell>
  );
}
