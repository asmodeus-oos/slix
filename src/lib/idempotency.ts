/* ── Slix idempotency (Phase 1) — request de-dup for checkout and webhooks ──
   Contract (matches finance/audit.idempotency): same key + same request body →
   cached response; same key + DIFFERENT body → 409 conflict. TTL sweeper.    */

import { createHash } from "node:crypto";

export type IdempotencyConflict = { kind: "conflict" };
export type IdempotencyHit<T> = { kind: "hit"; response: T };
export type IdempotencyFree = { kind: "free" };
export type IdempotencyResult<T> = IdempotencyHit<T> | IdempotencyFree | IdempotencyConflict;

export interface IdempotencyStore {
  /** Returns cached response if exists; false when key is free. */
  lookup(key: string): Promise<unknown | false>;
  /** Claim-or-fail — atomic. Response should be a serialized envelope. */
  claim(key: string, requestHash: string, ttlMs: number): boolean;
  resolve(key: string, response: unknown): Promise<void>;
}

export async function withIdempotency<T>(
  key: string,
  body: unknown,
  store: IdempotencyStore,
  exec: () => Promise<T>,
  ttlMs = 24 * 60 * 60_000
): Promise<IdempotencyResult<T>> {
  const requestHash = createHash("sha256")
    .update(JSON.stringify(body ?? null))
    .digest("hex");

  const cached = await store.lookup(key);
  if (cached !== false) {
    const envelope = cached as { requestHash: string; response: T };
    // Same key, different payload → suspicious replay; reject per 409.
    if (envelope.requestHash !== requestHash) return { kind: "conflict" };
    return { kind: "hit", response: envelope.response };
  }
  if (!store.claim(key, requestHash, ttlMs)) return { kind: "conflict" };
  const response = await exec();
  await store.resolve(key, response);
  return { kind: "hit", response };
}

export function memoryIdempotency(): IdempotencyStore {
  const mem = new Map<string, { requestHash: string; response: unknown } | null>();
  return {
    async lookup(key) {
      return mem.get(key) ?? false;
    },
    claim(key, requestHash) {
      if (mem.has(key)) return false;
      mem.set(key, { requestHash, response: null });
      return true;
    },
    async resolve(key, response) {
      const existing = mem.get(key);
      if (existing) existing.response = response;
      else mem.set(key, { requestHash: "", response });
    },
  };
}
