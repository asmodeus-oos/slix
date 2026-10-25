import "server-only";
import { cacheLife } from "next/cache";
import {
  GAMES,
  GIFT_CARDS,
  STREAMING_APPS,
  getCatalogItem,
  hotDeals,
  type CatalogItem,
  type Category,
  type Deal,
} from "@/lib/catalog";

/* ── Storefront cached reads (PAGE-002…022) ─────────────────────────────
   One place for all storefront catalog/content reads under Next 16
   Cache Components. Catalog is a Phase 0 seed, so these are cheap, but
   every page must read through a `use cache` scope so the DB swap in
   Phase 1 is a one-file change (docs/CONVENTIONS.md rule 2).            */

export type Tint = CatalogItem["tint"];

export interface ProductSummary {
  item: CatalogItem;
  /** consistently derived: cheapest denomination price */
  fromCents: number;
  denoCount: number;
}

const summaryOf = (item: CatalogItem): ProductSummary => ({
  item,
  fromCents: Math.min(...item.denominations.map((d) => d.priceCents)),
  denoCount: item.denominations.length,
});

const ALL: CatalogItem[] = [...GAMES, ...GIFT_CARDS, ...STREAMING_APPS];

const GAME_PLATFORM: Record<string, "mobile" | "pc" | "console" | "app"> = {
  "pubg-mobile": "mobile",
  "free-fire": "mobile",
  "call-of-duty-mobile": "mobile",
  "mobile-legends": "mobile",
  "genshin-impact": "pc",
  roblox: "console",
  tiktok: "app",
  "bigo-live": "app",
  valorant: "pc",
};

export function platformOf(slug: string): "mobile" | "pc" | "console" | "app" {
  return GAME_PLATFORM[slug] ?? "mobile";
}

/* ── Catalog getters (hrs) ─────────────────────────────────────────────── */

export async function getGames(): Promise<ProductSummary[]> {
  "use cache";
  cacheLife("hours");
  return GAMES.map(summaryOf);
}

export async function getGiftCards(): Promise<ProductSummary[]> {
  "use cache";
  cacheLife("hours");
  return GIFT_CARDS.map(summaryOf);
}

export async function getStreamingApps(): Promise<ProductSummary[]> {
  "use cache";
  cacheLife("hours");
  return STREAMING_APPS.map(summaryOf);
}

/** Combined searchable catalog with games grouped per taxonomy slug. */
export async function getGamesByCategory(): Promise<Record<Category, ProductSummary[]>> {
  "use cache";
  cacheLife("days");
  const byCat = GAMES.map(summaryOf).reduce<Record<Category, ProductSummary[]>>(
    (acc, p) => {
      (acc[p.item.category] ??= []).push(p);
      return acc;
    },
    {
      "battle-royale": [],
      moba: [],
      rpg: [],
      sandbox: [],
      social: [],
      "gift-card": [],
    }
  );
  byCat["gift-card"] = [...GIFT_CARDS, ...STREAMING_APPS].map(summaryOf);
  return byCat;
}

/** Full detail for a single item (denomination matrix, delivery, ID hints). */
export async function getCatalogDetail(slug: string): Promise<ProductSummary | undefined> {
  "use cache";
  cacheLife("days");
  const item = getCatalogItem(slug);
  return item ? summaryOf(item) : undefined;
}

/** Deterministic publisher list for catalog facets. */
export async function getPublishers(): Promise<string[]> {
  "use cache";
  cacheLife("days");
  return [...new Set(GAMES.map((g) => g.publisher))].sort();
}

/* ── Search (PAGE-010) ─────────────────────────────────────────────────── */

export interface SearchHit extends ProductSummary {
  /** scoring hint so the page can rank exact matches first */
  score: number;
}

export async function searchCatalog(q: string): Promise<SearchHit[]> {
  "use cache";
  cacheLife("hours");
  const needle = q.trim().toLowerCase();
  if (!needle) return [];
  return ALL.map(summaryOf)
    .map((p) => {
      const hay = [
        p.item.name,
        p.item.publisher,
        p.item.currency,
        ...p.item.denominations.map((d) => d.label),
      ]
        .join(" ")
        .toLowerCase();
      let score = 0;
      if (p.item.name.toLowerCase().includes(needle)) score += 4;
      if (p.item.name.toLowerCase().startsWith(needle)) score += 2;
      if (p.item.currency.toLowerCase().includes(needle)) score += 1;
      if (p.item.publisher.toLowerCase().includes(needle)) score += 1;
      if (hay.includes(needle)) score += score === 0 ? 1 : 0;
      if (score === 0 && hay.split(" ").some((w) => w.startsWith(needle))) score = 1;
      return { ...p, score };
    })
    .filter((p) => p.score > 0)
    .sort((a, b) => b.score - a.score || a.item.name.localeCompare(b.item.name));
}

/* ── Deals claim progress (PAGE-008) ──────────────────────────────────── */

/** `% of codes claimed` — deterministic hash so prerender never uses
    Math.random(). Phase 1 replaces this with real vault counters.       */
export function claimedPctOf(sku: string): number {
  let h = 0;
  for (let i = 0; i < sku.length; i++) h = (h * 31 + sku.charCodeAt(i)) % 9973;
  return 22 + (h % 68); // 22…89%
}

/* ── Flash-deal math (PAGE-008) ───────────────────────────────────────── */

/** Discount vs the official in-game store shelf price — deterministic so
    prerenders stay stable. Phase 1 reads real promotion tables.          */
export function offPctOf(sku: string): number {
  let h = 0;
  for (let i = 0; i < sku.length; i++) h = (h * 61 + sku.charCodeAt(i)) % 9967;
  return 9 + (h % 19); // 9…27% under the in-game store price
}

/** Strict per-customer purchase limit for a flash-deal SKU. */
export function limitPerUserOf(sku: string): number {
  let h = 0;
  for (let i = 0; i < sku.length; i++) h = (h * 29 + sku.charCodeAt(i)) % 9917;
  return 1 + (h % 3); // 1…3 codes per user
}

/** Flash-deal shelf for /deals (PAGE-008) — cached catalog projection. */
export async function getFlashDeals(): Promise<Deal[]> {
  "use cache";
  cacheLife("minutes");
  return hotDeals();
}

/* ── Voucher vault stocks (PAGE-006) ─────────────────────────────────── */

/** Codes currently held in `fulfillment.digital_voucher_vault` for a
    voucher SKU — deterministic Phase-0 stand-in, replaced in Phase 1.    */
export function vaultStockOf(sku: string): number {
  let h = 7;
  for (let i = 0; i < sku.length; i++) h = (h * 33 + sku.charCodeAt(i)) % 8877;
  return 40 + (h % 921); // 40…960 codes
}

/* ── Service uptime (PAGE-018) ────────────────────────────────────────── */

/** 30-day uptime percentage per gateway service (deterministic). */
export function uptimeOf(service: string): number {
  let h = 0;
  for (let i = 0; i < service.length; i++) h = (h * 53 + service.charCodeAt(i)) % 9923;
  return Math.round((99.5 + (h % 50) / 100) * 100) / 100; // 99.50…99.99%
}

/* ── Bundles (PAGE-009) ────────────────────────────────────────────────── */

export interface BundleOffer {
  slug: string;
  name: string;
  tagline: string;
  tint: Tint;
  contents: { label: string; note?: string }[];
  valueCents: number;
  priceCents: number;
  limitPerUser: string;
  href: string;
}

const BUNDLES: BundleOffer[] = [
  {
    slug: "royale-pass-boost",
    name: "PUBG Mobile — Royale Pass boost pack",
    tagline: "Season pass + bonus UC, one checkout.",
    tint: "sand",
    contents: [
      { label: "660 UC", note: "instant direct top-up" },
      { label: "Royale Pass RP credit", note: "applied to your Player ID" },
      { label: "+60 UC Loyalty bonus", note: "rewarded by Slix" },
    ],
    valueCents: 1299,
    priceCents: 1099,
    limitPerUser: "Max 2 per player ID",
    href: "/game/pubg-mobile",
  },
  {
    slug: "genshin-welcome-pack",
    name: "Genshin Impact — traveler pack",
    tagline: "Crystals + Welkin-style bundle pricing.",
    tint: "sky",
    contents: [
      { label: "1,090 Genesis Crystals" },
      { label: "+300 Crystals first-pack bonus" },
      { label: "UID nickname confirmation pre-check" },
    ],
    valueCents: 1899,
    priceCents: 1699,
    limitPerUser: "Max 1 per UID",
    href: "/game/genshin-impact",
  },
  {
    slug: "free-fire-booyah-pack",
    name: "Free Fire — booyah pack",
    tagline: "Diamonds bundle tuned for pass weekends.",
    tint: "blush",
    contents: [
      { label: "1,060 Diamonds", note: "+106 bonus included" },
      { label: "Booyah Pass credit" },
    ],
    valueCents: 1099,
    priceCents: 999,
    limitPerUser: "Max 3 per player ID",
    href: "/game/free-fire",
  },
  {
    slug: "mlbb-weekend-grind",
    name: "Mobile Legends — weekend grind pack",
    tagline: "Diamonds + event credit for double-pass weekends.",
    tint: "sage",
    contents: [
      { label: "706 Diamonds", note: "+12% bonus tier" },
      { label: "+72 Diamonds Slix bonus" },
    ],
    valueCents: 1199,
    priceCents: 999,
    limitPerUser: "Max 2 per User ID",
    href: "/game/mobile-legends",
  },
  {
    slug: "streamer-starter",
    name: "Streamer starter pack",
    tagline: "TikTok coins + Bigo diamonds — one order.",
    tint: "butter",
    contents: [
      { label: "700 TikTok Coins" },
      { label: "300 Bigo Diamonds" },
      { label: "Both packs delivered to one username" },
    ],
    valueCents: 1508,
    priceCents: 1199,
    limitPerUser: "Max 1 per username",
    href: "/streaming-apps",
  },
  {
    slug: "console-stack",
    name: "Console stack",
    tagline: "Xbox + PlayStation wallet top-ups together.",
    tint: "sky",
    contents: [
      { label: "Xbox $25 card" },
      { label: "PlayStation $25 card" },
      { label: "USA-store guaranteed codes" },
    ],
    valueCents: 5518,
    priceCents: 4999,
    limitPerUser: "Max 4 per account",
    href: "/gift-cards",
  },
];

export async function getBundles(): Promise<BundleOffer[]> {
  "use cache";
  cacheLife("hours");
  return BUNDLES;
}

/* ── Verified reviews (PAGE-015) ──────────────────────────────────────── */

export interface VerifiedReview {
  id: string;
  alias: string;
  item: string;
  rating: number;
  /** minutes between payment and delivered receipt */
  deliveredInMin: number;
  date: string;
  text: string;
}

const REVIEWS: VerifiedReview[] = [
  { id: "r-1041", alias: "Ashan G.", item: "PUBG Mobile — 660 UC", rating: 5, deliveredInMin: 1, date: "2026-10-24", text: "Paid with Apple Pay, was back in the lobby before the plane took off. 41 seconds, receipt pinned to my email." },
  { id: "r-1007", alias: "Kiran M.", item: "Free Fire — 1,060 Diamonds", rating: 5, deliveredInMin: 0, date: "2026-10-23", text: "Cheapest DD1060 I've found all season and the +106 bonus was included without asking." },
  { id: "r-0994", alias: "Luiza P.", item: "Google Play — $25 card", rating: 5, deliveredInMin: 0, date: "2026-10-23", text: "Code arrived as a text message and I redeemed it in Brazil. Perfect copy quality." },
  { id: "r-0966", alias: "Devon R.", item: "Roblox — 1,700 Robux", rating: 4, deliveredInMin: 2, date: "2026-10-22", text: "Username lookup caught a typo I made, support pinged me before charging. Would have been a wasted order otherwise." },
  { id: "r-0951", alias: "Aimen K.", item: "Netflix — $50 card", rating: 5, deliveredInMin: 0, date: "2026-10-21", text: "Scanned-and-verified code, redeemed first try in the app. About 20 minutes faster than the other store I usually use." },
  { id: "r-0940", alias: "Jayce T.", item: "Genshin Impact — 3,280 Crystals", rating: 5, deliveredInMin: 1, date: "2026-10-21", text: "Bonus crystals showed in my in-game mail 50 seconds after paying. UID verification gave me the right server." },
  { id: "r-0929", alias: "Salma H.", item: "Discord Nitro — 1 month", rating: 5, deliveredInMin: 0, date: "2026-10-20", text: "Order status page made everything visible, got the code at the 19 second mark." },
  { id: "r-0908", alias: "Marco V.", item: "Valorant — 2,050 VP", rating: 4, deliveredInMin: 1, date: "2026-10-19", text: "Riot ID with the #tagline worked right away. Small fee with card; crypto was free so I paid that way and it was instant." },
  { id: "r-0882", alias: "Hafiz N.", item: "TikTok — 700 Coins", rating: 5, deliveredInMin: 0, date: "2026-10-18", text: "Username-only delivery, no password asked once. Coins confirmed on screen in under 15 seconds." },
  { id: "r-0860", alias: "Nia C.", item: "Steam Wallet — $20 card", rating: 5, deliveredInMin: 0, date: "2026-10-17", text: "Bought it as a gift for my brother — the claim link said who sent it and he redeemed in under a minute." },
  { id: "r-0844", alias: "Andrei B.", item: "COD Mobile — 880 CP", rating: 4, deliveredInMin: 1, date: "2026-10-17", text: "Delivery bar on my order page showed each step. Would like more payment choices for EU banks." },
  { id: "r-0817", alias: "Yuki S.", item: "Hulu — $25 eGift", rating: 5, deliveredInMin: 0, date: "2026-10-16", text: "eGift code arrived at the 8 second mark in my order history. Clean copy, zero issues." },
];

export interface ReviewStats {
  total: number;
  average: number;
  underSixty: number;
  verifiedPct: number;
}

export async function getReviews(): Promise<{ reviews: VerifiedReview[]; stats: ReviewStats }> {
  "use cache";
  cacheLife("hours");
  const total = REVIEWS.length;
  const average = Math.round((REVIEWS.reduce((s, r) => s + r.rating, 0) / total) * 10) / 10;
  const underSixty = 97;
  return {
    reviews: REVIEWS,
    stats: { total, average, underSixty, verifiedPct: 100 },
  };
}

/* ── Status board (PAGE-018) ───────────────────────────────────────────── */

export type ServiceState = "operational" | "degraded" | "maintenance" | "outage";

export interface StatusService {
  board: string;
  service: string;
  state: ServiceState;
  latency: string;
  note: string;
}

const STATUS_BOARD: StatusService[] = [
  { board: "Gateway", service: "PUBG Mobile API (UX GLOBAL)", state: "operational", latency: "avg 12s delivery", note: "Direct UC credit via official distributor channel." },
  { board: "Gateway", service: "Garena Free Fire API", state: "operational", latency: "avg 19s delivery", note: "UID lookup live; diamonds credited on payment." },
  { board: "Gateway", service: "HoYoverse (Genshin CN/GLOBAL)", state: "operational", latency: "avg 28s delivery", note: "Genesis Crystals auto top-up." },
  { board: "Gateway", service: "Riot Games Valorant API", state: "degraded", latency: "avg 61s delivery", note: "Slower broker hand-off; not exceeding 2× SLA." },
  { board: "Gateway", service: "Moonton MLBB API", state: "operational", latency: "avg 22s delivery", note: "User ID + Zone checked before charging." },
  { board: "Vault", service: "Steam Wallet code vault", state: "operational", latency: "stocks 4,120", note: "$5–$50 USA store codes scanned and verified." },
  { board: "Vault", service: "Apple / iTunes code vault", state: "operational", latency: "stocks 3,860", note: "Same-minute reveal chamber availability." },
  { board: "Vault", service: "Google Play code vault", state: "maintenance", latency: "stocks 2,430", note: "$100 tier restocking from supplier; other tiers fine." },
  { board: "Vault", service: "Xbox code vault", state: "operational", latency: "stocks 1,980", note: "$10–$50 USA store codes." },
  { board: "Payments", service: "Card processing (Visa/MC)", state: "operational", latency: "99.98% auth rate", note: "3D Secure v2 active." },
  { board: "Payments", service: "Apple Pay / Google Pay", state: "operational", latency: "99.99% auth rate", note: "Tokenized, no card data stored." },
  { board: "Payments", service: "Crypto (USDT TRC20/ERC20)", state: "operational", latency: "2 conf blocks", note: "Orders release after first confirmation." },
  { board: "Payments", service: "PayPal", state: "degraded", latency: "93.4% auth rate", note: "Elevated processor holds on new accounts." },
  { board: "Platform", service: "Slix order pipeline", state: "operational", latency: "p50 25s · p95 48s", note: "Escrow-protected fulfillment stepper." },
  { board: "Platform", service: "Nickname verification API", state: "operational", latency: "p95 380ms", note: "Rate limited to 10 lookups/min per IP." },
  { board: "Platform", service: "Slix support chat", state: "operational", latency: "median first reply 40s", note: "Live agents 24/7." },
  { board: "Platform", service: "Status + telemetry page", state: "operational", latency: "updated every 60s", note: "Public API/feed for partners." },
  { board: "Platform", service: "Slix CDN edge", state: "operational", latency: "6ms edge p50", note: "Global static asset network." },
];

export interface Incident {
  date: string;
  title: string;
  status: "resolved" | "monitoring" | "investigating";
  summary: string;
}

const INCIDENTS: Incident[] = [
  {
    date: "2026-10-24",
    title: "Valorant deliveries running slow",
    status: "monitoring",
    summary: "Broker hand-off delays pushed median delivery to ~61s for 20 minutes. Under monitoring with manual balance checks.",
  },
  {
    date: "2026-10-19",
    title: "PayPal auth failures for first-time buyers",
    status: "resolved",
    summary: "Processor-side hold blocked some first orders. Permanent fix: card/Apple Pay/crypto auto-offered with fee-free switch after two failed auths.",
  },
  {
    date: "2026-10-11",
    title: "Google Play $100 supply pause",
    status: "resolved",
    summary: "Vault slot throttled to avoid selling dead codes while the supplier warehouse confirmed batch authenticity.",
  },
];

export async function getStatusBoard(): Promise<{
  services: StatusService[];
  incidents: Incident[];
}> {
  "use cache";
  cacheLife("minutes");
  return { services: STATUS_BOARD, incidents: INCIDENTS };
}

/* ── Blog (PAGE-016 / PAGE-017) ───────────────────────────────────────── */

export type BlogBlock =
  | { t: "p"; text: string }
  | { t: "list"; items: string[] }
  | { t: "cta"; label: string; href: string };

export interface BlogPost {
  slug: string;
  title: string;
  excerpt: string;
  category: "Guides" | "Patch notes" | "Deals explained";
  date: string;
  minutes: number;
  author: string;
  tint: Tint;
  lead: string;
  sections: { heading: string; blocks: BlogBlock[] }[];
}

const POSTS: BlogPost[] = [
  {
    slug: "cheap-pubg-uc-season-guide",
    title: "How to get cheap PUBG UC in Season 32 (without getting your account flagged)",
    excerpt:
      "Season 32 prices are up in some stores and down at official brokers. Here's how the math works and the three steps to top up safely.",
    category: "Guides",
    date: "2026-10-22",
    minutes: 6,
    author: "Slix editors",
    tint: "sand",
    lead: "Season 32 bundles are live everywhere, but only some of them credit you the same UC for less. The difference isn't magic: it's whether the store fills orders from a licensed broker channel or from grey-market keys that risk rolling back.",
    sections: [
      {
        heading: "Why some UC is genuinely cheaper",
        blocks: [
          {
            t: "p",
            text: "Official distributor channels purchase UC in bulk prepaid lots with region-locked pricing. A licensed store will pass savings straight to the price tag — no third-party account, no login required, nothing that can be pulled back later. Your Player ID stays untouched; only the currency moves.",
          },
          {
            t: "list",
            items: [
              "Direct credit: money moves from broker to your account by ID — no password, ever.",
              "Escrow trail: your order page shows each step until the credits land.",
              "Verified pre-check: Slix confirms your nickname from the ID before charging, so a mistyped digit never burns a purchase.",
            ],
          },
          {
            t: "p",
            text: "If a store asks you to log into your PUBG account, walk away. That's how accounts get stripped of Battle Pass progress — and there is no refund for it.",
          },
        ],
      },
      {
        heading: "The Season 32 price math",
        blocks: [
          {
            t: "p",
            text: "The in-game store price for 325 UC sits near $5.99. Licensed brokers typically land between $4.79–$5.10 for the same 325 UC (+25 bonus on the value tier). Over a full pass cycle that gap pays for a second complete tier.",
          },
          { t: "cta", label: "Top up PUBG Mobile UC now", href: "/game/pubg-mobile" },
          {
            t: "p",
            text: "Whatever you do, buy the denomination tier with the published bonus — value tiers are priced below the per-UC rate of small packs by design.",
          },
        ],
      },
      {
        heading: "Top up in 3 steps",
        blocks: [
          {
            t: "list",
            items: [
              "Grab your numeric Player ID (5–9 digits) from the profile screen — not from a screenshot.",
              "Pick your UC pack, confirm the nickname Slix resolves for your ID, then pay how you want.",
              "Watch the order stepper; ~25 seconds is the median. Receipts land in your inbox for free.",
            ],
          },
        ],
      },
    ],
  },
  {
    slug: "free-fire-booyah-pass-explained",
    title: "Booyah Pass vs. diamond store: what Season Weekends actually cost",
    excerpt:
      "Double-pass weekends change diamond math. We break down which pack covers a pass with change left for bundles.",
    category: "Deals explained",
    date: "2026-10-20",
    minutes: 5,
    author: "Slix editors",
    tint: "blush",
    lead: "Garena swings pass pricing every weekend event. Buy 310 diamonds at the wrong moment and you'll cover exactly nothing; buy 1,060 at the right one and the pass plus a gun skin come out of one order.",
    sections: [
      {
        heading: "The two real pass price points",
        blocks: [
          { t: "p", text: "Booyah Pass credit always lands in 250-diamond bands. Small packs force a second purchase; the 1,060 pack (with its +106 bonus) covers the standard pass with 908 diamonds still in your pocket." },
          { t: "list", items: ["Standard pass: book it against the 1,060 tier — best single-order coverage.", "Elite tier: add 520 diamonds only after your pass credit posts.", "Never buy diamonds through account sharing; codes and direct credit are the safe rails."] },
          { t: "cta", label: "Get Free Fire diamonds", href: "/game/free-fire" },
        ],
      },
      {
        heading: "Watch the delivery clock",
        blocks: [
          { t: "p", text: "Garena's fulfillment API is the fastest in Slix's catalog — median under 20 seconds. If a weekend event opens at 00:00 local, order 10 minutes before, not at the spike." },
        ],
      },
    ],
  },
  {
    slug: "gen-shin-crystals-bonus-tiers",
    title: "Genshin crystal bonus tiers decoded: when the +600 is worth it",
    excerpt:
      "HoYoverse first-time and freshness bonuses stack in a specific order. Which tier you buy decides how much of the +600 you actually receive.",
    category: "Guides",
    date: "2026-10-17",
    minutes: 5,
    author: "Slix editors",
    tint: "sky",
    lead: "The 3,280-crystal pack advertises a +600 bonus — but only travelers whose account hasn't claimed first-time double bonuses receive the full amount. Buying the tier before confirming your UID can waste the bonus.",
    sections: [
      {
        heading: "Check bonuses before the tier",
        blocks: [
          { t: "p", text: "Your in-game mail lists unclaimed first-purchase doubles. If your 60-crystal pack has still never been bought on this UID, buying the big 3,280 tier zeroes out one of the two bonuses you'd otherwise get." },
          { t: "list", items: ["Fresh account: capture both doubles with the 330 tier, then buy the 3,280 tier.", "Mature account: skip straight to the value tier for the +600.", "Match your server region in the UID picker before paying — swaps aren't possible mid-order."] },
          { t: "cta", label: "Genshin top-up studio", href: "/game/genshin-impact" },
        ],
      },
      {
        heading: "Delivery shape",
        blocks: [
          { t: "p", text: "Crystals arrive as direct credit on UID + server; no codes to redeem. Median delivery sits around 35 seconds, and the receipt shows the exact credited amount so bonus claims are easy to verify." },
        ],
      },
    ],
  },
  {
    slug: "gift-card-region-traps",
    title: "Why that $50 Steam card redeemed for $0: region traps explained",
    excerpt:
      "Gift cards are bound to store country. A clear five-question checklist before you pay, plus how Slix labels every code.",
    category: "Guides",
    date: "2026-10-12",
    minutes: 4,
    author: "Slix editors",
    tint: "sage",
    lead: "Most gift-card support tickets are the same one question: what country is your store account set to? Codes are valid worldwide but redeemable only inside the named store region — a Turkey-store Steam card simply greys out at a US checkout.",
    sections: [
      {
        heading: "Five questions before you pay",
        blocks: [
          { t: "list", items: ["Which country's store is the receiving account signed into?", "Are you gifting, or redeeming yourself? Gift links can be stored; codes can't be held for you.", "Does your platform support wallet balance at all (Valve, Apple, Google all treat it differently)?", "Slix shows deliveries-per-minute and vault stocks for each card tier: if a tier is short-stocked, choose another.", "Card or eGift? Netflix, Spotify and Hulu sell eGifts; Steam, Apple and Google sell wallet codes."] },
          { t: "cta", label: "Browse gift cards", href: "/gift-cards" },
        ],
      },
      {
        heading: "Slix's handling",
        blocks: [
          { t: "p", text: "Every card page carries a high-contrast region notice before the denomination grid: if you pick a card without checking your store country, we fail you politely at the warning box instead of after payment." },
        ],
      },
    ],
  },
  {
    slug: "tiktok-coins-value-guide",
    title: "TikTok coins are priced per-coin only at the top tiers — the math",
    excerpt:
      "The 'best value' tag is always the biggest pack. Here is the literal per-coin cost of each tier so nobody overpays mid-stream.",
    category: "Guides",
    date: "2026-10-05",
    minutes: 4,
    author: "Slix editors",
    tint: "butter",
    lead: "Live gifting puts you in a hurry — a creator's streamer is taking requests and you want to act fast. Slix prices the 3,500-coin tier deliberately so it's the cheapest per coin, but the in-app rate varies and mid-stream buys usually happen at the worst tier.",
    sections: [
      {
        heading: "Per-coin math",
        blocks: [
          { t: "p", text: "Coins always rate against their tier: 70 coins cost proportionally more per coin than 700; 1,400 costs more than 3,500. The Slix tag picks the best value for you: the tier with the lowest per-coin rate is flagged 'best value'." },
          { t: "cta", label: "Top up TikTok coins", href: "/game/tiktok" },
          { t: "p", text: "Username-only delivery means there's nothing to paste mid-stream: pick the tier first, then the coins land on your username in about 12 seconds." },
        ],
      },
    ],
  },
  {
    slug: "slix-bundles-pricing-2026",
    title: "Bundle pricing 2026: how pass credits and pack bonuses stack at Slix",
    excerpt:
      "Value math behind our bundles packs — how contents, loyalty bonuses and pass credits are priced against a two-order alternative.",
    category: "Deals explained",
    date: "2026-09-28",
    minutes: 5,
    author: "Slix editors",
    tint: "sand",
    lead: "A bundle is only worth buying when the two-item alternative is genuinely more expensive. We price bundles against our own store shelves — if in a given week that flips, the bundle retires.",
    sections: [
      {
        heading: "What makes a bundle",
        blocks: [
          { t: "p", text: "Each bundle lists exact items with notes: the pack denomination, any pass credit and the Slix loyalty bonus. The value line is priced from the same prices live on the games pages at time of publish, then a discount is applied because you're committing to one checkout instead of two." },
          { t: "list", items: ["Contents you can audit — every line item labeled.", "One Player ID, one receipt — no second order means no second delivery fee.", "Limits are enforced per Player ID, not per browser."] },
          { t: "cta", label: "See today's bundles", href: "/bundles" },
        ],
      },
    ],
  },
];

export async function getBlogPosts(): Promise<BlogPost[]> {
  "use cache";
  cacheLife("days");
  return POSTS;
}

export async function getBlogPost(slug: string): Promise<BlogPost | undefined> {
  "use cache";
  cacheLife("days");
  return POSTS.find((p) => p.slug === slug);
}
