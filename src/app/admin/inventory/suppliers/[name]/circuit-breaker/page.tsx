/* PAGE-109 done — /admin/inventory/suppliers/[name]/circuit-breaker */

import { notFound } from "next/navigation";
import { Zap, ShieldCheck } from "@/components/icon";
import { AdminShell } from "@/components/admin/admin-shell";
import { Badge } from "@/components/ui/badge";
import { Tile } from "@/components/ui/tile";
import { ScrollTable, Thead, TRow, TD_C } from "@/components/admin-ops/dense-table";
import {
  CIRCUIT_BREAKERS,
  SUPPLIERS,
  SUPPLIER_NAMES,
  type SupplierId,
} from "@/components/admin-ops/admin-data";
import { fmtDateTime } from "@/components/admin-ops/format";
import { BreakerStateViz } from "./breaker-viz";
import { BreakerControls } from "./breaker-controls";

export const metadata = { title: "Circuit breaker" };

const SUPPLIER_IDS: SupplierId[] = ["smileone", "unipin", "codashop", "razergold", "vaultdirect"];

/* Partner ids are enumerable demo data — prerender one page per supplier. */
export function generateStaticParams() {
  return SUPPLIER_IDS.map((name) => ({ name }));
}

export default async function CircuitBreakerPage(props: PageProps<"/admin/inventory/suppliers/[name]/circuit-breaker">) {
  const { name } = await props.params;
  if (!SUPPLIER_IDS.includes(name as SupplierId)) notFound();
  const id = name as SupplierId;
  const breaker = CIRCUIT_BREAKERS[id];

  const chain = SUPPLIER_IDS.filter((s) => s !== id && SUPPLIERS.find((o) => o!.id === s)?.status === "ok");

  return (
    <AdminShell
      title={`${SUPPLIER_NAMES[id]} · circuit breaker`}
      subtitle="Failure containment per fulfillment partner — open, cooldown, probe, close."
      actions={
        <>
          <Badge tone={breaker.state === "closed" ? "ok" : breaker.state === "half-open" ? "warn" : "danger"}>
            {breaker.state}
          </Badge>
          <Badge tone="neutral">threshold 5% err / 60 s</Badge>
        </>
      }
    >
      <div className="grid gap-3 lg:grid-cols-3">
        <Tile tint="card" className="p-5 lg:col-span-2">
          <BreakerStateViz state={breaker.state} />
          {breaker.cooldownUntil && (
            <p className="tnum mt-4 rounded-tile bg-card-muted px-3 py-2 text-[13px] text-ink-soft">
              Cooldown until <strong className="tnum text-ink">{fmtDateTime(breaker.cooldownUntil)}</strong> ·
              probes in window: <strong className="tnum text-ink">{breaker.probes}</strong>
            </p>
          )}
        </Tile>
        <Tile tint={id === "razergold" ? "blush" : "sage"} className="p-5">
          <h2 className="flex items-center gap-2 text-sm font-semibold text-ink">
            <Zap className="size-4 text-accent" aria-hidden /> Failover chain
          </h2>
          <p className="mt-2 text-[13px] text-ink-soft">
            When {SUPPLIER_NAMES[id]} trips, traffic re-routes down tier order:
          </p>
          <ol className="tnum mt-2 space-y-1 text-[13px] font-semibold text-ink">
            <li>1 · {chain[0] ?? "no open provider — queue drains"}</li>
            <li>2 · {chain[1] ?? "vaultdirect internal stock"}</li>
          </ol>
          <p className="mt-3 flex items-start gap-2 text-2xs text-ink-faint">
            <ShieldCheck className="mt-0.5 size-3.5 shrink-0" aria-hidden />
            Reservations leased under the open circuit are re-priced, never double-charged (idempotency key
            = item_number).
          </p>
        </Tile>
      </div>

      <div className="mt-4">
        <BreakerControls state={breaker.state} supplierName={SUPPLIER_NAMES[id]} />
      </div>

      <div className="mt-5">
        <h2 className="mb-2 text-2xs font-semibold uppercase tracking-wider text-ink-soft">Trip history</h2>
        <ScrollTable label="Circuit trip history" minWidth="54rem">
          <Thead columns={["Tripped at (UTC)", "Cause", "Detail", "Recovered"]} />
          <tbody>
            {breaker.trips.length === 0 && (
              <tr>
                <td className={`${TD_C} tnum text-ink-faint`} colSpan={4}>
                  No trips recorded — this breaker has never opened. The happy path.
                </td>
              </tr>
            )}
            {breaker.trips.map((t, i) => (
              <TRow key={i}>
                <td className={`${TD_C} tnum font-mono text-2xs`}>{fmtDateTime(t.at)}</td>
                <td className={`${TD_C} font-semibold`}>{t.cause}</td>
                <td className={`${TD_C} max-w-[28rem] whitespace-normal text-ink-soft`}>{t.detail}</td>
                <td className={TD_C}>
                  {t.recoveredAt ? <Badge tone="ok">{fmtDateTime(t.recoveredAt)}</Badge> : <Badge tone="danger">still open</Badge>}
                </td>
              </TRow>
            ))}
          </tbody>
        </ScrollTable>
      </div>

      <p className="mt-3 text-2xs text-ink-faint">
        The blank table means the breaker has never opened on this provider — the happy path. Attempts are
        tracked per item_number and trip counters reset on key rotation windows.
      </p>
    </AdminShell>
  );
}
