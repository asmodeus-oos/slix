/* PAGE-133 done — /admin/finance/analytics/sku */

import { PieChart, Percent, Gamepad, Star } from "@/components/icon";
import { AdminShell } from "@/components/admin/admin-shell";
import { Tile } from "@/components/ui/tile";
import { Badge } from "@/components/ui/badge";
import { AhKpi, AhCard, AhTableWrap, AhTh, AhTd, AhLegend, AhDelta } from "@/components/admin-heat/ah-ui";
import { AhScatter, AhHeatCell } from "@/components/admin-heat/ah-charts";
import { AhSkuRows, AhSkuHeatMetrics, ahUsd, ahNum } from "@/components/admin-heat/admin-data";

export const metadata = { title: "SKU profitability" };

/* Granular unit economics: which packs (8100 UC vs 60 UC style splits) carry
   the margin vs the volume. Server-computed scatter + 4-metric heatmap. */

const revenueTotal = AhSkuRows.reduce((a, r) => a + r.revenueCents, 0);
const unitsTotal = AhSkuRows.reduce((a, r) => a + r.units, 0);
const bestMargin = [...AhSkuRows].sort((a, b) => b.marginPct - a.marginPct)[0];
const watch = [...AhSkuRows].sort((a, b) => a.marginPct - b.marginPct)[0];

export default function SkuPage() {
  return (
    <AdminShell
      title="SKU profitability"
      subtitle="Unit economics per pack — margin vs volume, returns pressure and velocity"
      actions={
        <Badge tone="accent" dot={false}>
          FINANCE_DIRECTOR scope
        </Badge>
      }
    >
      <div className="space-y-4">
        {/* KPI strip */}
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <AhKpi label="Revenue (30d)" value={ahUsd(revenueTotal)} hint={`${ahNum(unitsTotal)} units across ${AhSkuRows.length} SKUs`} />
          <AhKpi label="Best margin" value={bestMargin.marginPct.toFixed(1) + "%"} hint={`${bestMargin.sku} · ${bestMargin.game}`} />
          <AhKpi label="Margin watch" value={watch.marginPct.toFixed(1) + "%"} hint={`${watch.sku} — thin spread on Steam`} />
          <AhKpi label="Avg retail per unit" value={ahUsd(revenueTotal / unitsTotal)} hint="weighted across all packs" />
        </div>

        <div className="grid gap-3 lg:grid-cols-12">
          {/* Scatter */}
          <AhCard
            title="Margin vs volume positioning"
            note="bubble size = revenue share"
            icon={<PieChart className="size-4" />}
            headerExtra={<Badge tone="neutral" dot={false}>30d</Badge>}
            className="lg:col-span-7"
          >
            <div className="h-48">
              <AhScatter
                height={190}
                pts={AhSkuRows.map((r) => {
                  const maxUnits = Math.max(...AhSkuRows.map((x) => x.units));
                  const maxRev = Math.max(...AhSkuRows.map((x) => x.revenueCents));
                  return {
                    x: r.units / maxUnits,
                    y: r.marginPct / 100,
                    r: 2 + (r.revenueCents / maxRev) * 3.4,
                    tone: r.marginPct >= 28 ? "ok" : r.marginPct >= 15 ? "warn" : "danger",
                  };
                })}
              />
            </div>
            <p className="mt-1.5 text-2xs text-ink-faint">
              X — unit volume · Y — gross margin % · dots colored by margin band (ok ≥ 28% · 15–28% · below 15%)
            </p>
            <div className="mt-2 flex flex-wrap items-center gap-3">
              {AhSkuRows.map((r) => (
                <span key={r.sku} className="text-2xs text-ink-soft">
                  <span className="font-semibold text-ink">{r.sku}</span> {(r.revenueCents / revenueTotal * 100).toFixed(1)}%
                </span>
              ))}
            </div>
          </AhCard>

          {/* Heatmap legend + top/bottom callouts */}
          <div className="space-y-3 lg:col-span-5">
            <AhCard title="Leaderboard callouts" icon={<Star className="size-4" />} note="margin leaders & laggards">
              <ul className="flex flex-col">
                {[...AhSkuRows]
                  .sort((a, b) => b.marginPct - a.marginPct)
                  .slice(0, 3)
                  .concat([...AhSkuRows].sort((a, b) => a.marginPct - b.marginPct).slice(0, 1))
                  .map((r, i, arr) => (
                    <li key={r.sku} className={`flex items-center gap-3 py-2.5 ${i < arr.length - 1 ? "border-b border-line" : ""}`}>
                      <span className="flex size-8 shrink-0 items-center justify-center rounded-tile-md bg-card-muted text-ink-faint">
                        <Gamepad className="size-4" aria-hidden />
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-[13px] font-semibold text-ink">{r.sku}</p>
                        <p className="tnum text-2xs text-ink-faint">{ahNum(r.units)} units · {ahUsd(r.revenueCents)}</p>
                      </div>
                      <span className={`tnum font-mono text-[13px] font-semibold ${r.marginPct >= 20 ? "text-ok" : "text-warn"}`}>
                        {r.marginPct.toFixed(1)}%
                      </span>
                      <AhDelta pct={r.trendPct} />
                    </li>
                  ))}
              </ul>
            </AhCard>
            <AhCard title="Heat metrics" icon={<Percent className="size-4" />} note="0 = floor, 100 = ceiling">
              <AhLegend items={AhSkuHeatMetrics.map((m, i) => ({ label: m, color: ["var(--accent)", "var(--ok)", "var(--warn)", "var(--danger)"][i] }))} />
              <p className="mt-2 text-2xs leading-relaxed text-ink-faint">
                Returns shading above 25% pulls the SKU into the monthly review — the reserve desk throttles it until
                dispute trends cool off (disputes page 130).
              </p>
            </AhCard>
          </div>
        </div>

        {/* Heatmap table */}
        <AhTableWrap label="SKU metric heatmap">
          <thead>
            <tr>
              <AhTh>SKU</AhTh>
              <AhTh>Game</AhTh>
              {AhSkuHeatMetrics.map((m) => (
                <AhTh key={m} align="end">{m}</AhTh>
              ))}
              <AhTh align="end">Units</AhTh>
              <AhTh align="end">Revenue</AhTh>
              <AhTh align="end">Margin</AhTh>
              <AhTh align="end">Trend</AhTh>
            </tr>
          </thead>
          <tbody>
            {[...AhSkuRows].sort((a, b) => b.revenueCents - a.revenueCents).map((r) => (
              <tr key={r.sku}>
                <AhTd className="font-semibold text-ink">{r.sku}</AhTd>
                <AhTd className="text-ink-soft">{r.game}</AhTd>
                {r.heat.map((v, i) => (
                  <AhHeatCell key={i} value={v} label={String(v)} />
                ))}
                <AhTd align="end">{ahNum(r.units)}</AhTd>
                <AhTd align="end" className="font-mono font-semibold text-ink">
                  {ahUsd(r.revenueCents)}
                </AhTd>
                <AhTd align="end">
                  <span className={`font-mono font-semibold ${r.marginPct >= 28 ? "text-ok" : r.marginPct >= 15 ? "text-ink" : "text-warn"}`}>
                    {r.marginPct.toFixed(1)}%
                  </span>
                </AhTd>
                <AhTd align="end">
                  <AhDelta pct={r.trendPct} />
                </AhTd>
              </tr>
            ))}
          </tbody>
        </AhTableWrap>

        <Tile tint="sage" className="p-4">
          <p className="text-xs text-ink-soft">
            Unit economics are downstream artifacts: margins here derive from COGS unit costs (page 126) less gateway
            effective MDR (page 125) and the refund-reserve drag (page 134). Big packs carry revenue; mid-denominations
            carry margin — route promos accordingly, never discount below reserve.
          </p>
        </Tile>
      </div>
    </AdminShell>
  );
}
