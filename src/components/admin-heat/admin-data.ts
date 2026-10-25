/* Slix Ops — shared demo data for Finance (PAGE-122..134) and Risk & Compliance
   (PAGE-135..143). All locals prefixed "Ah". Static seed mirroring
   src/lib/ledger.ts (CHART, journal builders) and src/lib/fraud.ts (V-YY rules,
   severities). Swap these exports for DB queries when the finance schema lands.
   Money is ALWAYS integer minor units (cents), like the real ledger.           */

/* ── Formatters (used by every page; keep single source) ──────────────────── */

const usd = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });

export function ahUsd(cents: number): string {
  return usd.format(cents / 100);
}

export function ahNum(n: number): string {
  return new Intl.NumberFormat("en-US").format(n);
}

export function ahPct(x: number, digits = 1): string {
  return `${x.toFixed(digits)}%`;
}

export function ahDx(x: number): { sign: "+" | "-" | "±"; text: string } {
  if (x > 0) return { sign: "+", text: `+${ahPct(x)}` };
  if (x < 0) return { sign: "-", text: `−${ahPct(Math.abs(x))}` };
  return { sign: "±", text: "0.0%" };
}

/* ── Ledger (mirrors src/lib/ledger.ts types) ─────────────────────────────── */

import type { EntryType } from "@/lib/ledger";

export type AhSeverity = "low" | "medium" | "high" | "block";

export interface AhJournalRow {
  id: string; // JE-2026-00431
  postedAt: string; // ISO
  type: EntryType; // normal | adjustment | claim | void
  related: string; // "order: SLX-2026-000123"
  memo: string;
  currency: string;
  debit: string; // top debit account
  debits: { account: string; cents: number }[];
  credits: { account: string; cents: number }[];
  balanced: boolean;
}

export const AhLedger: AhJournalRow[] = [
  {
    id: "JE-2026-00458",
    postedAt: "2026-10-24T21:14Z",
    type: "normal",
    related: "order: SLX-2026-0084431",
    memo: "Card/wallet capture — Visa •••4218",
    currency: "USD",
    debit: "asset:cash:gateway",
    debits: [{ account: "asset:cash:gateway", cents: 12_999 }],
    credits: [
      { account: "liability:orders:unearned", cents: 11_809 },
      { account: "revenue:fees", cents: 740 },
      { account: "liability:tax", cents: 450 },
    ],
    balanced: true,
  },
  {
    id: "JE-2026-00457",
    postedAt: "2026-10-24T20:58Z",
    type: "normal",
    related: "order: SLX-2026-0084432",
    memo: "Checkout capture batch #4432",
    currency: "USD",
    debit: "asset:cash:gateway",
    debits: [
      { account: "asset:cash:gateway", cents: 5_999 },
      { account: "liability:tax", cents: 0 },
    ],
    credits: [
      { account: "liability:orders:unearned", cents: 5_459 },
      { account: "revenue:fees", cents: 290 },
      { account: "liability:tax", cents: 250 },
    ],
    balanced: true,
  },
  {
    id: "JE-2026-00456",
    postedAt: "2026-10-24T20:31Z",
    type: "normal",
    related: "order: SLX-2026-0084432",
    memo: "Delivery confirmed via Smile.one — PUBG 660 UC",
    currency: "USD",
    debit: "liability:orders:unearned",
    debits: [
      { account: "liability:orders:unearned", cents: 5_459 },
      { account: "expense:cogs:vouchers", cents: 4_180 },
    ],
    credits: [
      { account: "revenue:topups", cents: 5_459 },
      { account: "liability:suppliers", cents: 4_180 },
    ],
    balanced: true,
  },
  {
    id: "JE-2026-00455",
    postedAt: "2026-10-24T19:02Z",
    type: "claim",
    related: "order: SLX-2026-0084390",
    memo: "Refund posting — CB claim DSP-2210",
    currency: "USD",
    debit: "liability:orders:unearned",
    debits: [
      { account: "liability:orders:unearned", cents: 3_299 },
      { account: "expense:refunds", cents: 190 },
      { account: "liability:tax", cents: 210 },
    ],
    credits: [{ account: "asset:cash:gateway", cents: 3_699 }],
    balanced: true,
  },
  {
    id: "JE-2026-00454",
    postedAt: "2026-10-24T16:40Z",
    type: "adjustment",
    related: "recon: Chase batch 88172",
    memo: "Bank reconciliation correction — phantom 12c",
    currency: "USD",
    debit: "expense:cogs:fees",
    debits: [{ account: "expense:cogs:fees", cents: 12 }],
    credits: [{ account: "revenue:fx-gain", cents: 12 }],
    balanced: true,
  },
  {
    id: "JE-2026-00453",
    postedAt: "2026-10-24T15:12Z",
    type: "normal",
    related: "order: SLX-2026-0084418",
    memo: "Delivery — Genshin 300 crystals (SGD)",
    currency: "SGD",
    debit: "liability:orders:unearned",
    debits: [
      { account: "liability:orders:unearned", cents: 4_299 },
      { account: "expense:cogs:vouchers", cents: 3_512 },
    ],
    credits: [
      { account: "revenue:topups", cents: 4_299 },
      { account: "liability:suppliers", cents: 3_512 },
    ],
    balanced: true,
  },
  {
    id: "JE-2026-00452",
    postedAt: "2026-10-24T12:47Z",
    type: "void",
    related: "order: SLX-2026-0084401",
    memo: "Void duplicate capture — card turn storm dropped payment 2",
    currency: "USD",
    debit: "asset:cash:gateway",
    debits: [{ account: "asset:cash:gateway", cents: 2_999 }],
    credits: [{ account: "asset:gateway-receivable", cents: 2_999 }],
    balanced: false,
  },
  {
    id: "JE-2026-00451",
    postedAt: "2026-10-24T09:20Z",
    type: "normal",
    related: "order: SLX-2026-0084395",
    memo: "Slix Wallet top-up funding",
    currency: "USD",
    debit: "asset:cash:gateway",
    debits: [{ account: "asset:cash:gateway", cents: 25_000 }],
    credits: [{ account: "liability:wallet", cents: 25_000 }],
    balanced: true,
  },
  {
    id: "JE-2026-00450",
    postedAt: "2026-10-23T22:05Z",
    type: "normal",
    related: "fx: EUR settlement 2026-10-23",
    memo: "EUR settlement DSTU — FX gain booked",
    currency: "EUR",
    debit: "asset:cash:gateway",
    debits: [{ account: "asset:cash:gateway", cents: 41_733 }],
    credits: [
      { account: "liability:orders:unearned", cents: 41_090 },
      { account: "revenue:fx-gain", cents: 643 },
    ],
    balanced: true,
  },
  {
    id: "JE-2026-00449",
    postedAt: "2026-10-23T18:31Z",
    type: "normal",
    related: "order: SLX-2026-0084386",
    memo: "Delivery — Free Fire diamonds (BRL)",
    currency: "BRL",
    debit: "liability:orders:unearned",
    debits: [
      { account: "liability:orders:unearned", cents: 8_990 },
      { account: "expense:fx-loss", cents: 121 },
    ],
    credits: [
      { account: "revenue:topups", cents: 8_990 },
      { account: "liability:suppliers", cents: 121 },
    ],
    balanced: true,
  },
];

export const AhLedgerRules = [
  "Every journal must balance Σdebit = Σcredit atomically — the store rejects unbalanced postings at the constraint level.",
  "One currency per journal; cross-currency effects must post explicit FX gain/loss lines.",
  "Amounts are positive integer cents. Zero-cent lines are illegal.",
  "entryType ∈ enum: normal | adjustment | claim | void — no free-form types.",
  "The journal table is append-only; corrections post reversing entries, never UPDATE.",
];

/* ── Finance overview / P&L (PAGE-122) ────────────────────────────────────── */

export interface AhSeriesPoint {
  day: string; // 10-11
  revenueCents: number;
  cogsCents: number;
  overheadCents: number;
}

export const AhPlSeries: AhSeriesPoint[] = [
  { day: "10-11", revenueCents: 21_400, cogsCents: 15_300, overheadCents: 1_550 },
  { day: "10-12", revenueCents: 25_800, cogsCents: 18_400, overheadCents: 1_640 },
  { day: "10-13", revenueCents: 19_900, cogsCents: 14_100, overheadCents: 1_520 },
  { day: "10-14", revenueCents: 28_500, cogsCents: 20_250, overheadCents: 1_720 },
  { day: "10-15", revenueCents: 31_200, cogsCents: 22_100, overheadCents: 1_780 },
  { day: "10-16", revenueCents: 24_700, cogsCents: 17_600, overheadCents: 1_600 },
  { day: "10-17", revenueCents: 33_600, cogsCents: 23_900, overheadCents: 1_890 },
  { day: "10-18", revenueCents: 37_900, cogsCents: 26_800, overheadCents: 1_980 },
  { day: "10-19", revenueCents: 29_300, cogsCents: 20_900, overheadCents: 1_710 },
  { day: "10-20", revenueCents: 26_100, cogsCents: 18_700, overheadCents: 1_640 },
  { day: "10-21", revenueCents: 30_400, cogsCents: 21_500, overheadCents: 1_740 },
  { day: "10-22", revenueCents: 39_200, cogsCents: 27_600, overheadCents: 2_050 },
  { day: "10-23", revenueCents: 42_800, cogsCents: 30_200, overheadCents: 2_140 },
  { day: "10-24", revenueCents: 36_500, cogsCents: 25_800, overheadCents: 1_960 },
];

export const AhPnlKpis = {
  gmvTodayCents: 486_120,
  gmvDeltaPct: 7.4,
  netProfitMonthlyCents: 2_084_000,
  netProfitDeltaPct: 3.2,
  aovCents: 2_874,
  aovDeltaPct: -1.1,
  merchantFeeLossRate: 2.31, // % of GMV lost to gateway fees
  merchantFeeDeltaPct: 0.08,
  refundRate: 1.42, // % of orders
  refundDeltaPct: -0.31,
};

export const AhGameLeaderboard = [
  { game: "PUBG Mobile", units: 5_812, gmvCents: 412_600, marginPct: 31.8, dir: "up" as const },
  { game: "Genshin Impact", units: 2_204, gmvCents: 287_900, marginPct: 38.9, dir: "up" as const },
  { game: "Free Fire", units: 4_190, gmvCents: 168_300, marginPct: 26.4, dir: "down" as const },
  { game: "Roblox Robux", units: 6_540, gmvCents: 141_750, marginPct: 22.1, dir: "up" as const },
  { game: "Mobile Legends", units: 1_930, gmvCents: 84_200, marginPct: 29.7, dir: "down" as const },
  { game: "Steam Wallet", units: 980, gmvCents: 71_500, marginPct: 18.3, dir: "flat" as const },
];

/* ── Gateways (PAGE-125) ──────────────────────────────────────────────────── */

export interface AhGateway {
  name: string;
  rails: string; // card / wallet / crypto
  mdrBps: number; // merchant discount rate
  fixedCents: number;
  status: "live" | "degraded" | "paused";
  reconDate: string; // next settlement recon
  volume30dCents: number;
  authRate: number; // %
  effectiveBps: number; // realized incl. fixed fees + FX
  fxNote: string;
}

export const AhGateways: AhGateway[] = [
  {
    name: "Visa / Mastercard (Stripe)",
    rails: "card",
    mdrBps: 290,
    fixedCents: 30,
    status: "live",
    reconDate: "2026-10-27",
    volume30dCents: 9_284_000,
    authRate: 94.2,
    effectiveBps: 312,
    fxNote: "USD native — no spread",
  },
  {
    name: "Apple Pay",
    rails: "wallet",
    mdrBps: 290,
    fixedCents: 0,
    status: "live",
    reconDate: "2026-10-26",
    volume30dCents: 1_720_000,
    authRate: 98.1,
    effectiveBps: 296,
    fxNote: "Settles in USD against Stripe",
  },
  {
    name: "PayPal",
    rails: "wallet",
    mdrBps: 349,
    fixedCents: 49,
    status: "live",
    reconDate: "2026-10-25",
    volume30dCents: 986_000,
    authRate: 91.7,
    effectiveBps: 398,
    fxNote: "3.0% cross-border surcharge in BR/ID",
  },
  {
    name: "Crypto — USDT TRC20",
    rails: "crypto",
    mdrBps: 100,
    fixedCents: 0,
    status: "live",
    reconDate: "2026-10-26",
    volume30dCents: 2_451_000,
    authRate: 0,
    effectiveBps: 130,
    fxNote: "1b TRX burn / recon manually",
  },
  {
    name: "Slix Wallet",
    rails: "wallet",
    mdrBps: 0,
    fixedCents: 0,
    status: "live",
    reconDate: "—",
    volume30dCents: 1_385_000,
    authRate: 100,
    effectiveBps: 0,
    fxNote: "Funded by card/crypto upstream",
  },
  {
    name: "Local SEA e-wallets",
    rails: "wallet",
    mdrBps: 420,
    fixedCents: 0,
    status: "degraded",
    reconDate: "2026-11-02",
    volume30dCents: 612_000,
    authRate: 84.6,
    effectiveBps: 469,
    fxNote: "IDR/VND settlement via partner PSP",
  },
];

/* ── COGS ledger (PAGE-126) ───────────────────────────────────────────────── */

export interface AhCogsRow {
  sku: string;
  game: string;
  supplier: string;
  unitCostCents: number;
  retailCents: number;
  units30d: number;
  cost30dCents: number;
}

export const AhCogsRows: AhCogsRow[] = [
  { sku: "PUBG 660 UC", game: "PUBG Mobile", supplier: "Smile.one", unitCostCents: 631, retailCents: 999, units30d: 4_412, cost30dCents: 2_783_972 },
  { sku: "PUBG 8100 UC", game: "PUBG Mobile", supplier: "Midasbuy RK", unitCostCents: 8_065, retailCents: 9_999, units30d: 876, cost30dCents: 7_064_940 },
  { sku: "Genshin 300 Genesis", game: "Genshin Impact", supplier: "HoYo direct", unitCostCents: 392, retailCents: 499, units30d: 5_310, cost30dCents: 2_081_520 },
  { sku: "Genshin 6480 Genesis", game: "Genshin Impact", supplier: "HoYo direct", unitCostCents: 8_101, retailCents: 9_999, units30d: 640, cost30dCents: 5_184_640 },
  { sku: "FF 1080 Diamonds", game: "Free Fire", supplier: "Codashop Br", unitCostCents: 891, retailCents: 1_199, units30d: 3_890, cost30dCents: 3_466_990 },
  { sku: "Roblox 1700 Robux", game: "Roblox", supplier: "Vault card pool", unitCostCents: 1_863, retailCents: 2_299, units30d: 2_260, cost30dCents: 4_210_380 },
  { sku: "MLBB 573 Diamonds", game: "Mobile Legends", supplier: "Smile.one", unitCostCents: 592, retailCents: 999, units30d: 1_930, cost30dCents: 1_142_560 },
];

export const AhCogsAdjusts = [
  { date: "2026-10-21", supplier: "Smile.one", note: "Contract repriced −4.2% on PUBG SKUs", cents: -184_000 },
  { date: "2026-10-17", supplier: "Vault card pool", note: "Batch write-off — 3 expired Roblox cards", cents: 5_589 },
  { date: "2026-10-12", supplier: "HoYo direct", note: "Monthly volume rebate credited", cents: -87_400 },
];

/* ── FX matrix (PAGE-127) ─────────────────────────────────────────────────── */

export interface AhFxRate {
  code: string;
  name: string;
  mid: number; // units per USD
  buy: number;
  sell: number;
  bufferPct: number; // volatility safety buffer
  volatile: boolean;
  syncedAt: string;
  history: number[]; // 14 syncs, units-per-USD
}

export const AhFxRates: AhFxRate[] = [
  { code: "EUR", name: "Euro", mid: 0.918, buy: 0.902, sell: 0.936, bufferPct: 2, volatile: false, syncedAt: "2026-10-24 22:00Z", history: [0.931, 0.929, 0.927, 0.926, 0.924, 0.923, 0.921, 0.922, 0.920, 0.919, 0.918, 0.918, 0.917, 0.918] },
  { code: "BRL", name: "Brazilian real", mid: 5.41, buy: 5.24, sell: 5.58, bufferPct: 4, volatile: true, syncedAt: "2026-10-24 22:00Z", history: [5.62, 5.58, 5.55, 5.51, 5.49, 5.47, 5.45, 5.44, 5.42, 5.45, 5.43, 5.42, 5.44, 5.41] },
  { code: "INR", name: "Indian rupee", mid: 83.9, buy: 81.4, sell: 86.4, bufferPct: 3, volatile: false, syncedAt: "2026-10-24 22:00Z", history: [83.2, 83.3, 83.4, 83.2, 83.6, 83.7, 83.5, 83.8, 83.9, 83.9, 83.8, 84.0, 83.9, 83.9] },
  { code: "IDR", name: "Indonesian rupiah", mid: 15_820, buy: 15_380, sell: 16_260, bufferPct: 5, volatile: true, syncedAt: "2026-10-24 22:00Z", history: [15_980, 15_940, 15_910, 15_905, 15_890, 15_875, 15_860, 15_850, 15_840, 15_845, 15_835, 15_830, 15_825, 15_820] },
  { code: "SGD", name: "Singapore dollar", mid: 1.343, buy: 1.301, sell: 1.383, bufferPct: 2, volatile: false, syncedAt: "2026-10-24 22:00Z", history: [1.352, 1.351, 1.350, 1.348, 1.347, 1.346, 1.346, 1.345, 1.344, 1.344, 1.343, 1.344, 1.343, 1.343] },
  { code: "AED", name: "UAE dirham", mid: 3.673, buy: 3.562, sell: 3.784, bufferPct: 2, volatile: false, syncedAt: "2026-10-24 22:00Z", history: [3.673, 3.673, 3.673, 3.673, 3.673, 3.673, 3.673, 3.673, 3.674, 3.673, 3.673, 3.674, 3.673, 3.673] },
  { code: "TRY", name: "Turkish lira", mid: 29.85, buy: 28.16, sell: 31.54, bufferPct: 6, volatile: true, syncedAt: "2026-10-24 22:00Z", history: [30.9, 30.7, 30.5, 30.4, 30.3, 30.2, 30.05, 29.98, 29.9, 29.92, 29.88, 29.86, 29.85, 29.85] },
];

export const AhFxSync = {
  source: "OpenExchangeRates + ECB daily fix (08:00 CET)",
  interval: "every 30 min, ±15s drift lock",
  failsafe: "stale rate > 2h ⇒ freeze buy/sell, alerts on-call",
  buffer: "volatile pairs get +2…+6% safety margin on customer sell",
};

export const AhFxExposure = [
  { code: "EUR", positionCents: -618_400, gainPct: 0.4 },
  { code: "BRL", positionCents: -204_900, gainPct: -0.9 },
  { code: "SGD", positionCents: -98_200, gainPct: 0.1 },
  { code: "IDR", positionCents: -41_300, gainPct: -1.6 },
];

/* ── Wallet liabilities (PAGE-128) ────────────────────────────────────────── */

export const AhWalletAggregate = {
  balanceCents: 3_918_420, // total customer wallet float
  customersCount: 12_804,
  reserveBackingCents: 3_918_420,
  backingPct: 100,
  dormant30dCents: 671_300,
  avgBalanceCents: 306,
};

export const AhWalletFlows = [
  { day: "10-11", inCents: 18_400, outCents: 15_100 },
  { day: "10-12", inCents: 22_900, outCents: 17_800 },
  { day: "10-13", inCents: 14_300, outCents: 12_900 },
  { day: "10-14", inCents: 27_200, outCents: 18_300 },
  { day: "10-15", inCents: 31_800, outCents: 24_600 },
  { day: "10-16", inCents: 19_100, outCents: 16_400 },
  { day: "10-17", inCents: 36_500, outCents: 27_900 },
  { day: "10-18", inCents: 41_200, outCents: 30_100 },
  { day: "10-19", inCents: 24_600, outCents: 21_700 },
  { day: "10-20", inCents: 21_900, outCents: 18_800 },
  { day: "10-21", inCents: 28_400, outCents: 22_300 },
  { day: "10-22", inCents: 43_100, outCents: 33_400 },
  { day: "10-23", inCents: 38_700, outCents: 31_900 },
  { day: "10-24", inCents: 29_800, outCents: 25_100 },
];

export const AhWalletBuckets = [
  { bucket: "Under $5", customers: 6_412, cents: 1_283_100 },
  { bucket: "$5 – $25", customers: 3_988, cents: 896_400 },
  { bucket: "$25 – $100", customers: 1_903, cents: 984_800 },
  { bucket: "$100 – $500", customers: 486, cents: 612_390 },
  { bucket: "Over $500", customers: 15, cents: 141_730 },
];

/* ── Tax (PAGE-129) ───────────────────────────────────────────────────────── */

export interface AhTaxRegion {
  region: string;
  scheme: string; // EU VAT OSS | UK VAT | US Sales Tax | GST | MVAT
  ratePct: number;
  taxableSalesCents: number;
  taxCollectedCents: number;
  filings: "current" | "due-soon" | "overdue";
  nextDue: string;
}

export const AhTaxRegions: AhTaxRegion[] = [
  { region: "Germany", scheme: "EU VAT OSS", ratePct: 19, taxableSalesCents: 1_920_400, taxCollectedCents: 364_876, filings: "current", nextDue: "2026-11-07" },
  { region: "France", scheme: "EU VAT OSS", ratePct: 20, taxableSalesCents: 1_386_200, taxCollectedCents: 277_240, filings: "current", nextDue: "2026-11-07" },
  { region: "Ireland", scheme: "EU VAT OSS", ratePct: 23, taxableSalesCents: 298_100, taxCollectedCents: 68_563, filings: "due-soon", nextDue: "2026-11-07" },
  { region: "United Kingdom", scheme: "UK VAT", ratePct: 20, taxableSalesCents: 1_104_800, taxCollectedCents: 220_960, filings: "current", nextDue: "2026-11-05" },
  { region: "Texas, US", scheme: "US Sales Tax", ratePct: 8.25, taxableSalesCents: 684_900, taxCollectedCents: 56_504, filings: "current", nextDue: "2026-11-20" },
  { region: "California, US", scheme: "US Sales Tax", ratePct: 7.5, taxableSalesCents: 919_300, taxCollectedCents: 68_948, filings: "overdue", nextDue: "2026-10-31" },
  { region: "Singapore", scheme: "GST", ratePct: 9, taxableSalesCents: 512_600, taxCollectedCents: 46_134, filings: "current", nextDue: "2026-11-25" },
];

/* ── Disputes (PAGE-130) ──────────────────────────────────────────────────── */

export type AhDisputeStage = "new" | "evidence-review" | "arbitration" | "won" | "lost";

export interface AhDispute {
  id: string;
  order: string;
  gateway: string;
  amountCents: number;
  reason: string; // unauthorized | product-not-received | duplicate
  opened: string;
  evidenceDue: string;
  stage: AhDisputeStage;
  evidence: { name: string; ready: boolean }[];
}

export const AhEvidenceTemplate = [
  "Server access IP log",
  "Device fingerprint string",
  "Top-up delivery log (player ID)",
  "Player nickname receipt",
];

export const AhDisputes: AhDispute[] = [
  { id: "DSP-2211", order: "SLX-2026-008440X", gateway: "Stripe", amountCents: 4_999, reason: "Unauthorized", opened: "2026-10-22", evidenceDue: "2026-10-28", stage: "evidence-review", evidence: AhEvidenceTemplate.map((n) => ({ name: n, ready: true })) },
  { id: "DSP-2210", order: "SLX-2026-0084390", gateway: "PayPal", amountCents: 3_699, reason: "Product not received", opened: "2026-10-20", evidenceDue: "2026-10-27", stage: "arbitration", evidence: AhEvidenceTemplate.map((n) => ({ name: n, ready: true })) },
  { id: "DSP-2208", order: "SLX-2026-0084366", gateway: "Stripe", amountCents: 1_299, reason: "Duplicate charge", opened: "2026-10-19", evidenceDue: "2026-10-26", stage: "evidence-review", evidence: AhEvidenceTemplate.map((n, i) => ({ name: n, ready: i < 3 })) },
  { id: "DSP-2207", order: "SLX-2026-0084380", gateway: "PayPal", amountCents: 2_499, reason: "Unauthorized", opened: "2026-10-16", evidenceDue: "2026-10-23", stage: "won", evidence: AhEvidenceTemplate.map((n) => ({ name: n, ready: true })) },
  { id: "DSP-2205", order: "SLX-2026-0084341", gateway: "Stripe", amountCents: 5_499, reason: "Unauthorized", opened: "2026-10-14", evidenceDue: "2026-10-21", stage: "new", evidence: AhEvidenceTemplate.map((n, i) => ({ name: n, ready: i < 2 })) },
  { id: "DSP-2204", order: "SLX-2026-0084329", gateway: "PayPal", amountCents: 1_090, reason: "Product not received", opened: "2026-10-11", evidenceDue: "2026-10-18", stage: "lost", evidence: AhEvidenceTemplate.map((n) => ({ name: n, ready: true })) },
];

export const AhDisputeStats = {
  open: 3,
  won: 24,
  lost: 11,
  winRate: 68.6, // %
  disputed30dCents: 41_290,
  representmentRate: 74.2, // % responded before deadline
};

/* ── Payouts (PAGE-131) ──────────────────────────────────────────────────── */

export interface AhPayout {
  supplier: string;
  rail: "SEPA" | "SWIFT" | "USDT TRC20";
  amountThresholdCents: number;
  scheduledCents: number;
  nextRun: string;
  status: "scheduled" | "held" | "cleared";
  country: string;
}

export const AhPayouts: AhPayout[] = [
  { supplier: "Smile.one", rail: "SEPA", amountThresholdCents: 2_500_00, scheduledCents: 8_142_90, nextRun: "2026-10-27 08:00Z", status: "scheduled", country: "BR via EU IBAN" },
  { supplier: "Midasbuy RK", rail: "SWIFT", amountThresholdCents: 5_000_00, scheduledCents: 3_890_00, nextRun: "2026-10-27 09:30Z", status: "held", country: "Global" },
  { supplier: "Codashop BR", rail: "SWIFT", amountThresholdCents: 3_000_00, scheduledCents: 4_207_10, nextRun: "2026-10-26 13:00Z", status: "scheduled", country: "BR" },
  { supplier: "HoYo direct", rail: "SEPA", amountThresholdCents: 1_000_00, scheduledCents: 1_932_50, nextRun: "2026-10-25 14:00Z", status: "held", country: "Global" },
  { supplier: "Vault card pool (scrapers)", rail: "USDT TRC20", amountThresholdCents: 5_000_00, scheduledCents: 9_774_00, nextRun: "2026-10-26 16:00Z", status: "scheduled", country: "Offshore" },
  { supplier: "SEA e-wallet PSP", rail: "SWIFT", amountThresholdCents: 8_000_00, scheduledCents: 6_120_00, nextRun: "2026-11-02 10:00Z", status: "cleared", country: "ID/TH" },
];

export const AhPayoutPolicy = [
  "Payout batch requires a second set of eyes (dual-control) before wire release.",
  "TRC20 gas + burn ≈ 1 USDT per transfer — round amounts to nearest whole USDT.",
  "Thresholds auto-adjust: if projected COGS > threshold this week, run date pulls forward.",
];

/* ── Audit export (PAGE-132) ─────────────────────────────────────────────── */

export interface AhExportRun {
  id: string;
  name: string;
  range: string;
  modules: string[];
  format: "CSV" | "JSON" | "PDF";
  status: "ready" | "building" | "expired";
  sizeKb: number;
  createdAt: string;
}

export const AhExportModules = [
  "Ledger journals",
  "Trial balance",
  "Gateway settlements",
  "COGS postings",
  "Tax collected",
  "Wallet liability",
  "Disputes & refunds",
  "Fraud verdicts",
];

export const AhExportRuns: AhExportRun[] = [
  { id: "EXP-3301", name: "Q3 GAAP trial balance", range: "2026-07-01 → 09-30", modules: ["Ledger journals", "Trial balance"], format: "CSV", status: "ready", sizeKb: 8_142, createdAt: "2026-10-24 09:41Z" },
  { id: "EXP-3300", name: "VAT OSS annex pack", range: "2026-10-01 → 10-24", modules: ["Tax collected", "Ledger journals"], format: "PDF", status: "ready", sizeKb: 2_980, createdAt: "2026-10-23 14:22Z" },
  { id: "EXP-3299", name: "Full data-room export", range: "2026-01-01 → 10-24", modules: [...AhExportModules], format: "JSON", status: "building", sizeKb: 0, createdAt: "2026-10-23 08:02Z" },
  { id: "EXP-3298", name: "Chargeback evidence bundle", range: "2026-09-10 → 10-10", modules: ["Disputes & refunds", "Gateway settlements"], format: "CSV", status: "ready", sizeKb: 612, createdAt: "2026-10-22 11:14Z" },
  { id: "EXP-3281", name: "Wallet liability attestation", range: "2026-09-01 → 09-30", modules: ["Wallet liability"], format: "PDF", status: "expired", sizeKb: 181, createdAt: "2026-10-02 10:00Z" },
];

/* ── SKU analytics (PAGE-133) ────────────────────────────────────────────── */

export interface AhSkuRow {
  sku: string;
  game: string;
  units: number;
  revenueCents: number;
  marginPct: number;
  heat: number[]; // [volume, margin, velocity, returns] 0..100
  trendPct: number;
}

export const AhSkuRows: AhSkuRow[] = [
  { sku: "PUBG 8100 UC", game: "PUBG Mobile", units: 876, revenueCents: 8_759_000, marginPct: 19.3, heat: [92, 78, 88, 12], trendPct: 14.2 },
  { sku: "PUBG 660 UC", game: "PUBG Mobile", units: 4_412, revenueCents: 4_407_600, marginPct: 36.8, heat: [96, 86, 90, 9], trendPct: 6.8 },
  { sku: "Genshin 6480 G", game: "Genshin Impact", units: 640, revenueCents: 6_399_000, marginPct: 18.9, heat: [64, 74, 71, 6], trendPct: 9.1 },
  { sku: "Genshin 300 G", game: "Genshin Impact", units: 5_310, revenueCents: 2_649_700, marginPct: 21.4, heat: [88, 31, 94, 15], trendPct: -3.4 },
  { sku: "FF 1080 D", game: "Free Fire", units: 3_890, revenueCents: 4_664_100, marginPct: 25.7, heat: [72, 55, 66, 22], trendPct: -7.9 },
  { sku: "Roblox 1700 R$", game: "Roblox", units: 2_260, revenueCents: 5_195_740, marginPct: 19.0, heat: [58, 66, 49, 27], trendPct: 21.6 },
  { sku: "MLBB 573 D", game: "Mobile Legends", units: 1_930, revenueCents: 1_928_070, marginPct: 40.7, heat: [46, 94, 42, 8], trendPct: 2.3 },
  { sku: "Steam $20", game: "Steam", units: 980, revenueCents: 2_058_000, marginPct: 8.2, heat: [38, 14, 28, 31], trendPct: -12.1 },
];

export const AhSkuHeatMetrics = ["Volume", "Margin", "Velocity", "Returns"];

/* ── Forecasting (PAGE-134) ──────────────────────────────────────────────── */

export interface AhForecastScenario {
  key: string; // baseline | optimistic | pessimistic
  probability: string;
  revenueCents: number;
  cogsCents: number;
  refundReserveCents: number;
}

export const AhForecastScenarios: AhForecastScenario[] = [
  { key: "optimistic", probability: "25%", revenueCents: 4_286_000, cogsCents: 2_812_000, refundReserveCents: 48_800 },
  { key: "baseline", probability: "60%", revenueCents: 3_742_000, cogsCents: 2_509_000, refundReserveCents: 53_100 },
  { key: "pessimistic", probability: "15%", revenueCents: 2_968_000, cogsCents: 2_036_000, refundReserveCents: 74_500 },
];

export const AhForecastAssumptions = [
  "PUBG Mobile 3.6 season opens Nov 6 — UC velocity historically +38% (11 samples)",
  "Black Friday gateway promo: Stripe MDR waived on first $50k/day (contract r.4)",
  "Supplier float burn follows trailing-7d delivery curve with 1.4-day lead time",
  "Refund reserve: 1.42% of weekly GMV + open disputes aged > 7 days",
  "FX buffer unchanged: BRL 4%, IDR 5%, TRY 6% (monthly ECB review)",
];

export const AhForecastEvents = [
  { date: "Nov 6", label: "PUBG 3.6 season launch", liftPct: 38 },
  { date: "Nov 28", label: "Black Friday weekend", liftPct: 62 },
  { date: "Dec 2", label: "Genshin 5.3 banners", liftPct: 24 },
];

/* ── Fraud overview (PAGE-135) ───────────────────────────────────────────── */

export const AhFraudKpis = {
  riskScoreAvg: 18, // 0..100
  riskAvgDeltaPct: -4.2,
  verdicts24h: { allow: 9_142, review: 286, block: 141 },
  blockRate: 1.49, // %
  blockRateDeltaPct: 0.22,
  chargebackRatio: 0.31, // %
  throttleState: "nominal", // nominal | throttled | tightened
};

export const AhFraudVerdict24h = [
  { hour: "00", allow: 384, review: 12, block: 4 },
  { hour: "03", allow: 212, review: 6, block: 2 },
  { hour: "06", allow: 168, review: 5, block: 1 },
  { hour: "09", allow: 512, review: 18, block: 9 },
  { hour: "12", allow: 634, review: 22, block: 11 },
  { hour: "15", allow: 701, review: 27, block: 14 },
  { hour: "18", allow: 668, review: 31, block: 12 },
  { hour: "21", allow: 588, review: 19, block: 7 },
  { hour: "24", allow: 412, review: 14, block: 6 },
];

export const AhRuleHits: { rule: string; name: string; severity: AhSeverity; hits: number }[] = [
  { rule: "V-01", name: "Hourly order velocity", severity: "medium", hits: 212 },
  { rule: "V-02", name: "Distinct player farming", severity: "high", hits: 96 },
  { rule: "V-03", name: "Payment-turn storm", severity: "block", hits: 141 },
  { rule: "V-04", name: "Daily spend cap", severity: "high", hits: 78 },
  { rule: "V-05", name: "Bulk cart resell", severity: "medium", hits: 44 },
];

export const AhGeoRisk = [
  { country: "BR", label: "Brazil", attempts: 1_842, blockedPct: 2.8 },
  { country: "ID", label: "Indonesia", attempts: 1_304, blockedPct: 4.1 },
  { country: "TR", label: "Türkiye", attempts: 962, blockedPct: 6.4 },
  { country: "US", label: "United States", attempts: 1_208, blockedPct: 0.7 },
  { country: "DE", label: "Germany", attempts: 866, blockedPct: 0.4 },
  { country: "RO", label: "Romania", attempts: 418, blockedPct: 3.5 },
];

/* ── Fraud rules (PAGE-136) ──────────────────────────────────────────────── */

export interface AhFraudRule {
  rule: string;
  name: string;
  watch: string;
  limit: string;
  severity: AhSeverity;
  verdict: "review" | "block";
  enabled: boolean;
}

export const AhFraudRules: AhFraudRule[] = [
  { rule: "V-01", name: "Hourly order velocity", watch: "orders per credit card", limit: "5 orders / 60 min", severity: "medium", verdict: "review", enabled: true },
  { rule: "V-02", name: "Multi-player farming", watch: "distinct players piped same IP", limit: "3 players / hour", severity: "high", verdict: "review", enabled: true },
  { rule: "V-03", name: "Payment-turn storm", watch: "attempts incl. failures", limit: "10 turns / minute", severity: "block", verdict: "block", enabled: true },
  { rule: "V-04", name: "Daily spend cap", watch: "unverified player total", limit: "$400 / 24 h", severity: "high", verdict: "review", enabled: true },
  { rule: "V-05", name: "Bulk resale cart", watch: "cart size", limit: "> 20 units", severity: "medium", verdict: "review", enabled: false },
];

/* ── Blacklist (PAGE-137) ────────────────────────────────────────────────── */

export type AhBlackKind = "email" | "ip" | "player_id" | "card";

export interface AhBlackRow {
  id: string;
  kind: AhBlackKind;
  display: string; // masked / hashed form
  digest: string; // hmac lookalike (never the raw value)
  reason: string;
  severity: AhSeverity;
  expiry: string; // ISO far-future = permanent
  addedAt: string;
  hits: number;
}

export const AhBlackKinds: { value: AhBlackKind; label: string; placeholder: string }[] = [
  { value: "email", label: "Email / domain", placeholder: "burner-mailbox.com" },
  { value: "ip", label: "IP / CIDR", placeholder: "45.133.7.0/24" },
  { value: "player_id", label: "Player ID", placeholder: "UID 5212…4471" },
  { value: "card", label: "Card / BIN", placeholder: "4242 •••• •••• 4218" },
];

export const AhBlacklist: AhBlackRow[] = [
  { id: "BL-4401", kind: "card", display: "•••• 4218 (BIN 443292)", digest: "hmac:9f21b7…c4a2", reason: "Carding — V-03 block", severity: "block", expiry: "permanent", addedAt: "2026-10-24", hits: 148 },
  { id: "BL-4400", kind: "ip", display: "45.133.7.0/24", digest: "hmac:1ac0e3…77d1", reason: "Bot farm — scalper sweep", severity: "block", expiry: "30 days", addedAt: "2026-10-24", hits: 961 },
  { id: "BL-4398", kind: "email", display: "burner-mailbox.com", digest: "hmac:5b77aa…31e9", reason: "Disposable domain — friendly fraud", severity: "block", expiry: "permanent", addedAt: "2026-10-23", hits: 312 },
  { id: "BL-4397", kind: "card", display: "•••• 9002 (BIN 455671)", digest: "hmac:2d1f90…8b04", reason: "Winnable — disputing every purchase", severity: "high", expiry: "1 hour", addedAt: "2026-10-23", hits: 289 },
  { id: "BL-4396", kind: "player_id", display: "UID 5212…4471", digest: "hmac:c9810f…52ab", reason: "Chargeback laundering middleman", severity: "block", expiry: "permanent", addedAt: "2026-10-22", hits: 64 },
  { id: "BL-4395", kind: "ip", display: "89.241.170.55", digest: "hmac:7e4409…61bd", reason: "Tor exit — no checkout", severity: "block", expiry: "30 days", addedAt: "2026-10-22", hits: 1_204 },
  { id: "BL-4393", kind: "email", display: "d.karmazin+7@gmail.com", digest: "hmac:a0b3c1…9d78", reason: "+tag evasion pattern", severity: "medium", expiry: "30 days", addedAt: "2026-10-21", hits: 41 },
  { id: "BL-4391", kind: "player_id", display: "UID 8802…0917", digest: "hmac:f31a22…0e5c", reason: "Gift farming ring", severity: "medium", expiry: "30 days", addedAt: "2026-10-20", hits: 118 },
];

export const AhHmacNote =
  "Raw identifiers are never stored in plaintext. Values are keyed with HMAC-SHA256 (rotate daily) and only a masked preview (last 4 digits / truncated digest) is surfaced in this table. Matching at checkout is constant-time against the digest.";

/* ── Anomalies (PAGE-139) ────────────────────────────────────────────────── */

export interface AhAnomaly {
  id: string;
  pattern: string;
  score: number; // 0..100 outlier score
  spendPerMinCents: number;
  playersPerMin: number;
  status: "new" | "investigate" | "cleared";
  since: string;
  sample: string;
}

export const AhAnomalies: AhAnomaly[] = [
  { id: "AN-771", pattern: "1 card → 15 PUBG UIDs in 10 min", score: 97, spendPerMinCents: 185_00, playersPerMin: 15, status: "new", since: "10-24 21:40Z", sample: "uids 5212…, 8011…, 6633…" },
  { id: "AN-769", pattern: "Gift mode hammering 9 UIDs from one wallet", score: 89, spendPerMinCents: 96_00, playersPerMin: 9, status: "investigate", since: "10-24 18:12Z", sample: "gifts by UID 4408…" },
  { id: "AN-767", pattern: "Repeated failed auth then 1 large order", score: 82, spendPerMinCents: 120_00, playersPerMin: 1, status: "investigate", since: "10-24 14:55Z", sample: "ip 77.90.31.4" },
  { id: "AN-764", pattern: "Hour-of-day impossible: 3:14AM 11 txn", score: 74, spendPerMinCents: 41_00, playersPerMin: 11, status: "new", since: "10-24 02:14Z", sample: "sgd wallet burst" },
  { id: "AN-759", pattern: "Second-source partner spike (false positive)", score: 31, spendPerMinCents: 12_00, playersPerMin: 4, status: "cleared", since: "10-23 09:30Z", sample: "CODA reseller batch" },
  { id: "AN-756", pattern: "Round-amount testing cards 3×49¢", score: 44, spendPerMinCents: 149_00, playersPerMin: 3, status: "cleared", since: "10-22 22:01Z", sample: "three 0.49 auths" },
];

/* ── KYC (PAGE-138) ──────────────────────────────────────────────────────── */

export type AhKycStatus = "pending" | "approved" | "rejected";

export interface AhKycCase {
  id: string;
  player: string;
  tier: 1 | 2;
  submitted: string;
  docs: { name: string; state: "verified" | "mismatch" | "missing" }[];
  status: AhKycStatus;
  limboReason?: string;
  /** 30-day spend used for payment-velocity sentiment; tier-1 rows may omit. */
  spending30dCents?: number;
}

export const AhKycTiers = [
  { tier: 1, cap: "$400 / 24 h", requirements: "email + phone OTP", count: 11_902 },
  { tier: 2, cap: "$2.5k / 24 h", requirements: "ID + selfie liveness", count: 874 },
  { tier: 3, cap: "$10k / 24 h", requirements: "Tier 2 + POA + manual AML signoff", count: 28 },
];

export const AhKycQueue: AhKycCase[] = [
  { id: "KYC-8812", player: "moonlight_dev", tier: 2, submitted: "10-24 19:02Z", docs: [{ name: "Government ID", state: "verified" }, { name: "Selfie liveness", state: "verified" }, { name: "Address match", state: "missing" }], status: "pending" },
  { id: "KYC-8811", player: "br1ant_gaming", tier: 2, submitted: "10-24 16:44Z", docs: [{ name: "Government ID", state: "verified" }, { name: "Selfie liveness", state: "mismatch" }, { name: "Address match", state: "missing" }], status: "pending", limboReason: "Selfie liveness this heat signature kept dropping — needs manual re-take" },
  { id: "KYC-8810", player: "thiago.brl", tier: 2, submitted: "10-24 11:20Z", docs: [{ name: "Government ID", state: "verified" }, { name: "Selfie liveness", state: "verified" }, { name: "Address match", state: "verified" }], status: "approved" },
  { id: "KYC-8808", player: "aziz_ksa", tier: 2, submitted: "10-23 22:31Z", docs: [{ name: "Government ID", state: "mismatch" }, { name: "Selfie liveness", state: "verified" }, { name: "Address match", state: "verified" }], status: "rejected", limboReason: "ID expiry predates submission — ask upload again" },
  { id: "KYC-8806", player: "yuki_sg", tier: 1, submitted: "10-23 14:02Z", docs: [{ name: "Email OTP", state: "verified" }, { name: "Phone OTP", state: "verified" }], status: "pending" },
  { id: "KYC-8805", player: "andrei.ro", tier: 1, submitted: "10-23 09:47Z", docs: [{ name: "Email OTP", state: "verified" }, { name: "Phone OTP", state: "missing" }], status: "pending" },
];

/* ── AML (PAGE-140) ──────────────────────────────────────────────────────── */

export type AhAmlStage = "triage" | "investigation" | "sar-prep" | "closed";

export interface AhAmlCase {
  id: string;
  customer: string;
  monthlyVolumeCents: number;
  trigger: string;
  stage: AhAmlStage;
  opened: string;
  sla: string;
  owner: "unassigned" | "m.reyes" | "k.anand";
}

export const AhAmlThresholds = [
  { rule: "Monthly volume", threshold: "$10,000+", window: "calendar month", action: "case auto-open" },
  { rule: "Funding burst", threshold: "$2,000 within 1 h", window: "rolling hour", action: "holds top-up rail" },
  { rule: "Structuring", threshold: "3 × < $2,900 in 5 days", window: "5-day rolling", action: "review queue" },
  { rule: "Payout barrier", threshold: "wallet withdraw > $1,000", window: "per attempt", action: "pre-liquid KYC refresh" },
];

export const AhAmlCases: AhAmlCase[] = [
  { id: "AML-221", customer: "solaiman.id", monthlyVolumeCents: 14_904_00, trigger: "Monthly volume + structuring", stage: "sar-prep", opened: "10-23", sla: "SAR filing due Nov 11", owner: "m.reyes" },
  { id: "AML-220", customer: "rbx-dealer-gr", monthlyVolumeCents: 12_150_00, trigger: "Monthly volume", stage: "investigation", opened: "10-21", sla: "awaiting 2nd statement", owner: "k.anand" },
  { id: "AML-219", customer: "card7000_tr", monthlyVolumeCents: 3_499_00, trigger: "Funding burst — $2k in 38 min", stage: "investigation", opened: "10-19", sla: "follow-up Oct 28", owner: "unassigned" },
  { id: "AML-217", customer: "smani_uae", monthlyVolumeCents: 10_520_00, trigger: "Monthly volume", stage: "closed", opened: "10-09", sla: "closed — legitimate reseller", owner: "m.reyes" },
];

export const AhSarChecklist = [
  "De-identify narrative: facts vs suspicion clearly split",
  "Attach transaction ledger excerpt (auto from audit export)",
  "Legal sign-off before goAML filing",
  "Freeze session: block payout rails for subject during prep",
];

/* ── Security events (PAGE-141) ──────────────────────────────────────────── */

export interface AhSecEvent {
  ts: string;
  event: string;
  actor: string;
  ip: string;
  severity: "low" | "medium" | "high" | "block";
  detail: string;
}

export const AhSecEvents: AhSecEvent[] = [
  { ts: "10-24 22:41Z", event: "session.anomaly", actor: "admin:m.reyes", ip: "no proxy headers", severity: "high", detail: "Session id entropy collapsed to 11 bits — step-up auth required" },
  { ts: "10-24 22:30Z", event: "ip.spike", actor: "edge", ip: "45.133.7.0/24", severity: "block", detail: "640 req/min — slash entropy; rate-limited (Blackisted rule BL-4400)" },
  { ts: "10-24 20:12Z", event: "refund.override", actor: "admin:k.anand", ip: "verified desk", severity: "medium", detail: "Manual refund override SLX-2026-0084390 — $36.99 outside auto window" },
  { ts: "10-24 18:04Z", event: "vault.upload", actor: "admin:w.cheng", ip: "office 81.24.x", severity: "low", detail: "Roblox card batch #2214 — 500 codes uploaded, SHA-256 manifest ok" },
  { ts: "10-24 15:52Z", event: "login.new_country", actor: "admin:p.tourany", ip: "DZ → usual FR", severity: "high", detail: "Geo-jump flagged, step-up enforced, no token issued" },
  { ts: "10-24 14:08Z", event: "permission.change", actor: "sudo:owner", ip: "verified desk", severity: "high", detail: "COMPLIANCE_OFFICER granted — grants PM payout approvals" },
  { ts: "10-24 09:33Z", event: "token.rotate", actor: "auth", ip: "—", severity: "low", detail: "Admin JWT signing key rotated (kid a7f3) on schedule" },
  { ts: "10-23 23:59Z", event: "otp.bruteforce", actor: "anon", ip: "103.12.196.71", severity: "block", detail: "102 attempts/acct in 4 min — same OTP after 4, user locked for 15 min" },
];

/* ── Bot protection (PAGE-142) ───────────────────────────────────────────── */

export interface AhBotLimit {
  scope: string;
  limit: string;
  burst: string;
  action: "challenge" | "block" | "allow";
  hits24h: number;
}

export const AhBotLimits: AhBotLimit[] = [
  { scope: "Checkout submit", limit: "5 / min / IP+device", burst: "8 for 10 s", action: "challenge", hits24h: 312 },
  { scope: "Denomination catalog", limit: "30 / min / IP", burst: "60 for 5 s", action: "allow", hits24h: 398 },
  { scope: "Auth endpoints", limit: "8 / min / account", burst: "locked 5 min", action: "block", hits24h: 102 },
  { scope: "Coupon redeem", limit: "2 / 10 min / player", burst: "—", action: "challenge", hits24h: 87 },
  { scope: "Gift claim fetches", limit: "10 / min / hash", burst: "20 for 30 s", action: "challenge", hits24h: 156 },
  { scope: "FX rate API", limit: "60 / min / key", burst: "—", action: "allow", hits24h: 8_141 },
];

export const AhBotConfig = [
  { control: "Cloudflare Turnstile", detail: "invisible on checkout, visible on retry", state: true },
  { control: "Honeypot inputs", detail: "3 mirrored field names, bots fill ⇒ 30-day shadow ban", state: true },
  { control: "Fingerprint entropy floor", detail: "min 22 bits steady — lower ⇒ step-up quiz", state: true },
  { control: "Interactive quiz (step-up)", detail: "3-question pattern match, 7 s timer", state: true },
  { control: "Browser integrity check", detail: "flag headless UA + webdriver globals", state: false },
  { control: "Proof-of-work ticket", detail: "guest sessions only — disabled after origin bug r.9", state: false },
];

export const AhBotToday = {
  botsBlocked: 1_842,
  humanPassRate: 96.4, // genuine human pass rate
  shadowBans: 214,
  quizPassRate: 88.1,
};

/* ── Sanctions (PAGE-143) ────────────────────────────────────────────────── */

export type AhSanctionStage = "fuzzy-hit" | "review" | "confirmed-hold" | "exonerated";

export interface AhSanctionCase {
  id: string;
  name: string;
  list: "OFAC SDN" | "EU consolidated" | "UN 1267" | "OECD BL";
  matchPct: number; // match score
  country: string;
  screened: string;
  stage: AhSanctionStage;
  note: string;
}

export const AhSanctionsQueue: AhSanctionCase[] = [
  { id: "SAN-912", name: "Dmitri S. Krasnov", list: "OFAC SDN", matchPct: 93, country: "CV (booking)", screened: "10-24 21:58Z", stage: "confirmed-hold", note: "SSN + DOB both close — hold payout rails" },
  { id: "SAN-911", name: "A. Mamedow", list: "EU consolidated", matchPct: 78, country: "AE", screened: "10-24 18:40Z", stage: "review", note: "Azerbaijani transliteration variant — request ID" },
  { id: "SAN-910", name: "Yusuf Ibn-Salah", list: "UN 1267", matchPct: 88, country: "TR", screened: "10-24 15:12Z", stage: "review", note: "Levenshtein 0.88 — DOB conflict (1978 vs 1985)" },
  { id: "SAN-908", name: "Wei Zheng", list: "OFAC SDN", matchPct: 41, country: "CN", screened: "10-23 22:04Z", stage: "exonerated", note: "Common surname — cleared on passport" },
  { id: "SAN-907", name: "Lúcia Ferreira d. S.", list: "OECD BL", matchPct: 66, country: "BR", screened: "10-23 11:20Z", stage: "review", note: "Partial diacritic ambiguity" },
  { id: "SAN-905", name: "Ibn Bey Ould al-Hasan", list: "UN 1267", matchPct: 91, country: "FR", screened: "10-22 09:31Z", stage: "fuzzy-hit", note: "Strong match — compliance officer on it" },
];

export const AhSanctionPolicy: { zone: string; thresholdLabel: string; score: string; action: string }[] = [
  { zone: "green", thresholdLabel: "clear", score: "< 60", action: "auto release" },
  { zone: "amber", thresholdLabel: "review", score: "60 – 84", action: "manual adjudication ≤ 30 days" },
  { zone: "red", thresholdLabel: "hard hold", score: "≥ 85", action: "assets frozen, payout blocked, FIU notify" },
];
