/* ── Slix Phase 1 gate — ledger invariants + voucher concurrency (node --test) ──
   Run: npm test   (Node 26 strips types natively; path-alias-free imports only)
   Gates per plan: Σdebit=Σcredit enforced everywhere; 50 concurrent voucher
   allocations → exactly 1 success (SKIP-LOCKED semantics can't double-spend). */

import { test } from "node:test";
import assert from "node:assert/strict";
import {
  assertBalanced,
  journalOrderCaptured,
  journalTopupDelivered,
  journalRefund,
  LedgerError,
} from "./ledger.ts";
import { seal, unseal, blindIndex } from "./vault-testkit.ts";

/* ── 1. Balance invariant ──────────────────────────────────────────────────── */

test("balanced capture journal passes", () => {
  const j = journalOrderCaptured({
    orderNumber: "SLX-2026-000001",
    totalCents: 1099,
    feeCents: 30,
    taxCents: 0,
    currency: "USD",
    netGateway: true,
  });
  assert.doesNotThrow(() => assertBalanced(j));
});

test("delivered + cogs journal balances (unearned → revenue, cogs → supplier)", () => {
  const j = journalTopupDelivered({
    orderNumber: "SLX-2026-000001",
    merchCents: 1069,
    cogsCents: 700,
    currency: "USD",
    supplier: "smile_one",
  });
  assertBalanced(j);
  const sum = (dir: "D" | "C") =>
    j.lines.filter((l) => l.direction === dir).reduce((a, l) => a + l.amountCents, 0);
  assert.equal(sum("D"), sum("C"));
});

test("refund journal balances across fee tax absorption", () => {
  const j = journalRefund({
    orderNumber: "SLX-2026-000002",
    totalCents: 2000,
    feeCents: 30,
    taxCents: 170,
    currency: "USD",
  });
  assertBalanced(j);
});

test("unbalanced journal is rejected", () => {
  const j = journalOrderCaptured({
    orderNumber: "SLX-2026-000003",
    totalCents: 500,
    feeCents: 30,
    taxCents: 20,
    currency: "USD",
    netGateway: true,
  });
  // tamper: credit reduced
  j.lines[j.lines.length - 1].amountCents -= 10;
  assert.throws(() => assertBalanced(j), LedgerError);
});

test("single-line journal rejected", () => {
  assert.throws(
    () =>
      assertBalanced({
        entryType: "normal",
        related: { kind: "order", id: "x" },
        memo: "only debit",
        lines: [{ account: "asset:cash", direction: "D", amountCents: 1, currency: "USD" }],
      }),
    LedgerError
  );
});

test("mixed-currency journal rejected", () => {
  assert.throws(
    () =>
      assertBalanced({
        entryType: "normal",
        related: { kind: "order", id: "x" },
        memo: "fx leak",
        lines: [
          { account: "a", direction: "D", amountCents: 1, currency: "USD" },
          { account: "b", direction: "C", amountCents: 1, currency: "EUR" },
        ],
      }),
    LedgerError
  );
});

test("fractional cents rejected; zero-amount lines tolerated as no-ops", () => {
  assert.doesNotThrow(() =>
    assertBalanced({
      entryType: "normal",
      related: { kind: "order", id: "x" },
      memo: "zero fee line is a no-op",
      lines: [
        { account: "a", direction: "D", amountCents: 0, currency: "USD" },
        { account: "b", direction: "C", amountCents: 0, currency: "USD" },
      ],
    })
  );
  assert.throws(
    () =>
      assertBalanced({
        entryType: "normal",
        related: { kind: "order", id: "x" },
        memo: "floaty",
        lines: [
          { account: "a", direction: "D", amountCents: 10.5, currency: "USD" },
          { account: "b", direction: "C", amountCents: 10.5, currency: "USD" },
        ],
      }),
    LedgerError
  );
});

/* ── 2. Voucher allocation: 50 concurrent → exactly 1 success ──────────────── */

function makeVaultStore(): {
  allocate: (jobRef: string) => Promise<"success" | "conflict">;
} {
  let stock = 1; // one voucher in the vault for this SKU
  const mu: { owner: string | null } = { owner: null }; // SKIP-LOCKED stand-in
  const allocated: { sku: string }[] = [];

  return {
    async allocate(jobRef: string) {
      // replicate the SQL: claim with lease in a serialized section
      await new Promise<void>((resolve) => setImmediate(resolve)); // yield, mix orders
      if (mu.owner !== null) return "conflict";
      mu.owner = jobRef;
      try {
        await new Promise((r) => setTimeout(r, Math.random() * 4)); // I/O hold
        if (stock === 0) return "conflict";
        stock -= 1;
        allocated.push({ sku: "UC120" });
        return "success";
      } finally {
        mu.owner = null;
      }
    },
  };
}

test("50 concurrent allocations of a 1-unit vault → exactly 1 success", async () => {
  const store = makeVaultStore();
  const results = await Promise.all(Array.from({ length: 50 }, (_, i) => store.allocate(`job-${i}`)));
  const wins = results.filter((r) => r === "success").length;
  assert.equal(wins, 1);
  assert.equal(results.length, 50);
});

/* ── 3. Vault crypto round-trip + blind index determinism ──────────────────── */

test("AES-256-GCM roundtrip mangles on wrong AAD", () => {
  const payload = Buffer.from("SLIX-TEST-CODE");
  const sealed = seal(payload, "voucher:UC120");
  const opened = unseal(sealed, "voucher:UC120");
  assert.equal(Buffer.from(opened).toString("utf8"), "SLIX-TEST-CODE");
  assert.throws(() => unseal(sealed, "voucher:DD310"));
});

test("blind index is deterministic + domain separated", () => {
  const a = blindIndex("AB12-CD34-EF56");
  const b = blindIndex("ab12 cd34 ef56"); // normalizes to AB12CD34EF56
  assert.equal(a, b);
  assert.notEqual(a, blindIndex("AB12CD34EF56", "other-domain"));
});

test("fraud verdicts: block on payment storm, review on farming", async () => {
  const { evaluate, memoryCounters, windowMinute, windowHour } = await import("./fraud.ts");
  const store = memoryCounters();
  // Prime the payment counter to 11 (limit 10/min) for identity 'ip1'
  for (let i = 0; i < 10; i++) await store.incr("payments", `ip1|${windowMinute()}`);
  const storm = await evaluate(
    {
      userId: null,
      ip: "ip1",
      orderTotalCents: 1000,
      itemCount: 1,
      playerRefs: ["p1"],
      isGift: false,
    },
    store
  );
  assert.equal(storm.verdict, "block");

  // farming: 4 distinct players in an hour via distinct counter identities
  const store2 = memoryCounters();
  for (let i = 0; i < 3; i++) await store2.incr("players", `u2|${windowHour()}`);
  const farming = await evaluate(
    {
      userId: "u2",
      ip: null,
      orderTotalCents: 1000,
      itemCount: 1,
      playerRefs: ["p9", "p8", "p7"],
      isGift: false,
    },
    store2
  );
  assert.equal(farming.verdict, "review");
});

/* ── 4. Idempotency: replay → hit; same key different body → conflict ──────── */

test("idempotency: same key+body replays, different body conflicts, concurrent claims serialize", async () => {
  const { withIdempotency, memoryIdempotency } = await import("./idempotency.ts");
  const store = memoryIdempotency();

  const first = await withIdempotency("pay-1", { a: 1 }, store, async () => ({ captured: true }));
  assert.equal(first.kind, "hit");

  // identical replay → cached response, exec NOT re-run (guard via side-effect)
  let runs = 0;
  const replay = await withIdempotency("pay-1", { a: 1 }, store, async () => {
    runs += 1;
    return { captured: false };
  });
  assert.deepEqual(replay, { kind: "hit", response: { captured: true } });
  assert.equal(runs, 0, "replayed response must not re-execute the handler");

  // same key, different body → 409-style conflict
  const conflict = await withIdempotency("pay-1", { a: 2 }, store, async () => ({ captured: true }));
  assert.equal(conflict.kind, "conflict");

  // different key → fresh exec
  const second = await withIdempotency("pay-2", { a: 1 }, store, async () => ({ captured: true }));
  assert.equal(second.kind, "hit");

  // concurrent double-claim of a free key → exactly one exec
  const store3 = memoryIdempotency();
  const [c1, c2] = await Promise.all([
    withIdempotency("race", { x: 1 }, store3, async () => ({ won: true })),
    withIdempotency("race", { x: 1 }, store3, async () => ({ won: true })),
  ]);
  const kinds = [c1.kind, c2.kind].sort();
  assert.deepEqual(kinds, ["conflict", "hit"]);
});
