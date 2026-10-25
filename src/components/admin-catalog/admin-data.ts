/* Ac — admin-catalog demo tables (PAGE-090…101, Phase 0 seed).
   Derives every admin figure from the storefront catalog seed
   (src/lib/catalog.ts) so console numbers and storefront prices never
   drift. Phase 1 swaps these arrays for PostgreSQL reads.                */

import { GAMES, GIFT_CARDS, STREAMING_APPS, CATEGORIES } from "@/lib/catalog";
import type { CatalogItem } from "@/lib/catalog";

const ALL_ITEMS: CatalogItem[] = [...GAMES, ...GIFT_CARDS, ...STREAMING_APPS];

/* ── deterministic short ids (FNV-1a → 4 hex chars: g-xxxx / d-xxxx) ── */

function hexId(prefix: string, seed: string): string {
  let h = 0x811c9dc5;
  for (let i = 0; i < seed.length; i += 1) {
    h ^= seed.charCodeAt(i);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return `${prefix}-${(h % 0xffff).toString(16).padStart(4, "0")}`;
}

export function acGameId(slug: string): string {
  return hexId("g", slug);
}

function hexVal(seed: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < seed.length; i += 1) {
    h ^= seed.charCodeAt(i);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return h % 1009; // stable small deterministic pseudo-random
}

/* ── games directory (PAGE-090 / 092 / 093 / 094) ─────────────────────── */

export type AcKind = "direct" | "voucher";
export type AcGameStatus = "active" | "paused" | "restocking";
export type AcHealth = "healthy" | "watch" | "degraded";

export interface AcGameRow {
  id: string;
  code: string;
  slug: string;
  name: string;
  publisher: string;
  platform: "mobile" | "pc" | "console" | "app";
  kind: AcKind;
  status: AcGameStatus;
  supplierRoute: string;
  activeSkus: number;
  dailyRevenueCents: number;
  sales30d: number;
  health: AcHealth;
  /** regex the player-id verifier enforces before checkout (PAGE-094) */
  idPattern: string;
  blackoutWindow: string;
}

const PLATFORM: Record<string, AcGameRow["platform"]> = {
  "pubg-mobile": "mobile",
  "free-fire": "mobile",
  "call-of-duty-mobile": "mobile",
  "mobile-legends": "mobile",
  "genshin-impact": "pc",
  valorant: "pc",
  roblox: "console",
  tiktok: "app",
  "bigo-live": "app",
};

const CODE: Record<string, string> = {
  "pubg-mobile": "PUBG_M",
  "free-fire": "FFREE_M",
  "call-of-duty-mobile": "COD_M",
  "mobile-legends": "MLBB_M",
  "genshin-impact": "GENSHN_P",
  valorant: "VALOR_P",
  roblox: "ROBLOX_C",
  tiktok: "TIKTOK_A",
  "bigo-live": "BIGO_A",
};

const ROUTE: Record<string, string> = {
  "pubg-mobile": "Smile.one",
  "free-fire": "Internal crawler",
  "call-of-duty-mobile": "Internal crawler",
  "mobile-legends": "UniPin",
  "genshin-impact": "Codashop",
  valorant: "Codashop",
  roblox: "Vault fill",
  tiktok: "Internal crawler",
  "bigo-live": "UniPin",
};

const GAME_OVERRIDES: Record<string, Partial<AcGameRow>> = {
  roblox: { status: "paused", health: "degraded" },
  "bigo-live": { status: "restocking", health: "watch" },
  valorant: { health: "watch" },
  "genshin-impact": { blackoutWindow: "03:00–05:00 UTC Tue" },
};

const BLACKOUT_DEFAULT = "none";

export const AC_GAMES: AcGameRow[] = GAMES.map((item) => {
  const revenue = Math.round(item.denominations.reduce((s, d) => s + d.priceCents, 0) * 34 + 42100);
  return {
    id: hexId("g", item.slug),
    code: CODE[item.slug] ?? item.slug.toUpperCase().replace(/-/g, "_").slice(0, 7),
    slug: item.slug,
    name: item.name,
    publisher: item.publisher,
    platform: PLATFORM[item.slug] ?? "mobile",
    kind: "direct" as const,
    status: "active" as const,
    supplierRoute: ROUTE[item.slug] ?? "Internal crawler",
    activeSkus: item.denominations.length,
    dailyRevenueCents: revenue,
    sales30d: revenue * 21,
    health: "healthy" as const,
    idPattern: item.idPattern ?? "Numeric player ID (5–12 digits)",
    blackoutWindow: BLACKOUT_DEFAULT,
  };
}).map((row) => ({ ...row, ...(GAME_OVERRIDES[row.slug] ?? {}) }));

export function acGameRowById(id: string): AcGameRow | undefined {
  return AC_GAMES.find((row) => row.id === id);
}

/* ── denominations (PAGE-095? — 096/097 tables + stock listing) ──────── */

export interface AcDenominationRow {
  id: string;
  sku: string;
  gameId: string;
  gameSlug: string;
  gameName: string;
  gameCode: string;
  kind: AcKind;
  label: string;
  amount: number;
  unit: string;
  bonus?: string;
  badge?: string;
  stock: "in-stock" | "low" | "restocking";
  retailCents: number;
  compareAtCents?: number;
  costCents: number;
  alertThreshold: number;
}

/* wholesale cost share by product family — gift cards carry a thin,
   fee-bound margin that the margin gates on PAGE-096 keep an eye on.     */
const COST_SHARE: Record<string, number> = {
  "pubg-mobile": 0.885,
  "free-fire": 0.862,
  "call-of-duty-mobile": 0.9,
  "mobile-legends": 0.872,
  "genshin-impact": 0.905,
  roblox: 0.838,
  tiktok: 0.85,
  "bigo-live": 0.87,
  valorant: 0.892,
  "steam-wallet": 0.945,
  "google-play": 0.927,
  "apple-itunes": 0.922,
  xbox: 0.935,
  playstation: 0.931,
  netflix: 0.944,
  spotify: 0.94,
  discord: 0.9,
  hulu: 0.936,
};

const STOCK_OVERRIDES: Record<string, AcDenominationRow["stock"]> = {
  UC060: "low",
  UC1800: "restocking",
  DD520: "low",
  CP5000: "restocking",
  MLBD706: "low",
  NITRO1Y: "restocking",
  SPOT30: "low",
  XBX25: "low",
  TTK70: "low",
};

export const AC_DENOMINATIONS: AcDenominationRow[] = ALL_ITEMS.flatMap((item) => {
  const gameId = hexId("g", item.slug);
  const gameCode = CODE[item.slug] ?? item.slug.toUpperCase().replace(/-/g, "_").slice(0, 7);
  const share = COST_SHARE[item.slug] ?? 0.89;
  const kind: AcKind = item.category === "gift-card" ? "voucher" : "direct";
  return item.denominations.map((d) => {
    const jitter = 0.97 + (hexVal(d.sku) % 7) / 100;
    return {
      id: hexId("d", d.sku),
      sku: d.sku,
      gameId,
      gameSlug: item.slug,
      gameName: item.name,
      gameCode,
      kind,
      label: d.label,
      amount: d.amount,
      unit: d.unit,
      bonus: d.bonus,
      badge: d.tag,
      stock: STOCK_OVERRIDES[d.sku] ?? "in-stock",
      retailCents: d.priceCents,
      compareAtCents: d.compareAtCents,
      costCents: Math.round(d.priceCents * share * jitter),
      alertThreshold: 25 + (hexVal(d.sku + "thr") % 15),
    } satisfies AcDenominationRow;
  });
});

export function acDenominationRowById(id: string): AcDenominationRow | undefined {
  return AC_DENOMINATIONS.find((row) => row.id === id);
}

export function acDenominationTwins(row: AcDenominationRow): AcDenominationRow[] {
  return AC_DENOMINATIONS.filter((d) => d.gameId === row.gameId && d.id !== row.id);
}

export function acMarginPct(row: { retailCents: number; costCents: number }): number {
  if (row.retailCents <= 0) return 0;
  return ((row.retailCents - row.costCents) / row.retailCents) * 100;
}

export function acMarginTone(marginPct: number): { tone: "ok" | "warn" | "danger"; label: string } {
  const pct = marginPct.toFixed(1).replace(/[.,]0$/, "");
  if (marginPct >= 12) return { tone: "ok", label: `${pct}% margin` };
  if (marginPct >= 8) return { tone: "warn", label: `${pct}% margin` };
  return { tone: "danger", label: `${pct}% margin` };
}

/* ── categories taxonomy (PAGE-091) ───────────────────────────────────── */

export type AcPromoBadge = "none" | "hot" | "new";

export interface AcCategoryRow {
  id: string;
  slug: string;
  label: string;
  sortOrder: number;
  products: number;
  promoBadge: AcPromoBadge;
  active: boolean;
  names: { en: string; id: string; pt?: string };
}

const CATEGORY_COPY: Record<string, { id: string; pt?: string; badge?: AcPromoBadge }> = {
  "battle-royale": { id: "Battle royale ponsel", pt: "Battle royale", badge: "hot" },
  moba: { id: "MOBA", pt: "MOBA" },
  rpg: { id: "RPG & tembak", pt: "RPG e tiro", badge: "new" },
  sandbox: { id: "Sandbox", pt: "Sandbox" },
  social: { id: "Sosial & streaming", pt: "Social e streaming" },
  "gift-card": { id: "Kartu hadiah", pt: "Cartões-presente", badge: "hot" },
};

export const AC_CATEGORIES: AcCategoryRow[] = CATEGORIES.map((cat, i) => ({
  id: hexId("cat", cat.slug),
  slug: cat.slug,
  label: cat.label,
  sortOrder: (i + 1) * 10,
  products: ALL_ITEMS.filter((item) => item.category === cat.slug).length,
  promoBadge: CATEGORY_COPY[cat.slug]?.badge ?? "none",
  active: cat.slug !== "sandbox",
  names: {
    en: cat.label,
    id: CATEGORY_COPY[cat.slug]?.id ?? cat.label,
    pt: CATEGORY_COPY[cat.slug]?.pt,
  },
}));

/* ── pricing rules engine (PAGE-098) ──────────────────────────────────── */

export type AcRuleState = "active" | "paused" | "draft";

export interface AcRuleRow {
  id: string;
  name: string;
  kind: "cost-guard" | "parity" | "flash-deal" | "fx-guard";
  condition: string;
  action: string;
  skus: number;
  lastRunAgo: string;
  state: AcRuleState;
}

export const AC_RULES: AcRuleRow[] = [
  {
    id: hexId("r", "cost-guard-uc"),
    name: "UC cost guard",
    kind: "cost-guard",
    condition: "Supplier cost ↑ > 3%",
    action: "Raise retail to hold ≥ 10% margin",
    skus: 34,
    lastRunAgo: "12 min ago",
    state: "active",
  },
  {
    id: hexId("r", "parity-midman"),
    name: "Midman parity sweep",
    kind: "parity",
    condition: "Competitor median −4%",
    action: "Match cheaper of us/median",
    skus: 21,
    lastRunAgo: "47 min ago",
    state: "active",
  },
  {
    id: hexId("r", "flash-weekend"),
    name: "Weekend flash bundle",
    kind: "flash-deal",
    condition: "Fri 18:00 → Sun 23:59",
    action: "Strike compare-at + $0.10 off top 3 packs",
    skus: 9,
    lastRunAgo: "Paused since Mon",
    state: "paused",
  },
  {
    id: hexId("r", "fx-tryn"),
    name: "TRY / NGN FX guard",
    kind: "fx-guard",
    condition: "FX moves > 5% overnight",
    action: "Re-rate regional price tables",
    skus: 47,
    lastRunAgo: "3 h ago",
    state: "active",
  },
  {
    id: hexId("r", "gift-thin"),
    name: "Gift-card margin floor",
    kind: "cost-guard",
    condition: "Margin < 5.5%",
    action: "Flag SKU + nudge +$0.25",
    skus: 18,
    lastRunAgo: "Draft — pending finance sign-off",
    state: "draft",
  },
];

export interface AcFlashDealRow {
  sku: string;
  skuId: string;
  gameName: string;
  label: string;
  retailCents: number;
  compareAtCents: number;
  state: "live" | "queued";
}

export const AC_FLASH_DEALS: AcFlashDealRow[] = [
  {
    sku: "UC325",
    skuId: hexId("d", "UC325"),
    gameName: "PUBG Mobile",
    label: "325 UC (+25) · best value",
    retailCents: 499,
    compareAtCents: 549,
    state: "live",
  },
  {
    sku: "DD1060",
    skuId: hexId("d", "DD1060"),
    gameName: "Free Fire",
    label: "1,060 Diamonds (+106)",
    retailCents: 899,
    compareAtCents: 949,
    state: "live",
  },
  {
    sku: "STEAM50",
    skuId: hexId("d", "STEAM50"),
    gameName: "Steam Wallet",
    label: "$50 card",
    retailCents: 5099,
    compareAtCents: 5299,
    state: "queued",
  },
  {
    sku: "NITRO1Y",
    skuId: hexId("d", "NITRO1Y"),
    gameName: "Discord",
    label: "Nitro — 12 months",
    retailCents: 9999,
    compareAtCents: 10299,
    state: "queued",
  },
];

/* ── regional pricing (PAGE-099) ──────────────────────────────────────── */

export interface AcRegion {
  code: string;
  label: string;
  currency: string;
  symbol: string;
  fxRate: number;
  ppp: number;
}

export const AC_REGIONS: AcRegion[] = [
  { code: "US", label: "United States", currency: "USD", symbol: "$", fxRate: 1, ppp: 1 },
  { code: "BR", label: "Brazil", currency: "BRL", symbol: "R$", fxRate: 5.42, ppp: 0.72 },
  { code: "IN", label: "India", currency: "INR", symbol: "₹", fxRate: 83.9, ppp: 0.56 },
  { code: "TR", label: "Türkiye", currency: "TRY", symbol: "₺", fxRate: 34.6, ppp: 0.6 },
  { code: "ID", label: "Indonesia", currency: "IDR", symbol: "Rp", fxRate: 15980, ppp: 0.64 },
  { code: "NG", label: "Nigeria", currency: "NGN", symbol: "₦", fxRate: 1560, ppp: 0.66 },
];

export function acRegionPrice(retailCents: number, region: AcRegion): string {
  const usd = retailCents / 100;
  const units = usd * region.fxRate * region.ppp;
  const digits = region.currency === "IDR" || region.currency === "NGN" ? 0 : 2;
  return `${region.symbol}${units.toLocaleString("en-US", {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  })}`;
}

/** ~1 in 6 cells carries a manually pinned PPP override. */
export function acHasRegionOverride(sku: string, regionCode: string): boolean {
  return hexVal(`${sku}:${regionCode}:ovr`) % 6 === 2;
}

export function acOverrideMultiplier(regionCode: string): number {
  return 1.04 + (hexVal(regionCode) % 5) / 100;
}

/* ── bulk price import/export (PAGE-100) ──────────────────────────────── */

export type AcBulkVerdict = "ok" | "warn" | "error";

export interface AcBulkRow {
  line: number;
  ref: string;
  field: string;
  current: string;
  incoming: string;
  verdict: AcBulkVerdict;
  note: string;
}

export const AC_BULK_FILE = "denom-prices-2026-10-25.csv";

export const AC_BULK_PREVIEW: AcBulkRow[] = [
  { line: 2, ref: "UC120", field: "retail_usd", current: "$1.89", incoming: "$1.94", verdict: "ok", note: "+2.6%, inside rule band" },
  { line: 3, ref: "UC325", field: "retail_usd", current: "$4.99", incoming: "$5.19", verdict: "ok", note: "flash deal compare-at auto-shifted" },
  { line: 4, ref: "UC1800", field: "supplier_sku", current: "SMILE_UC18", incoming: "SMILE_UC1800", verdict: "ok", note: "mapping renamed upstream" },
  { line: 5, ref: "DD100", field: "retail_usd", current: "$0.99", incoming: "$1.09", verdict: "warn", note: "crosses SD-4 parity rule +4%" },
  { line: 6, ref: "DD310", field: "retail_usd", current: "$2.89", incoming: "$2.79", verdict: "warn", note: "price ↓ during hot badge" },
  { line: 7, ref: "CP880", field: "retail_usd", current: "$9.99", incoming: "$8.99", verdict: "error", note: "breaches 8% margin floor" },
  { line: 8, ref: "MLBD172", field: "stock_state", current: "in-stock", incoming: "preorder", verdict: "error", note: "unknown state token" },
  { line: 9, ref: "GC1090", field: "retail_usd", current: "$15.99", incoming: "$15.99", verdict: "ok", note: "no-op row skipped" },
  { line: 10, ref: "RBX1700", field: "compare_at_usd", current: "—", incoming: "$21.99", verdict: "ok", note: "best-value tag reasserted" },
];

export const AC_BULK_COLUMNS = "ref,retail_usd,compare_at_usd,supplier_sku,stock_state";

/* ── supplier routes / failover waterfall (PAGE-101a) ─────────────────── */

export type AcBreaker = "closed" | "half-open" | "open";

export interface AcRouteRow {
  id: string;
  name: string;
  coverage: string;
  mode: "direct-api" | "voucher";
  costDeltaPct: number;
  latencyMs: number;
  successPct: number;
  breaker: AcBreaker;
  order: number;
}

export const AC_ROUTES: AcRouteRow[] = [
  {
    id: hexId("sr", "smile-one"),
    name: "Smile.one",
    coverage: "PUBG · COD · Bigo",
    mode: "direct-api",
    costDeltaPct: 0,
    latencyMs: 640,
    successPct: 99.4,
    breaker: "closed",
    order: 1,
  },
  {
    id: hexId("sr", "unipin"),
    name: "UniPin",
    coverage: "MLBB · Free Fire · Bigo",
    mode: "direct-api",
    costDeltaPct: 1.8,
    latencyMs: 720,
    successPct: 98.7,
    breaker: "closed",
    order: 2,
  },
  {
    id: hexId("sr", "codashop"),
    name: "Codashop",
    coverage: "Genshin · Valorant",
    mode: "direct-api",
    costDeltaPct: 2.6,
    latencyMs: 890,
    successPct: 96.1,
    breaker: "half-open",
    order: 3,
  },
  {
    id: hexId("sr", "internal-crawler"),
    name: "Internal crawler",
    coverage: "Free Fire · TikTok",
    mode: "voucher",
    costDeltaPct: 4.1,
    latencyMs: 2100,
    successPct: 91.8,
    breaker: "open",
    order: 4,
  },
  {
    id: hexId("sr", "vault-fill"),
    name: "Vault fill",
    coverage: "Gift cards & streaming",
    mode: "voucher",
    costDeltaPct: 0.6,
    latencyMs: 320,
    successPct: 99.9,
    breaker: "closed",
    order: 5,
  },
];

/* ── merchandising (PAGE-101b) ───────────────────────────────────────── */

export type AcSlotState = "live" | "scheduled" | "empty";
export type AcSlotStyle = "social-proof" | "margin" | "recent";

export interface AcHeroSlot {
  id: string;
  slot: number;
  title: string;
  eyebrow: string;
  tint: "sand" | "sage" | "sky" | "blush" | "butter";
  state: AcSlotState;
  runsThrough: string;
}

export const AC_HERO_SLOTS: AcHeroSlot[] = [
  {
    id: hexId("hs", "pubg-hero"),
    slot: 1,
    title: "PUBG UC flash weekend",
    eyebrow: "Live now",
    tint: "sand",
    state: "live",
    runsThrough: "Sun 23:59 UTC",
  },
  {
    id: hexId("hs", "steam-hero"),
    slot: 2,
    title: "Steam Wallet restock",
    eyebrow: "Scheduled",
    tint: "sky",
    state: "scheduled",
    runsThrough: "from Fri",
  },
  {
    id: hexId("hs", "cny-hero"),
    slot: 3,
    title: "Lunar New Year packs",
    eyebrow: "Empty slot",
    tint: "blush",
    state: "empty",
    runsThrough: "—",
  },
];

export interface AcMerchSlot {
  slot: number;
  slug: string;
  name: string;
  style: AcSlotStyle;
  positions: string;
}

export const AC_MERCH_SLOTS: AcMerchSlot[] = [
  { slot: 1, slug: "pubg-mobile", name: "PUBG Mobile", style: "social-proof", positions: "featured rail 1" },
  { slot: 2, slug: "free-fire", name: "Free Fire", style: "social-proof", positions: "featured rail 1" },
  { slot: 3, slug: "genshin-impact", name: "Genshin Impact", style: "margin", positions: "featured rail 2" },
  { slot: 4, slug: "mobile-legends", name: "Mobile Legends", style: "margin", positions: "featured rail 2" },
  { slot: 5, slug: "steam-wallet", name: "Steam Wallet", style: "recent", positions: "gift-card rail" },
  { slot: 6, slug: "netflix", name: "Netflix", style: "recent", positions: "gift-card rail" },
];

export const AC_SORT_MODES: { value: AcSlotStyle; label: string; hint: string }[] = [
  { value: "social-proof", label: "By popularity", hint: "30-day unit sales" },
  { value: "margin", label: "By highest margin", hint: "blended gross margin" },
  { value: "recent", label: "By recent sales", hint: "rolling 72 h velocity" },
];

/* ── catalog overview (PAGE-090) ──────────────────────────────────────── */

export const AC_REVENUE_7D: { day: string; cents: number }[] = [
  { day: "Mon", cents: 982_000 },
  { day: "Tue", cents: 1_120_000 },
  { day: "Wed", cents: 1_046_000 },
  { day: "Thu", cents: 1_388_000 },
  { day: "Fri", cents: 1_521_000 },
  { day: "Sat", cents: 1_809_000 },
  { day: "Sun", cents: 1_276_000 },
];

export function acKpis() {
  const skus = AC_DENOMINATIONS.length;
  const marginSum = AC_DENOMINATIONS.reduce((s, d) => s + acMarginPct(d), 0);
  return {
    activeGames: AC_GAMES.filter((g) => g.status === "active").length,
    skuCount: skus,
    stockIssues: AC_DENOMINATIONS.filter((d) => d.stock !== "in-stock").length,
    avgMarginPct: marginSum / skus,
    routeIncidents: AC_ROUTES.filter((r) => r.breaker !== "closed").length,
  };
}

export function acLowStockRows(): AcDenominationRow[] {
  return AC_DENOMINATIONS.filter((d) => d.stock !== "in-stock");
}
