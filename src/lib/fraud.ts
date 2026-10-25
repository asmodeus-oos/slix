/* ── Slix fraud engine — velocity + rule results (Phase 1 core, Phase 13 ops) ─
   Rules numbered V-XX mirroring fraud.events.rule. Pure decision fn +
   a pluggable CounterStore for windowed counters (Redis in prod).            */

export type Severity = "low" | "medium" | "high" | "block";

export interface FraudContext {
  userId: string | null;
  guestEmail?: string | null;
  ip: string | null;
  // device fingerprint forwarded at checkout
  fingerprint?: string | null;
  orderTotalCents: number;
  itemCount: number;
  playerRefs: string[]; // distinct player ids in cart
  isGift: boolean;
}

export interface FraudDecision {
  verdict: "allow" | "review" | "block";
  rules: { rule: string; severity: Severity; note: string }[];
}

export interface CounterStore {
  /** Increment by `by` (default 1); returns the new windowed value. */
  incr(key: string, windowKey: string, by?: number): Promise<number>;
  get(key: string, windowKey: string): Promise<number>;
}

const LIMITS = {
  V01_ORDERS_PER_HOUR: 5,
  V02_DISCTINCT_PLAYERS_PER_HOUR: 3,
  V03_CARD_TURNS_PER_MINUTE: 10,
  V04_TOTAL_PER_DAY_USD: 4_00, // $400.00 in cents
} as const;

export const windowHour = (d = new Date()) =>
  `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, "0")}-${String(d.getUTCDate()).padStart(2, "0")}H${String(d.getUTCHours()).padStart(2, "0")}`;

export const windowMinute = (d = new Date()) =>
  `${windowHour(d)}M${String(d.getUTCMinutes()).padStart(2, "0")}`;

export const windowDay = (d = new Date()) =>
  `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, "0")}-${String(d.getUTCDate()).padStart(2, "0")}`;

export async function evaluate(
  ctx: FraudContext,
  store: CounterStore,
  now: // injectable for tests
  Date = new Date()
): Promise<FraudDecision> {
  const rules: FraudDecision["rules"] = [];
  const identity = ctx.userId ?? ctx.ip ?? "anon";

  // V-01 hourly order velocity
  const v01 = await store.incr("orders", `${identity}|${windowHour(now)}`);
  if (v01 > LIMITS.V01_ORDERS_PER_HOUR) {
    rules.push({ rule: "V-01", severity: "medium", note: `${v01} orders this hour (limit ${LIMITS.V01_ORDERS_PER_HOUR})` });
  }

  // V-02 multi-account player farming: same IP/identity piping many distinct players
  const v02 = await store.incr("players", `${identity}|${windowHour(now)}`);
  if (v02 > LIMITS.V02_DISCTINCT_PLAYERS_PER_HOUR && !ctx.isGift) {
    rules.push({ rule: "V-02", severity: "high", note: `${v02} distinct player IDs this hour (farming pattern)` });
  }

  // V-03 payment instrument retry storm (rate of card attempts incl. failures)
  const v03 = await store.incr("payments", `${identity}|${windowMinute(now)}`);
  if (v03 > LIMITS.V03_CARD_TURNS_PER_MINUTE) {
    rules.push({ rule: "V-03", severity: "block", note: `${v03} payment attempts/min — likely stolen card testing` });
  }

  // V-04 daily spend cap (accumulates cents, not order count)
  const v04 = await store.incr("spend_cents", `${identity}|${windowDay(now)}`, ctx.orderTotalCents);
  if (v04 > LIMITS.V04_TOTAL_PER_DAY_USD) {
    rules.push({ rule: "V-04", severity: "high", note: `Daily spend $${(v04 / 100).toFixed(2)} exceeds the $400.00 cap` });
  }

  // Structural anomalies (no counters needed)
  if (ctx.itemCount > 20) {
    rules.push({ rule: "V-05", severity: "medium", note: "Cart size > 20 units — bulk resale pattern" });
  }

  const severities = rules.map((r) => r.severity);
  const verdict: FraudDecision["verdict"] = severities.includes("block")
    ? "block"
    : severities.includes("high")
      ? "review"
      : "allow";
  return { verdict, rules };
}

/** Convenience in-memory store for unit tests + local runs. */
export function memoryCounters(): CounterStore {
  const mem = new Map<string, number>();
  return {
    async incr(key, windowKey, by = 1) {
      const k = `${key}|${windowKey}`;
      mem.set(k, (mem.get(k) ?? 0) + by);
      return mem.get(k)!;
    },
    async get(key, windowKey) {
      return mem.get(`${key}|${windowKey}`) ?? 0;
    },
  };
}
