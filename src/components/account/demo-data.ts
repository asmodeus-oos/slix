/* ═══ Account demo data (Phase 0 seed — swaps to PostgreSQL in Phase 1) ═══
   Single source for all /account/** surfaces. Prices in USD cents.
   Server pages import the pure data; client leaves import the seeds.        */

/* ── Formatting helpers (UTC-stable, hydration-safe) ──────────────────── */

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

export function acFmtDate(iso: string): string {
  const d = new Date(iso);
  return `${d.getUTCDate()} ${MONTHS[d.getUTCMonth()]} ${d.getUTCFullYear()}`;
}

export function acFmtShortDate(iso: string): string {
  const d = new Date(iso);
  return `${d.getUTCDate()} ${MONTHS[d.getUTCMonth()]}`;
}

/* ── Orders ───────────────────────────────────────────────────────────── */

export type AcOrderStatus = "pending" | "paid" | "delivering" | "delivered" | "failed" | "refunded";

export interface AcOrderItem {
  gameSlug: string;
  gameName: string;
  label: string;
  amount: number;
  unit: string;
  qty: number;
  priceCents: number;
  /** Delivery target (demo data usually prints it on the order header, not per item). */
  nickname?: string;
  playerId?: string;
}

export interface AcOrder {
  number: string;
  placedAt: string;
  status: AcOrderStatus;
  playerId: string;
  nickname: string;
  method: string;
  items: AcOrderItem[];
  totalCents: number;
  note?: string;
}

const item = (
  gameSlug: string,
  gameName: string,
  label: string,
  amount: number,
  unit: string,
  qty: number,
  priceCents: number
): AcOrderItem => ({ gameSlug, gameName, label, amount, unit, qty, priceCents });

export const AC_ORDERS: AcOrder[] = [
  {
    number: "SLX-2026-004215",
    placedAt: "2026-10-24T21:06:00Z",
    status: "delivering",
    playerId: "821977406",
    nickname: "NovaPlays",
    method: "Wallet balance",
    items: [item("roblox", "Roblox", "800 Robux", 800, "Robux", 1, 999)],
    totalCents: 999,
    note: "Roblox delivery queue #1 — median 15s, current wait ~40s.",
  },
  {
    number: "SLX-2026-004201",
    placedAt: "2026-10-22T18:44:00Z",
    status: "paid",
    playerId: "5120349876",
    nickname: "Nova",
    method: "Visa ••4242",
    items: [item("pubg-mobile", "PUBG Mobile", "325 UC", 325, "UC", 1, 499)],
    totalCents: 499,
    note: "Payment confirmed. Contract locked in supplier escrow.",
  },
  {
    number: "SLX-2026-004182",
    placedAt: "2026-10-19T09:12:00Z",
    status: "delivered",
    playerId: "9482013765",
    nickname: "Firefly",
    method: "Apple Pay",
    items: [item("free-fire", "Free Fire", "310 Diamonds", 310, "Diamonds", 1, 289)],
    totalCents: 289,
  },
  {
    number: "SLX-2026-004077",
    placedAt: "2026-10-17T22:31:00Z",
    status: "refunded",
    playerId: "588341022",
    nickname: "Nova",
    method: "Wallet balance",
    items: [item("call-of-duty-mobile", "Call of Duty: Mobile", "880 CP", 880, "CP", 1, 999)],
    totalCents: 999,
    note: "Supplier was out of stock — full refund issued to your wallet in 4h 12m.",
  },
  {
    number: "SLX-2026-004061",
    placedAt: "2026-10-16T13:07:00Z",
    status: "delivered",
    playerId: "12345678 (2166)",
    nickname: "NovaML",
    method: "USDT (TRC-20)",
    items: [item("mobile-legends", "Mobile Legends: Bang Bang", "706 Diamonds", 706, "Diamonds", 1, 999)],
    totalCents: 999,
  },
  {
    number: "SLX-2026-004049",
    placedAt: "2026-10-14T20:58:00Z",
    status: "delivered",
    playerId: "nova@stellar.example",
    nickname: "Steam — Nova",
    method: "Wallet balance",
    items: [item("steam-wallet", "Steam Wallet", "$20 card", 20, "USD", 1, 2069)],
    totalCents: 2069,
  },
  {
    number: "SLX-2026-003884",
    placedAt: "2026-10-09T08:20:00Z",
    status: "failed",
    playerId: "702134568",
    nickname: "NovaPrime",
    method: "Mastercard ••7719",
    items: [item("genshin-impact", "Genshin Impact", "330 Genesis Crystals", 330, "Crystals", 1, 499)],
    totalCents: 499,
    note: "Card issuer declined the authorization. Nothing was charged.",
  },
  {
    number: "SLX-2026-003812",
    placedAt: "2026-10-07T19:40:00Z",
    status: "delivered",
    playerId: "@novaplays",
    nickname: "TikTok — Nova",
    method: "PayPal",
    items: [item("tiktok", "TikTok", "700 Coins", 700, "Coins", 1, 849)],
    totalCents: 849,
  },
  {
    number: "SLX-2026-003790",
    placedAt: "2026-10-04T11:05:00Z",
    status: "delivered",
    playerId: "Nova#NA1",
    nickname: "NovaValor",
    method: "Wallet balance",
    items: [item("valorant", "Valorant", "1,000 VP", 1000, "VP", 1, 999)],
    totalCents: 999,
  },
  {
    number: "SLX-2026-003788",
    placedAt: "2026-10-02T16:52:00Z",
    status: "pending",
    playerId: "@nova.squad",
    nickname: "Nitro squad",
    method: "—",
    items: [item("discord", "Discord", "Nitro — 1 month", 1, "month", 1, 999)],
    totalCents: 999,
    note: "Waiting on payment. Reserved stock holds for 30 minutes.",
  },
];

export function getAcOrder(orderNumber: string): AcOrder | undefined {
  return AC_ORDERS.find((o) => o.number.toLowerCase() === orderNumber.toLowerCase());
}

export function acRecentOrders(count: number): AcOrder[] {
  return [...AC_ORDERS]
    .sort((a, b) => b.placedAt.localeCompare(a.placedAt))
    .slice(0, count);
}

/* Order progress: how far down the delivery stepper this order is (0–5). */
export function acOrderProgress(o: AcOrder): number {
  switch (o.status) {
    case "pending": return 0;
    case "paid": return 2;
    case "delivering": return 3;
    case "delivered": return 5;
    case "failed": return 1;
    case "refunded": return 2;
  }
}

export interface AcTimelineStep {
  label: string;
  at: string | null;
  state: "done" | "active" | "idle";
}

/* Detail-page timeline — status → five-step stepper (refund path swaps in). */
export function acOrderTimeline(o: AcOrder): AcTimelineStep[] {
  const base: [string, string | null][] = [
    ["Order placed", o.placedAt],
    ["Payment confirmed", null],
    ["Contract locked (escrow)", null],
    ["Credits delivered", null],
    ["Receipt issued", null],
  ];
  const steps: Record<AcOrderStatus, number> = {
    pending: 1, paid: 2, delivering: 4, delivered: 5, failed: 1, refunded: 2,
  };
  const refunded: [string, string, string | null][] = [
    ["Order placed", "done", o.placedAt],
    ["Payment confirmed", "done", "2026-10-17T22:33:00Z"],
    ["Refund requested", "done", "2026-10-17T22:41:00Z"],
    ["Refund issued to wallet", "done", "2026-10-18T02:53:00Z"],
    ["Order closed", "done", "2026-10-18T02:53:00Z"],
  ];
  const failed: [string, string, string | null][] = [
    ["Order placed", "done", o.placedAt],
    ["Payment declined by issuer", "failed", "2026-10-09T08:20:10Z"],
    ["Retry available for 24h", "idle", null],
    ["", "idle", null],
    ["", "idle", null],
  ];
  if (o.status === "refunded") {
    return refunded
      .filter(([label]) => label !== "")
      .map(([label, state, at]) => ({ label, state: state as AcTimelineStep["state"], at }));
  }
  if (o.status === "failed") {
    return failed
      .filter(([label]) => label !== "")
      .map(([label, state, at]) => ({ label, state: state as AcTimelineStep["state"], at }));
  }
  return base.map(([label, at], i) => {
    if (i < steps[o.status]) return { label, at: i === 0 ? at : inferStepAt(o, i), state: "done" as const };
    if (i === steps[o.status]) return { label, at: null, state: "active" as const };
    return { label, at: null, state: "idle" as const };
  });
}

function inferStepAt(o: AcOrder, i: number): string {
  const t = new Date(o.placedAt);
  t.setMinutes(t.getMinutes() + [0, 1, 2, o.status === "delivered" ? 4 : 6, 9][i]);
  return t.toISOString();
}

/* ── Wallet ───────────────────────────────────────────────────────────── */

export interface AcWalletStats {
  availableCents: number;
  pendingCents: number;
  monthSpentCents: number;
  monthBudgetCents: number;
  lifetimeTopupsCents: number;
  lifetimeTopups: number;
}

export const AC_WALLET: AcWalletStats = {
  availableCents: 20677,
  pendingCents: 2500,
  monthSpentCents: 6203,
  monthBudgetCents: 15000,
  lifetimeTopupsCents: 226111,
  lifetimeTopups: 42,
};

export interface AcLedgerSeedRow {
  date: string;
  description: string;
  ref?: string;
  kind: "credit" | "debit";
  amountCents: number;
  state?: "settled" | "pending";
}

export interface AcLedgerRow {
  id: string;
  date: string;
  description: string;
  ref?: string;
  kind: "credit" | "debit";
  amountCents: number;
  balanceCents: number | null; // null while pending (not yet applied to available)
  state: "settled" | "pending";
}

const LEDGER_SEED: AcLedgerSeedRow[] = [
  { date: "2026-10-01T08:15:00Z", description: "Deposit — Visa ••4242", kind: "credit", amountCents: 10000 },
  { date: "2026-10-02T07:58:00Z", description: "Top-up — Steam Wallet · $20 card", ref: "SLX-2026-004049", kind: "debit", amountCents: 2069 },
  { date: "2026-10-04T11:05:00Z", description: "Top-up — Valorant · 1,000 VP", ref: "SLX-2026-003790", kind: "debit", amountCents: 999 },
  { date: "2026-10-06T09:01:00Z", description: "Cashback — Weekend streak bonus", kind: "credit", amountCents: 15 },
  { date: "2026-10-07T19:40:00Z", description: "Top-up — TikTok · 700 Coins", ref: "SLX-2026-003812", kind: "debit", amountCents: 849 },
  { date: "2026-10-10T12:30:00Z", description: "Deposit — USDT TRC-20 (incl. +3% bonus)", kind: "credit", amountCents: 5150 },
  { date: "2026-10-13T18:44:00Z", description: "Top-up — PUBG Mobile · 325 UC", ref: "SLX-2026-004201", kind: "debit", amountCents: 499 },
  { date: "2026-10-15T10:22:00Z", description: "Points redeemed — $5 store credit", kind: "credit", amountCents: 500 },
  { date: "2026-10-17T22:31:00Z", description: "Top-up — COD Mobile · 880 CP", ref: "SLX-2026-004077", kind: "debit", amountCents: 999 },
  { date: "2026-10-18T02:53:00Z", description: "Refund — COD Mobile · 880 CP", ref: "SLX-2026-004077", kind: "credit", amountCents: 999 },
  { date: "2026-10-19T09:12:00Z", description: "Top-up — Free Fire · 310 Diamonds", ref: "SLX-2026-004182", kind: "debit", amountCents: 289 },
  { date: "2026-10-24T21:06:00Z", description: "Top-up — Roblox · 800 Robux", ref: "SLX-2026-004215", kind: "debit", amountCents: 999 },
  { date: "2026-10-25T08:00:00Z", description: "Deposit — Bank transfer SEPA", kind: "credit", amountCents: 2500, state: "pending" },
];

const OPENING_BALANCE_CENTS = 11215;

export function acLedgerRows(): AcLedgerRow[] {
  let running = OPENING_BALANCE_CENTS;
  return LEDGER_SEED.map((r, i) => {
    const settled = r.state !== "pending";
    if (settled) {
      running += r.kind === "credit" ? r.amountCents : -r.amountCents;
    }
    return {
      id: `LT-26-${String(1040 + i)}`,
      date: r.date,
      description: r.description,
      ref: r.ref,
      kind: r.kind,
      amountCents: r.amountCents,
      balanceCents: settled ? running : null,
      state: r.state ?? "settled",
    };
  });
}

/* ── Player book ──────────────────────────────────────────────────────── */

export interface AcPlayerCard {
  id: string;
  gameSlug: string;
  gameId: string;
  server?: string;
  nickname: string;
  favorite: boolean;
}

export const AC_PLAYER_SEED: AcPlayerCard[] = [
  { id: "p1", gameSlug: "genshin-impact", gameId: "702134568", server: "EU (Server 1)", nickname: "NovaPrime", favorite: true },
  { id: "p2", gameSlug: "pubg-mobile", gameId: "5120349876", nickname: "Nova", favorite: true },
  { id: "p3", gameSlug: "roblox", gameId: "NovaPlays", nickname: "Roblox main", favorite: false },
  { id: "p4", gameSlug: "mobile-legends", gameId: "12345678 (2166)", nickname: "NovaML — squad 5", favorite: false },
  { id: "p5", gameSlug: "free-fire", gameId: "9482013765", server: "India", nickname: "Firefly", favorite: true },
];

/* ── Wishlist ─────────────────────────────────────────────────────────── */

export interface AcWishlistSeed {
  slug: string;
  sku: string;
  notify: boolean;
}

export const AC_WISHLIST_SEED: AcWishlistSeed[] = [
  { slug: "genshin-impact", sku: "GC1090", notify: true },
  { slug: "valorant", sku: "VP2050", notify: true },
  { slug: "steam-wallet", sku: "STEAM50", notify: false },
  { slug: "netflix", sku: "NFLX50", notify: true },
  { slug: "roblox", sku: "RBX4500", notify: false },
];

/* ── Security (PAGE-063 view model) ───────────────────────────────────── */

export interface AcSession {
  device: string;
  browser: string;
  ip: string;
  location: string;
  lastActive: string;
  current: boolean;
}

export const AC_SESSIONS: AcSession[] = [
  { device: "MacBook Pro", browser: "Chrome 141 · macOS", ip: "84.112.206.19", location: "Vienna, AT", lastActive: "Just now", current: true },
  { device: "iPhone 17", browser: "Safari · iOS", ip: "84.112.206.19", location: "Vienna, AT", lastActive: "2 hours ago", current: false },
  { device: "Gaming PC", browser: "Edge · Windows 11", ip: "84.112.6.55", location: "Graz, AT", lastActive: "Yesterday, 19:32", current: false },
  { device: "Known tablet", browser: "Firefox · Android", ip: "217.149.81.240", location: "Linz, AT", lastActive: "4 days ago", current: false },
];

export const AC_SECURITY_SCORE = 85;
export const AC_PASSES = [{ key: "regipasskey-1", name: "Touch ID — MacBook Pro", added: "2026-08-14" }];

/* ── Loyalty (PAGE-066) ───────────────────────────────────────────────── */

export const AC_POINTS = 6340;
export const AC_TIER = "Gold";
export const AC_NEXT_TIER = "Diamond";
export const AC_NEXT_TIER_AT = 15000;

export interface AcTier {
  name: string;
  minPoints: number;
  cashback: string;
  extras: string[];
}

export const AC_TIERS: AcTier[] = [
  { name: "Bronze", minPoints: 0, cashback: "1% wallet cashback", extras: ["Standard support", "10 pt / $1 spend"] },
  { name: "Silver", minPoints: 2500, cashback: "1.5% wallet cashback", extras: ["Monthly bonus codes", "12 pt / $1 spend"] },
  { name: "Gold", minPoints: 6000, cashback: "2% wallet cashback", extras: ["Priority support queue", "15 pt / $1 spend", "Birthday voucher"] },
  { name: "Diamond", minPoints: 15000, cashback: "3% wallet cashback", extras: ["Dedicated agent", "Early flash-deal access", "20 pt / $1 spend"] },
  { name: "Legend", minPoints: 40000, cashback: "4% wallet cashback", extras: ["Everything in Diamond", "Valet restock requests", "MERCH drops"] },
];

export interface AcVoucher {
  code: string;
  title: string;
  desc: string;
  costPoints: number;
  tone: "sand" | "sage" | "sky" | "blush" | "butter";
}

export const AC_VOUCHERS: AcVoucher[] = [
  { code: "POINTS-5", title: "$5 store credit", desc: "Credited to your Slix wallet instantly.", costPoints: 500, tone: "butter" },
  { code: "CB-BOOST5", title: "+5% cashback boost (7 days)", desc: "Stacks on top of your tier rate.", costPoints: 1200, tone: "sage" },
  { code: "NITRO-1M", title: "Discord Nitro — 1 month", desc: "Sent as a claimable gift link.", costPoints: 1500, tone: "sky" },
  { code: "COOL-ROLE", title: "Slix Legends Discord role", desc: "Cosmetic + members-only deal channel.", costPoints: 2500, tone: "blush" },
  { code: "TEE-BLK-L", title: "Slix tee — black, size L", desc: "Free shipping, ships worldwide.", costPoints: 6000, tone: "sand" },
];

/* ── Referrals (PAGE-067/068) ─────────────────────────────────────────── */

export const AC_REFERRAL_CODE = "SLIX-NOVA42";
export const AC_REFERRAL_LINK = "https://slix.gg/r/SLIX-NOVA42";
export const AC_REFERRAL_STATS = { clicks: 1284, signups: 86, orders: 61, earningsCents: 34288 };
export const AC_REFERRAL_LADDER = [38, 52, 61, 74, 96, 118, 142]; // clicks, last 7 weeks
export const AC_REFERRAL_LADDER_LABELS = ["W37", "W38", "W39", "W40", "W41", "W42", "W43"];
export const AC_PAYOUT_MIN = 5000;
export const AC_COUPONS = [
  { code: "NOVA5", note: "5% off first order — your audience", active: true },
  { code: "NOVAX2", note: "Double points weekend — social", active: false },
];

/* ── Cashback (PAGE-069) ──────────────────────────────────────────────── */

export interface AcCashbackRow {
  campaign: string;
  at: string;
  amountCents: number;
  state: "credited" | "pending" | "expired-window";
}

export const AC_CASHBACK_ROWS: AcCashbackRow[] = [
  { campaign: "Season kickoff — 2% on PUBG", at: "2026-10-20T10:00:00Z", amountCents: 1240 - 305, state: "credited" },
  { campaign: "Weekend streak bonus W42", at: "2026-10-06T09:01:00Z", amountCents: 15, state: "credited" },
  { campaign: "Autumn gift-card fest", at: "2026-10-23T12:00:00Z", amountCents: 305, state: "pending" },
  { campaign: "Summer siege — 3% on COD", at: "2026-08-15T10:00:00Z", amountCents: 4120, state: "expired-window" },
];

export const AC_CASHBACK = {
  balanceCents: 1240,
  pendingCents: 305,
  lifetimeCents: 8920,
  redeemMinCents: 500,
};

/* ── Gifts (PAGE-072) ─────────────────────────────────────────────────── */

export interface AcGiftSent {
  code: string;
  gameName: string;
  label: string;
  recipient: string;
  at: string;
  note?: string;
  state: "claimed" | "delivered" | "unclaimed";
}

export const AC_GIFTS_SENT: AcGiftSent[] = [
  { code: "SG-9F2K4W", gameName: "Free Fire", label: "310 Diamonds", recipient: "@firefly", at: "2026-10-21T15:20:00Z", state: "claimed", note: "Happy birthday!" },
  { code: "SG-3TQ8LZ", gameName: "Steam Wallet", label: "$10 card", recipient: "mira.k@example.com", at: "2026-10-18T11:05:00Z", state: "delivered" },
  { code: "SG-7HDB2P", gameName: "Roblox", label: "400 Robux", recipient: "kidbro", at: "2026-10-11T17:42:00Z", state: "unclaimed" },
];

export interface AcGiftReceived {
  from: string;
  gameName: string;
  label: string;
  at: string;
  note: string;
}

export const AC_GIFTS_RECEIVED: AcGiftReceived[] = [
  { from: "@firefly", gameName: "PUBG Mobile", label: "120 UC", at: "2026-10-19T20:12:00Z", note: "GG on the chicken dinner 🎉" },
  { from: "Mira", gameName: "Netflix", label: "$25 eGift", at: "2026-10-05T09:30:00Z", note: "Movie night is on me." },
];
