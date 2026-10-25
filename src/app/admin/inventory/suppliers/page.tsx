/* PAGE-106 done — /admin/inventory/suppliers */

import Link from "next/link";
import { Globe, Clock, Zap } from "@/components/icon";
import { AdminShell } from "@/components/admin/admin-shell";
import { Badge } from "@/components/ui/badge";
import { Tile } from "@/components/ui/tile";
import { ScrollTable, Thead, TRow, TD_C, StateChip } from "@/components/admin-ops/dense-table";
import { SUPPLIERS, SUPPLIER_NAMES } from "@/components/admin-ops/admin-data";
import { moneyCompact } from "@/components/admin-ops/format";

export const metadata = { title: "Supplier grid" };

function lastSync(secs: number): string {
  if (secs < 60) return `${secs}s ago`;
  if (secs < 3_600) return `${Math.floor(secs / 60)}m ago`;
  return `${Math.floor(secs / 3_600)}h ago`;
}

export default function AdminSuppliersPage() {
  return (
    <AdminShell
      title="Supplier grid"
      subtitle="Fulfillment partners — health, latency, circuit posture and outstanding float."
      actions={<Badge tone="neutral">{SUPPLIERS.length} suppliers · tier routing v3</Badge>}
    >
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {SUPPLIERS.map((s) => (
          <Tile key={s.id} tint="card" className="p-5">
            <div className="flex items-start justify-between gap-2">
              <div>
                <h2 className="font-display text-lg font-bold text-ink">{s.name}</h2>
                <p className="text-xs text-ink-soft">{s.kind} · {s.routes} routes</p>
              </div>
              <StateChip state={s.status === "ok" ? "healthy" : s.status} />
            </div>
            <dl className="tnum mt-3 space-y-1.5 text-[13px]">
              <div className="flex justify-between border-b border-line pb-1">
                <dt className="flex items-center gap-1.5 text-ink-soft">
                  <Zap className="size-3.5 text-ink-faint" aria-hidden /> Latency
                </dt>
                <dd className="font-semibold text-ink">{s.latencyMs > 0 ? `${s.latencyMs} ms` : "no traffic"}</dd>
              </div>
              <div className="flex justify-between border-b border-line pb-1">
                <dt className="text-ink-soft">Success rate</dt>
                <dd className="font-semibold text-ink">{s.successRate.toFixed(2)}%</dd>
              </div>
              <div className="flex justify-between border-b border-line pb-1">
                <dt className="flex items-center gap-1.5 text-ink-soft">
                  <Clock className="size-3.5 text-ink-faint" aria-hidden /> Last sync
                </dt>
                <dd className="font-semibold text-ink">{lastSync(s.lastSyncSecs)}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-ink-soft">Circuit</dt>
                <dd><StateChip state={s.circuit} /></dd>
              </div>
              <div className="flex justify-between border-t border-line pt-1.5">
                <dt className="font-semibold text-ink">Outstanding float</dt>
                <dd className="font-display font-bold text-ink">{moneyCompact(s.floatCents)}</dd>
              </div>
            </dl>
            <p className="mt-3 flex flex-wrap items-center gap-1 text-2xs text-ink-faint">
              <Globe className="size-3" aria-hidden />
              {s.regions.join(" · ")}
            </p>
            <div className="mt-3 flex gap-2">
              <Link
                href={`/admin/inventory/suppliers/${s.id}/circuit-breaker`}
                className="text-[13px] font-semibold text-accent underline-offset-2 hover:underline"
              >
                Circuit breaker
              </Link>
              <span aria-hidden className="text-ink-faint">·</span>
              <Link
                href="/admin/inventory/suppliers/telemetry"
                className="text-[13px] font-semibold text-accent underline-offset-2 hover:underline"
              >
                Telemetry
              </Link>
            </div>
          </Tile>
        ))}
      </div>

      <div className="mt-5">
        <ScrollTable label="Supplier route tiers">
          <Thead columns={["Supplier", "Kind", "Regions", "Routes", "Circuit", "Status"]} />
          <tbody>
            {SUPPLIERS.map((s) => (
              <TRow key={s.id}>
                <td className={`${TD_C} font-semibold`}>{SUPPLIER_NAMES[s.id]}</td>
                <td className={`${TD_C} text-ink-soft`}>{s.kind}</td>
                <td className={`${TD_C} text-ink-soft`}>{s.regions.join(" · ")}</td>
                <td className={`${TD_C} tnum font-semibold`}>{s.routes}</td>
                <td className={TD_C}><StateChip state={s.circuit} /></td>
                <td className={TD_C}><StateChip state={s.status === "ok" ? "healthy" : s.status} /></td>
              </TRow>
            ))}
          </tbody>
        </ScrollTable>
      </div>
    </AdminShell>
  );
}
