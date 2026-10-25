/* PAGE-090 done — /admin/catalog */

import { Suspense } from "react";
import Link from "next/link";
import { AdminShell } from "@/components/admin/admin-shell";
import { AcDenseTable, AcKpiTile, AcMarginChip, AcPill } from "@/components/admin-catalog/AcUi";
import { acCatalogOverview } from "@/components/admin-catalog/ac-reads";
import { AC_REVENUE_7D } from "@/components/admin-catalog/admin-data";
import { formatUSD } from "@/components/ui/price";
import { Skeleton } from "@/components/ui/skeleton";

export const metadata = { title: "Catalog overview" };

async function OverviewBody() {
  const { kpis, games, lowStock } = await acCatalogOverview();
  const revenue7d = AC_REVENUE_7D;
  const total = revenue7d.reduce((s, d) => s + d.cents, 0);
  const peak = Math.max(...revenue7d.map((d) => d.cents));
  const peakDay = revenue7d.find((d) => d.cents === peak)?.day ?? "—";
  const worstMargin = [...games].sort((a, b) => a.marginAvgPct - b.marginAvgPct)[0];

  return (
    <div className="space-y-4">
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
        <AcKpiTile tone="sand" label="Active games" value={`${kpis.activeGames} / ${games.length}`} meta="live on storefront" />
        <AcKpiTile tone="sage" label="SKUs priced" value={`${kpis.skuCount}`} meta="denominations across catalog" />
        <AcKpiTile tone="blush" label="Stock issues" value={`${kpis.stockIssues}`} meta="low or restocking" />
        <AcKpiTile tone="sky" label="Avg margin" value={`${kpis.avgMarginPct.toFixed(1)}%`} meta={worstMargin && <>weakest: {worstMargin.name}</>} />
        <AcKpiTile tone="butter" label="Route incidents" value={`${kpis.routeIncidents}`} meta="breaker not closed" />
      </div>

      <section aria-label="Storefront revenue, last 7 days" className="rounded-tile border border-line bg-card p-5">
        <div className="mb-4 flex flex-wrap items-end justify-between gap-2">
          <div>
            <h2 className="font-display text-sm font-bold text-ink">Storefront revenue · last 7 days</h2>
            <p className="text-xs text-ink-soft">Catalog-side take before fees</p>
          </div>
          <p className="tnum font-display text-lg font-bold text-ink">
            {formatUSD(total, { compact: true })}
            <span className="ms-2 text-xs font-medium text-ink-faint">peak {peakDay}</span>
          </p>
        </div>
        {/* inline SVG bar chart — deterministic demo data (AC_REVENUE_7D) */}
        <svg
          className="w-full"
          viewBox="0 0 560 140"
          role="img"
          aria-label={`7-day revenue bars; peak on ${peakDay} at ${formatUSD(peak, { compact: true })}`}
        >
          {revenue7d.map((d, i) => {
            const barW = 52;
            const gap = (560 - barW * 7) / 6;
            const x = i * (barW + gap);
            const h = 20 + (d.cents / peak) * 92;
            const y = 120 - h;
            return (
              <g key={d.day}>
                <rect x={x} y={y} width={barW} height={h} rx={6} className="fill-accent-soft" />
                <text x={x + barW / 2} y={134} textAnchor="middle" className="fill-current text-ink-faint" fontSize="9">
                  {d.day}
                </text>
                <text x={x + barW / 2} y={y - 4} textAnchor="middle" className="fill-current text-ink-soft" fontSize="9" style={{ fontVariantNumeric: "tabular-nums" }}>
                  ${Math.round(d.cents / 100_000) / 10}k
                </text>
              </g>
            );
          })}
        </svg>
      </section>

      <div className="grid gap-4 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        <AcDenseTable label="Game grid" minWidth="720px" head={["Game", "Status", "SKUs", "Revenue day", "Blended margin"]}>
          {games.map((g) => (
            <tr key={g.id}>
              <th scope="row" className="px-4 py-3 text-start font-semibold text-ink">
                <Link href={`/admin/catalog/games/${g.id}/edit`} className="cursor-pointer">
                  {g.name}
                </Link>
              </th>
              <td className="px-4 py-3">
                <AcPill tone={g.status === "active" ? "ok" : g.status === "paused" ? "neutral" : "accent"}>
                  {g.status === "active" ? "Live" : g.status === "paused" ? "Paused" : "Restocking"}
                </AcPill>
              </td>
              <td className="px-4 py-3 text-ink-soft">{g.activeSkus}</td>
              <td className="px-4 py-3 text-ink-soft">{formatUSD(g.dailyRevenueCents)}</td>
              <td className="px-4 py-3">
                <AcMarginChip marginPct={g.marginAvgPct} />
              </td>
            </tr>
          ))}
        </AcDenseTable>

        <AcDenseTable label="Stock attention list" minWidth="300px" head={["SKU", "Game", "State"]}>
          {lowStock.map((r) => (
            <tr key={r.id}>
              <th scope="row" className="px-4 py-3 text-start font-semibold text-ink">
                {r.sku}
              </th>
              <td className="px-4 py-3 text-ink-soft">{r.gameName}</td>
              <td className="px-4 py-3">
                <AcPill tone={r.stock === "low" ? "warn" : "accent"}>{r.stock === "low" ? "Low" : "Restocking"}</AcPill>
              </td>
            </tr>
          ))}
        </AcDenseTable>
      </div>

      <nav aria-label="Quick actions" className="flex flex-wrap gap-2">
        {[
          { href: "/admin/catalog/games/new", label: "New game wizard" },
          { href: "/admin/catalog/denominations", label: "Denomination matrix" },
          { href: "/admin/catalog/bulk-operations", label: "Bulk price import" },
          { href: "/admin/catalog/supplier-routes", label: "Route health" },
        ].map((a) => (
          <Link key={a.href} href={a.href} className="cursor-pointer rounded-pill bg-card px-4 py-2.5 text-xs font-semibold text-ink-soft transition-colors hover:shadow-tile">
            {a.label}
          </Link>
        ))}
      </nav>
    </div>
  );
}

export default function CatalogOverviewPage() {
  return (
    <AdminShell
      title="Catalog overview"
      subtitle="Storefront health, revenue and stock posture across every game and card"
    >
      <Suspense
        fallback={
          <div className="space-y-3">
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
              {Array.from({ length: 5 }).map((_, i) => (
                <Skeleton key={i} className="h-24" />
              ))}
            </div>
            <Skeleton className="h-64" />
          </div>
        }
      >
        <OverviewBody />
      </Suspense>
    </AdminShell>
  );
}
