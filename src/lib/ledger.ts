/* ── Slix double-entry ledger (Phase 1) ──────────────────────────────────────
   Pure layer: builds + validates journal entries with the Σdebit=Σcredit
   invariant; persistence is async via the tiny LedgerStore interface so tests
   can run in-memory and the app can back it with PostgreSQL (finance schema).

   Money is ALWAYS integer cents. Services think in (account, kind) triples.  */

export type Direction = "D" | "C";
export type EntryType = "normal" | "adjustment" | "claim" | "void";

export interface LedgerLineSpec {
  account: string; // e.g. "revenue:topups", "liability:orders:unearned", "asset:smileone", "expense:cogs"
  direction: Direction;
  amountCents: number;
  currency: string; // ISO 4217
}

export interface JournalSpec {
  entryType: EntryType;
  related: { kind: string; id: string }; // e.g. { kind: "order", id: "SLX-2026-000123" }
  memo: string;
  lines: LedgerLineSpec[];
  postedBy?: string;
}

export class LedgerError extends Error {
  journal?: JournalSpec;

  constructor(message: string, journal?: JournalSpec) {
    super(message);
    this.name = "LedgerError";
    this.journal = journal;
  }
}

/** Accounts chart — mirrored by finance.accounts seed. */
export const CHART = {
  revenueTopups: "revenue:topups",
  revenueGiftCards: "revenue:gift-cards",
  revenueFees: "revenue:fees",
  unearnedRevenue: "liability:orders:unearned",
  customerWallet: "liability:wallet",
  cashGateway: "asset:cash:gateway",
  gatewayReceivable: "asset:gateway-receivable",
  supplierPayable: "liability:suppliers",
  cogsVouchers: "expense:cogs:vouchers",
  cogsFees: "expense:cogs:fees",
  taxPayable: "liability:tax",
  refunds: "expense:refunds",
  fxGain: "revenue:fx-gain",
  fxLoss: "expense:fx-loss",
} as const;

/** Sum-check across lines. Mixed currency inside one journal is disallowed
 *  (cross-currency postings go through explicit FX gain/loss lines instead). */
export function assertBalanced(entry: JournalSpec): void {
  if (entry.lines.length < 2) {
    throw new LedgerError("Journal needs at least a debit and a credit", entry);
  }
  const currencies = new Set(entry.lines.map((l) => l.currency));
  if (currencies.size > 1) {
    throw new LedgerError("Mixed-currency journal not allowed post one per currency", entry);
  }
  const debit = entry.lines
    .filter((l) => l.direction === "D")
    .reduce((a, l) => a + l.amountCents, 0);
  const credit = entry.lines
    .filter((l) => l.direction === "C")
    .reduce((a, l) => a + l.amountCents, 0);
  if (debit !== credit) {
    throw new LedgerError(`Unbalanced journal: debit ${debit} ≠ credit ${credit}`, entry);
  }
  for (const l of entry.lines) {
    if (!Number.isSafeInteger(l.amountCents) || l.amountCents < 0) {
      throw new LedgerError("Ledger amounts must be non-negative integer cents", entry);
    }
  }
}

export interface PostedJournal {
  journalId: string;
  postedAt: Date;
  lines: readonly LedgerLineSpec[];
}

export interface LedgerStore {
  /** Persist atomically; store MUST throw on DB constraint violation. */
  post(journal: JournalSpec): Promise<PostedJournal>;
}

/** Convenience builders for the plan's canonical events.
 *  All two-or-four-sided so the invariant is structural, not accidental.     */

export function journalOrderCaptured(params: {
  orderNumber: string;
  totalCents: number;
  feeCents: number;
  taxCents: number;
  currency: string;
  netGateway: true | false;
}): JournalSpec {
  const { orderNumber, totalCents, feeCents, taxCents, currency } = params;
  const merch = totalCents - feeCents - taxCents;
  const lines: LedgerLineSpec[] = [
    { account: CHART.cashGateway, direction: "D", amountCents: totalCents, currency },
    { account: CHART.unearnedRevenue, direction: "C", amountCents: merch, currency },
  ];
  if (feeCents > 0) {
    lines.push({ account: CHART.revenueFees, direction: "C", amountCents: feeCents, currency });
  }
  if (taxCents > 0) {
    lines.push({ account: CHART.taxPayable, direction: "C", amountCents: taxCents, currency });
  }
  return {
    entryType: "normal",
    related: { kind: "order", id: orderNumber },
    memo: `Card/wallet capture for ${orderNumber}`,
    lines,
  };
}

/** When fulfillment lands: unearned → revenue (+ COGS for the voucher cost). */
export function journalTopupDelivered(params: {
  orderNumber: string;
  merchCents: number;
  cogsCents: number;
  currency: string;
  supplier: string;
}): JournalSpec {
  const { orderNumber, merchCents, cogsCents, currency, supplier } = params;
  const lines: LedgerLineSpec[] = [
    {
      account: CHART.unearnedRevenue,
      direction: "D",
      amountCents: merchCents,
      currency,
    },
    { account: CHART.revenueTopups, direction: "C", amountCents: merchCents, currency },
  ];
  if (cogsCents > 0) {
    lines.push({ account: CHART.cogsVouchers, direction: "D", amountCents: cogsCents, currency });
    lines.push({
      account: CHART.supplierPayable,
      direction: "C",
      amountCents: cogsCents,
      currency,
    });
  }
  return {
    entryType: "normal",
    related: { kind: "order", id: orderNumber },
    memo: `Delivery confirmed via ${supplier}`,
    lines,
  };
}

export function journalRefund(params: {
  orderNumber: string;
  totalCents: number;
  feeCents: number;
  taxCents: number;
  currency: string;
}): JournalSpec {
  const { orderNumber, totalCents, feeCents, taxCents, currency } = params;
  const merch = totalCents - feeCents - taxCents;
  const lines: LedgerLineSpec[] = [{ account: CHART.unearnedRevenue, direction: "D", amountCents: merch, currency }];
  if (feeCents > 0) {
    lines.push({ account: CHART.refunds, direction: "D", amountCents: feeCents, currency });
  }
  if (taxCents > 0) {
    lines.push({ account: CHART.taxPayable, direction: "D", amountCents: taxCents, currency });
  }
  lines.push({ account: CHART.cashGateway, direction: "C", amountCents: totalCents, currency });
  return {
    entryType: "claim",
    related: { kind: "order", id: orderNumber },
    memo: `Refund posting for ${orderNumber}`,
    lines,
  };
}

/** Runtime wrapper used by fulfill/checkout flows. */
export function makeLedger(store: LedgerStore) {
  return {
    async postUnchecked(entry: JournalSpec) {
      assertBalanced(entry);
      return store.post(entry);
    },
  };
}
