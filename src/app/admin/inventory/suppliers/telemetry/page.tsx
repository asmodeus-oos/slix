/* PAGE-108 done — /admin/inventory/suppliers/telemetry */

import { Clock, Refresh, Zap } from "@/components/icon";
import { AdminShell } from "@/components/admin/admin-shell";
import { Badge } from "@/components/ui/badge";
import { Tile } from "@/components/ui/tile";
import { ScrollTable, Thead, TRow, TD_C, StateChip } from "@/components/admin-ops/dense-table";
import { SUPPLIERS, SUPPLIER_NAMES, SUPPLIER_TELEMETRY } from "@/components/admin-ops/admin-data";
import { fmtDateTime } from "@/components/admin-ops/format";

export const metadata = { title: "Supplier telemetry" };

/* 24-point latency sparkline — plain inline SVG, token-stroked. */
function Sparkline({ points, offline }: { points: number[]; offline: boolean }) {
  const w = 240;
  const h = 48;
  const max = Math.max(...points, 1);
  const step = points.length > 1 ? (w - 8) / (points.length - 1) : 0;
  const path = points
    .map((p, i) => `${i === 0 ? "M" : "L"}${(4 + i * step).toFixed(1)},${(h - 4 - (p / max) * (h - 10)).toFixed(1)}`)
    .join(" ");
  return (
    <svg viewBox={`0 0 ${w} ${h}`} role="img" aria-label="24-point latency timeline" className="h-12 w-[15rem]">
      {!offline && (
        <>
          <path d={path} fill="none" stroke="currentColor" strokeWidth="1.5" className="text-accent" strokeLinejoin="round" strokeLinecap="round" />
          <path d={path} fill="none" stroke="currentColor" strokeWidth="1" className="text-accent opacity-30" strokeDasharray="3 5" />
          {points.map((p, i) => (
            <circle key={i} cx={(4 + i * step).toFixed(1)} cy={(h - 4 - (p / max) * (h - 10)).toFixed(1)} r="1.4" fill="currentColor" className="text-accent" />
          ))}
        </>
      )}
      {offline && (
        <text x={w / 2} y={h / 2} textAnchor="middle" dominantBaseline="middle" fill="currentColor" className="text-danger text-[11px] font-semibold">
          circuit OPEN — no samples
        </text>
      )}
    </svg>
  );
}

export default function AdminSupplierTelemetryPage() {
  return (
    <AdminShell
      title="Supplier telemetry"
      subtitle="24-sample round-trip windows, error-code mixes and the live events wall."
      actions={<Badge tone="neutral">window · last 24 samples × p50 cadence</Badge>}
    >
      <div className="space-y-4">
        {SUPPLIER_TELEMETRY.map((t) => {
          const sup = SUPPLIERS.find((s) => s.id === t.id)!;
          const offline = sup.status === "offline";
          return (
            <Tile key={t.id} tint="card" className="overflow-hidden">
              <div className="flex flex-wrap items-start justify-between gap-3 border-b border-line p-4">
                <div>
                  <h2 className="flex items-center gap-2 font-display text-lg font-bold text-ink">
                    {SUPPLIER_NAMES[t.id]}
                    <StateChip state={sup.status === "ok" ? "healthy" : sup.status} />
                  </h2>
                  <p className="tnum mt-1 flex items-center gap-3 text-2xs text-ink-soft">
                    <span className="flex items-center gap-1"><Clock className="size-3" aria-hidden /> p50 {t.p50} ms</span>
                    <span>p95 {t.p95.toLocaleString("en-US")} ms</span>
                    <span>p99 {t.p99.toLocaleString("en-US")} ms</span>
                  </p>
                </div>
                <Sparkline points={t.points} offline={offline} />
              </div>

              <div className="grid gap-0 md:grid-cols-2">
                <div className="p-4">
                  <h3 className="mb-2 flex items-center gap-1.5 text-2xs font-semibold uppercase tracking-wider text-ink-soft">
                    <Zap className="size-3" aria-hidden /> Error-code mix
                  </h3>
                  <ul className="tnum text-[13px]">
                    {t.codes.map((c) => (
                      <li key={c.code} className="flex justify-between border-b border-line py-1.5 last:border-0">
                        <span className="flex items-center gap-2">
                          <span className={`font-mono font-semibold ${c.code === "200" ? "text-ok" : c.code === "429" ? "text-warn" : "text-danger"}`}>
                            {c.code}
                          </span>
                          <span className="text-ink-soft">{c.label}</span>
                        </span>
                        <span className="font-semibold text-ink">{c.count.toLocaleString("en-US")}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="border-t border-line bg-card-muted/50 p-4 md:border-t-0 md:border-l">
                  <h3 className="mb-2 flex items-center gap-1.5 text-2xs font-semibold uppercase tracking-wider text-ink-soft">
                    <Refresh className="size-3" aria-hidden /> Live events wall
                  </h3>
                  <ul className="space-y-2 text-[13px]">
                    {t.wall.map((e, i) => (
                      <li key={i} className="flex items-start justify-between gap-2">
                        <span className="tnum font-mono text-2xs font-semibold">
                          <Badge tone={e.code === "200" ? "ok" : e.code === "429" ? "warn" : "danger"}>{e.code}</Badge>
                        </span>
                        <span className="min-w-0 flex-1 text-ink-soft">
                          <span className="font-mono text-2xs text-ink">{e.endpoint}</span>
                          <br />
                          {e.note}
                        </span>
                        <span className="tnum shrink-0 text-2xs text-ink-faint">{fmtDateTime(e.at)}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </Tile>
          );
        })}
      </div>

      <ScrollTable label="Latency percentile summary">
        <Thead columns={["Supplier", "p50", "p95", "p99", "Circuit", "Timestamps wall latest"]} />
        <tbody>
          {SUPPLIER_TELEMETRY.map((t) => {
            const sup = SUPPLIERS.find((s) => s.id === t.id)!;
            return (
              <TRow key={t.id}>
                <td className={`${TD_C} font-semibold`}>{SUPPLIER_NAMES[t.id]}</td>
                <td className={`${TD_C} tnum`}>{t.p50} ms</td>
                <td className={`${TD_C} tnum text-ink-soft`}>{t.p95.toLocaleString("en-US")} ms</td>
                <td className={`${TD_C} tnum text-ink-soft`}>{t.p99.toLocaleString("en-US")} ms</td>
                <td className={TD_C}><StateChip state={sup.circuit} /></td>
                <td className={`${TD_C} tnum font-mono text-2xs text-ink-soft`}>
                  {fmtDateTime(t.wall[t.wall.length - 1]?.at ?? sup.id)}
                </td>
              </TRow>
            );
          })}
        </tbody>
      </ScrollTable>
    </AdminShell>
  );
}
