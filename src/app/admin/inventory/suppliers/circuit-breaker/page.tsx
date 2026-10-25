/* PAGE-109 done — /admin/inventory/suppliers/circuit-breaker (spec route, fleet level) */

import Link from "next/link";
import { Zap, ShieldCheck, Activity } from "@/components/icon";
import { AdminShell } from "@/components/admin/admin-shell";
import { Badge } from "@/components/ui/badge";
import { Tile } from "@/components/ui/tile";
import { ScrollTable, Thead, TRow, TD_C } from "@/components/admin-ops/dense-table";
import {
  CIRCUIT_BREAKERS,
  SUPPLIERS,
  SUPPLIER_NAMES,
  type SupplierId,
  type CircuitState,
} from "@/components/admin-ops/admin-data";
import { fmtDateTime } from "@/components/admin-ops/format";
import { FleetControls } from "./fleet-controls";

export const metadata = { title: "Manual failover & circuit breakers — Slix" };

const SUPPLIER_IDS: SupplierId[] = ["smileone", "unipin", "codashop", "razergold", "vaultdirect"];

/* Fixed demo anchor — same instant the whole demo universe uses (ag-demo). */
const DEMO_NOW_MS = Date.UTC(2026, 9, 25, 12, 0, 0);

const STATE_TONE: Record<CircuitState, "ok" | "warn" | "danger"> = {
  closed: "ok",
  "half-open": "warn",
  open: "danger",
};

/* One wall of the most recent trip events across the fleet, newest first. */
const RECENT_TRIPS = SUPPLIER_IDS.flatMap((id) =>
  CIRCUIT_BREAKERS[id].trips.map((t) => ({ id, ...t }))
).sort((a, b) => (a.at < b.at ? 1 : -1));

export default function FleetCircuitBreakerPage() {
  const fleetOpen = SUPPLIER_IDS.filter((id) => CIRCUIT_BREAKERS[id].state === "open").length;
  const fleetDegraded = SUPPLIER_IDS.filter((id) => CIRCUIT_BREAKERS[id].state === "half-open").length;
  const withFailover = SUPPLIERS.filter((s) => s.status !== "ok").length;

  return (
    <AdminShell
      title="Manual supplier failover & circuit breakers"
      subtitle="Emergency posture across all fulfillment partners — trip, probe, close, or force reroute fleet-wide."
      actions={
        <>
          <Badge tone={fleetOpen > 0 ? "danger" : "ok"}>{fleetOpen} open</Badge>
          <Badge tone="warn">{fleetDegraded} probing</Badge>
          <Badge tone="neutral">OPERATIONS_LEAD</Badge>
        </>
      }
    >
      {/* Fleet posture tiles */}
      <div className="grid gap-3 md:grid-cols-3">
        <Tile tint="card" className="p-5">
          <h2 className="flex items-center gap-2 text-2xs font-semibold uppercase tracking-wider text-ink-soft">
            <Zap className="size-3.5 text-accent" aria-hidden /> Open circuits
          </h2>
          <p className="tnum mt-2 font-mono text-3xl font-bold text-ink">{fleetOpen}</p>
          <p className="mt-1 text-[13px] text-ink-soft">
            {fleetOpen > 0
              ? "Traffic on these providers re-routes down tier order until probes recover."
              : "All providers in normal traffic."}
          </p>
        </Tile>
        <Tile tint={fleetDegraded > 0 ? "butter" : "card"} className="p-5">
          <h2 className="flex items-center gap-2 text-2xs font-semibold uppercase tracking-wider text-ink-soft">
            <Activity className="size-3.5 text-accent" aria-hidden /> Providers degraded
          </h2>
          <p className="tnum mt-2 font-mono text-3xl font-bold text-ink">{withFailover}</p>
          <p className="mt-1 text-[13px] text-ink-soft">Health ≠ circuit state; see route telemetry for error mix.</p>
        </Tile>
        <Tile tint="sage" className="p-5">
          <h2 className="flex items-center gap-2 text-2xs font-semibold uppercase tracking-wider text-ink-soft">
            <ShieldCheck className="size-3.5 text-accent" aria-hidden /> Invoice safety net
          </h2>
          <p className="mt-2 text-[13px] text-ink-soft">
            Leases opened under a circuit that later trips are idempotent on <code className="font-mono text-2xs">
              item_number
            </code>{" "}
            — re-pricing happens, double-charging never does.
          </p>
        </Tile>
      </div>

      {/* Per-supplier breaker matrix — drill-down into detail pages */}
      <div className="mt-5">
        <h2 className="mb-2 text-2xs font-semibold uppercase tracking-wider text-ink-soft">Breakers per partner</h2>
        <ScrollTable label="Per-supplier circuit breaker states" minWidth="60rem">
          <Thead
            columns={["Supplier", "Priority", "State", "Cooldown until (UTC)", "Probes in window", "Trips 7d", "Breaker log"]}
          />
          <tbody>
            {SUPPLIER_IDS.map((id, i) => {
              const b = CIRCUIT_BREAKERS[id];

              /* Demo-time window: anchored to the deterministic demo NOW
                 (ag-demo 2026-10-25T12:00Z) — never wall-clock Date.now(),
                 which would block prerendering under Cache Components.   */
              const trips7d = b.trips.filter((t) => !t.recoveredAt || Date.parse(t.at) > DEMO_NOW_MS - 7 * 86_400_000).length;
              return (
                <TRow key={id}>
                  <td className={TD_C}>
                    <span className="font-semibold text-ink">{SUPPLIERS.find((o) => o.id === id)?.name ?? SUPPLIER_NAMES[id]}</span>
                  </td>
                  <td className={`${TD_C} tnum font-mono text-2xs`}>{(i + 1) * 10}</td>
                  <td className={TD_C}>
                    <Badge tone={STATE_TONE[b.state]}>{b.state}</Badge>
                  </td>
                  <td className={`${TD_C} tnum font-mono text-2xs`}>{b.cooldownUntil ? fmtDateTime(b.cooldownUntil) : "—"}</td>
                  <td className={`${TD_C} tnum font-mono text-2xs`}>{b.probes}</td>
                  <td className={`${TD_C} tnum font-mono text-2xs`}>{trips7d}</td>
                  <td className={`${TD_C} text-2xs text-ink-soft`}>
                    <Link href={`/admin/inventory/suppliers/${id}/circuit-breaker`} className="tnum font-mono underline-offset-2 hover:underline">
                      Open →
                    </Link>
                  </td>
                </TRow>
              );
            })}
          </tbody>
        </ScrollTable>
      </div>

      {/* Fleet emergency posture */}
      <div className="mt-5">
        <FleetControls />
      </div>

      {/* Trip history wall (recent across fleet) */}
      <div className="mt-5">
        <h2 className="mb-2 text-2xs font-semibold uppercase tracking-wider text-ink-soft">Recent trips — fleet wall</h2>
        <ScrollTable label="Recent circuit trips across all suppliers" minWidth="54rem">
          <Thead columns={["At (UTC)", "Supplier", "Cause", "Detail", "Recovered"]} />
          <tbody>
            {RECENT_TRIPS.map((t, i) => (
              <TRow key={i}>
                <td className={`${TD_C} tnum font-mono text-2xs`}>{fmtDateTime(t.at)}</td>
                <td className={`${TD_C} font-semibold`}>{SUPPLIERS.find((s) => s.id === t.id)?.name ?? SUPPLIER_NAMES[t.id]}</td>
                <td className={`${TD_C} max-w-[16rem] font-semibold`}>{t.cause}</td>
                <td className={`${TD_C} max-w-[26rem] whitespace-normal text-ink-soft`}>{t.detail}</td>
                <td className={TD_C}>
                  {t.recoveredAt ? <Badge tone="ok">{fmtDateTime(t.recoveredAt)}</Badge> : <Badge tone="danger">still open</Badge>}
                </td>
              </TRow>
            ))}
          </tbody>
        </ScrollTable>
      </div>

      <p className="mt-3 text-2xs text-ink-faint">
        Drilling into a single partner locks this console to that instance:{" "}
        <Link href="/admin/inventory/suppliers/smileone/circuit-breaker" className="text-accent underline underline-offset-2">
          /admin/inventory/suppliers/[name]/circuit-breaker
        </Link>{" "}
        — trip/restore manually there.
      </p>
    </AdminShell>
  );
}
