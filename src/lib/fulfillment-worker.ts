/* ── Slix fulfillment worker core (Phase 1) ───────────────────────────────────
   BullMQ-style semantics as PURE logic over a JobStore + supplier adapters:
   • lease       — atomically claim queued/retrying jobs with lease_until (SKIP
                   LOCKED when backed by Postgres; here a mutex-fake for tests)
   • process     — routeVia over supplier_routes → success | classify failure
   • retry/backoff — attempt < 5, retryable errors → backoff, else needs_manual
   • dead-letter — attempt hits max → state dead (admin override page 115)

   The Postgres implementation of JobStore (fulfillment.fulfillment_jobs +
   SKIP LOCKED) lands in Phase 4 when the app gets a live DB connection; the
   Buf(Mock)Memory store below keeps this unit-testable today.                 */

import {
  suppliers,
  routeVia,
  type SupplierGatewayKind,
  type SupplierResult,
} from "./suppliers";

export type JobState =
  | "queued"
  | "running"
  | "succeeded"
  | "retrying"
  | "needs_manual"
  | "dead";

export interface FulfillmentJob {
  id: string;
  itemNumber: string; // orders.order_items.item_number
  sku: string;
  attempt: number; // 0-based; < MAX_ATTEMPTS
  state: JobState;
  leases: Map<string /* gateway */, SupplierResult<unknown>> | null; // hop trail
  route?: { gateway: SupplierGatewayKind; priority: number } | null;
  leaseUntil: number | null; // epoch ms
  detail?: unknown;
}

export const MAX_ATTEMPTS = 5;
export const LEASE_MS = 30_000;
/** attempt 0 → immediate; 1 → 5s; 2 → 20s; 3 → 60s; 4 → 5m (exponential-ish). */
export function backoffMs(attempt: number): number {
  return [0, 5_000, 20_000, 60_000, 300_000][Math.min(attempt, 4)] ?? 300_000;
}

export interface JobStore {
  /** CLAIM a batch: only jobs whose lease has lapsed are visible. */
  leaseJobs(limit: number, nowMs: number): Promise<FulfillmentJob[]>;
  finalize(job: FulfillmentJob, nowMs: number): Promise<void>;
}

/* Circuit state per gateway (Phase 10 pages mirror this). */
const circuitOpen = new Set<SupplierGatewayKind>();
export function circuitState(gateway: SupplierGatewayKind): boolean {
  return circuitOpen.has(gateway);
}
export function tripCircuit(gateway: SupplierGatewayKind, open: boolean): void {
  if (open) circuitOpen.add(gateway);
  else circuitOpen.delete(gateway);
}

/** Single worker pass: lease → execute → classify. Returns summary for the
 *  /admin/fulfillment/queue board (queued counts are derived  by the store).  */
export async function processBatch(
  store: JobStore,
  nowMs = Date.now(),
  limit = 10
): Promise<{ succeeded: number; retrying: number; needsManual: number; dead: number }> {
  const jobs = await store.leaseJobs(limit, nowMs);
  const tally = { succeeded: 0, retrying: 0, needsManual: 0, dead: 0 };

  for (const job of jobs) {
    const result = await fulfillOnce(job);
    if (result.ok) {
      job.state = "succeeded";
      tally.succeeded += 1;
    } else if (result.error.class === "needs_manual") {
      job.state = "needs_manual";
      tally.needsManual += 1;
    } else if (result.error.retryable && job.attempt + 1 < MAX_ATTEMPTS) {
      job.attempt += 1;
      job.state = "retrying";
      job.leaseUntil = nowMs + backoffMs(job.attempt);
      tally.retrying += 1;
    } else if (job.attempt + 1 >= MAX_ATTEMPTS) {
      job.attempt += 1;
      job.state = "dead";
      tally.dead += 1;
    } else {
      job.state = "retrying";
      job.attempt += 1;
      job.leaseUntil = nowMs + backoffMs(job.attempt);
      tally.retrying += 1;
    }
    await store.finalize(job, nowMs);
  }
  return tally;
}

/* One attempt: pick route (or failover walk across all suppliers). */
async function fulfillOnce(job: FulfillmentJob): Promise<
  | { ok: true }
  | { ok: false; error: { retryable: boolean; class: string } }
> {
  job.state = "running";
  const routes = job.route ? [job.route] : [];
  const walk = await routeVia(
    routes.length ? routes : allSupplierRoutes(),
    async (gateway) => {
      const g = suppliers[gateway];
      return g.submitTopup({
        gameId: job.itemNumber.split("-")[0] ?? "x",
        playerRef: job.sku,
        sku: job.sku,
      });
    },
    circuitState
  );
  job.leases = walk.attempts.reduce((m, a) => {
    m.set(a.gateway, a.result);
    return m;
  }, new Map<SupplierGatewayKind, SupplierResult<unknown>>());
  if (walk.result.ok) return { ok: true };
  return { ok: false, error: walk.result.error };
}

function allSupplierRoutes(): {
  gateway: SupplierGatewayKind;
  priority: number;
}[] {
  return (Object.keys(suppliers) as SupplierGatewayKind[]).map((gateway, i) => ({
    gateway,
    priority: i * 10 + 10,
  }));
}

/* ── Memory store for tests / sandbox runs ─────────────────────────────────── */
export function memoryJobStore(jobs: FulfillmentJob[] = []): JobStore {
  return {
    async leaseJobs(limit, nowMs) {
      const claimable = jobs.filter(
        (j) =>
          (j.state === "queued" || j.state === "retrying") &&
          (j.leaseUntil === null || j.leaseUntil <= nowMs)
      );
      const batch = claimable.slice(0, limit);
      for (const j of batch) j.leaseUntil = nowMs + LEASE_MS; // prevent double-run
      return batch;
    },
    async finalize(job) {
      if (job.state !== "retrying" && job.state !== "queued") job.leaseUntil = null;
    },
  };
}

/** admin:115 override — manual assignment counts as one "run" for allowlists. */
export function hardOverride(job: FulfillmentJob, byAdmin: string, justification: string): boolean {
  if (justification.length < 20) return false;
  job.state = "succeeded";
  job.detail = { override: true, byAdmin, justification };
  return true;
}
