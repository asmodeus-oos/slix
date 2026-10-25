/* ag-demo — deterministic demo data for the Admin Growth wave (PAGE-144…152).
   Pure data + seeded PRNG so SSR output and client hydration always agree.
   No randomness at render time: every "random" value comes from strSeed(). */

import { GAMES } from "@/lib/catalog";

/* Fixed clock of record for time-gated logic (docs: never compare against
   Date.now() at render — the flag would flip between server and client). */
export const NOW = new Date("2026-10-25T12:00:00Z");

/* ── Deterministic helpers ─────────────────────────────────────────────── */

export function strSeed(input: string): number {
  let h = 2166136261;
  for (let i = 0; i < input.length; i += 1) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

/** Mulberry32-style PRNG seeded by a string. */
export function rand(seedStr: string): () => number {
  let s = strSeed(seedStr) || 1;
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** 60-point heartbeat-style series from a deterministic sine formula. */
export function synthSeries(
  seedStr: string,
  base: number,
  amp: number,
  phase: number,
  drift = 0
): number[] {
  const r = rand(seedStr);
  return Array.from({ length: 60 }, (_, i) =>
    Math.round(base + i * drift + amp * Math.sin((i / 60) * Math.PI * 2 + phase) + (r() - 0.5) * amp * 0.22)
  );
}

export const fmtCents = (c: number): string => `$${(c / 100).toFixed(2)}`;
export const fmtNum = (n: number): string => n.toLocaleString("en-US");

export function timeAgo(min: number | null): string {
  if (min === null) return "—";
  if (min < 1) return "just now";
  if (min < 60) return `${min}m ago`;
  if (min < 60 * 24) return `${Math.floor(min / 60)}h ago`;
  return `${Math.floor(min / (60 * 24))}d ago`;
}

/* ── PAGE-144 · Banners ────────────────────────────────────────────────── */

export type Tint = "sand" | "sage" | "sky" | "blush" | "butter";

export interface Banner {
  id: string;
  title: string;
  subtitle: string;
  cta: string;
  href: string;
  placement: "Storefront billboard" | "Mobile promo" | "Gift-card strip" | "Checkout upsell";
  tint: Tint;
  enabled: boolean;
}

export const BANNERS: Banner[] = [
  {
    id: "bb-01",
    title: "Season 32 drops with Double UC",
    subtitle: "Stack bonus UC on every PUBG Mobile pack all week.",
    cta: "Top up PUBG UC",
    href: "/topup/pubg-mobile",
    placement: "Storefront billboard",
    tint: "sand",
    enabled: true,
  },
  {
    id: "bb-02",
    title: "Free Fire V-Day Gala",
    subtitle: "Classic diamonds at knockout prices, one tap delivery.",
    cta: "Recharge diamonds",
    href: "/topup/free-fire",
    placement: "Mobile promo",
    tint: "blush",
    enabled: true,
  },
  {
    id: "bb-03",
    title: "First top-up bonus",
    subtitle: "New players get an instant 10% wallet credit on checkout.",
    cta: "See the deals",
    href: "/deals",
    placement: "Storefront billboard",
    tint: "butter",
    enabled: true,
  },
  {
    id: "bb-04",
    title: "Steam cards in 60 seconds",
    subtitle: "Every denomination from $5 to $200, codes revealed in-app.",
    cta: "Browse Steam cards",
    href: "/gift-cards/steam-wallet",
    placement: "Gift-card strip",
    tint: "sky",
    enabled: false,
  },
  {
    id: "bb-05",
    title: "Genshin Blessing top-up",
    subtitle: "Genesis Crystals with the blessing bonus rate.",
    cta: "Top up Genshin",
    href: "/topup/genshin-impact",
    placement: "Mobile promo",
    tint: "sage",
    enabled: true,
  },
  {
    id: "bb-06",
    title: "MLBB Starlight drop",
    subtitle: "Starlight Member passes, restock alert list open.",
    cta: "Recharge MLBB",
    href: "/topup/mobile-legends",
    placement: "Storefront billboard",
    tint: "sky",
    enabled: false,
  },
  {
    id: "bb-07",
    title: "Refer a friend, split the love",
    subtitle: "$2 wallet credit for you and your squadmate.",
    cta: "Open referrals",
    href: "/account/referrals",
    placement: "Checkout upsell",
    tint: "butter",
    enabled: false,
  },
];

/* ── PAGE-145 · Campaigns ──────────────────────────────────────────────── */

export interface CampaignDelta {
  game: string; // catalog slug
  pct: number; // negative = discount off list price
}

export interface Campaign {
  id: string;
  name: string;
  blurb: string;
  startsAt: string; // ISO
  endsAt: string; // ISO
  countdown: boolean;
  deltas: CampaignDelta[];
}

export const CAMPAIGNS: Campaign[] = [
  {
    id: "cf-01",
    name: "Black Friday Gaming Fest",
    blurb: "Sitewide price ladders with hourly lightning drops on the top 8 SKUs.",
    startsAt: "2026-11-20T00:00:00Z",
    endsAt: "2026-11-30T23:59:00Z",
    countdown: true,
    deltas: [
      { game: "pubg-mobile", pct: -15 },
      { game: "free-fire", pct: -12 },
      { game: "genshin-impact", pct: -10 },
      { game: "call-of-duty-mobile", pct: -14 },
    ],
  },
  {
    id: "cf-02",
    name: "Royale Pass Release Week",
    blurb: "Countdown banner on home + studio pages; RP bundles pre-discounted.",
    startsAt: "2026-10-20T08:00:00Z",
    endsAt: "2026-10-27T08:00:00Z",
    countdown: true,
    deltas: [
      { game: "pubg-mobile", pct: -10 },
      { game: "call-of-duty-mobile", pct: -8 },
    ],
  },
  {
    id: "cf-03",
    name: "Double Diamonds Weekend",
    blurb: "Free Fire flash sale — banners rotate every 2h until close.",
    startsAt: "2026-10-24T00:00:00Z",
    endsAt: "2026-10-25T23:59:00Z",
    countdown: true,
    deltas: [{ game: "free-fire", pct: -18 }],
  },
  {
    id: "cf-04",
    name: "Midweek Robux Rescue",
    blurb: "Short-haul discount to flatten the weekday trough.",
    startsAt: "2026-10-21T00:00:00Z",
    endsAt: "2026-10-26T23:59:00Z",
    countdown: false,
    deltas: [{ game: "roblox", pct: -5 }],
  },
  {
    id: "cf-05",
    name: "Steam Wishlist Festival",
    blurb: "Steam gift-card promos paired with the Valve autumn sale window.",
    startsAt: "2026-09-18T00:00:00Z",
    endsAt: "2026-09-28T23:59:00Z",
    countdown: true,
    deltas: [{ game: "steam-wallet", pct: -7 }],
  },
  {
    id: "cf-06",
    name: "Gacha Lunar Reroll",
    blurb: "Genshin & MLBB lunar banner rerun with boosted denominations.",
    startsAt: "2026-12-01T00:00:00Z",
    endsAt: "2026-12-07T23:59:00Z",
    countdown: true,
    deltas: [
      { game: "genshin-impact", pct: -9 },
      { game: "mobile-legends", pct: -9 },
    ],
  },
];

export type CampaignState = "running" | "scheduled" | "ended";

export function campaignState(startsAt: string, endsAt: string): CampaignState {
  const s = new Date(startsAt);
  const e = new Date(endsAt);
  if (NOW < s) return "scheduled";
  if (NOW > e) return "ended";
  return "running";
}

export function countdownLabel(endsAt: string): string {
  const ms = new Date(endsAt).getTime() - NOW.getTime();
  if (ms <= 0) return "Ended";
  const d = Math.floor(ms / 86_400_000);
  const h = Math.floor((ms % 86_400_000) / 3_600_000);
  const m = Math.floor((ms % 3_600_000) / 60_000);
  return d >= 1 ? `${d}d ${h}h ${m}m` : `${h}h ${m}m`;
}

export const GAME_LABELS: Record<string, string> = Object.fromEntries(
  GAMES.map((g) => [g.slug, g.name])
);

/* ── PAGE-146 · Coupons ────────────────────────────────────────────────── */

export interface Coupon {
  id: string;
  code: string;
  kind: "percent" | "fixed";
  value: number; // percent (1–99) or cents
  minSpendCents: number;
  maxRedemptions: number;
  redeemed: number;
  games: string[]; // empty = all games
  active: boolean;
  expiresAt: string;
}

export const COUPONS: Coupon[] = [
  {
    id: "cp-01",
    code: "SLIX10",
    kind: "percent",
    value: 10,
    minSpendCents: 1000,
    maxRedemptions: 5000,
    redeemed: 2184,
    games: [],
    active: true,
    expiresAt: "2026-11-30T23:59:00Z",
  },
  {
    id: "cp-02",
    code: "UCVIDA5",
    kind: "fixed",
    value: 500,
    minSpendCents: 2500,
    maxRedemptions: 2000,
    redeemed: 903,
    games: ["pubg-mobile"],
    active: true,
    expiresAt: "2026-11-15T23:59:00Z",
  },
  {
    id: "cp-03",
    code: "GHOST42",
    kind: "percent",
    value: 42,
    minSpendCents: 3000,
    maxRedemptions: 999,
    redeemed: 971,
    games: ["genshin-impact"],
    active: false,
    expiresAt: "2026-10-31T23:59:00Z",
  },
  {
    id: "cp-04",
    code: "FIREUP8",
    kind: "fixed",
    value: 800,
    minSpendCents: 1500,
    maxRedemptions: 1000,
    redeemed: 240,
    games: ["free-fire"],
    active: true,
    expiresAt: "2026-11-08T23:59:00Z",
  },
  {
    id: "cp-05",
    code: "STEAM3",
    kind: "percent",
    value: 3,
    minSpendCents: 2000,
    maxRedemptions: 10000,
    redeemed: 5601,
    games: ["steam-wallet", "google-play", "apple-itunes"],
    active: true,
    expiresAt: "2026-12-31T23:59:00Z",
  },
  {
    id: "cp-06",
    code: "WELCOME15",
    kind: "percent",
    value: 15,
    minSpendCents: 500,
    maxRedemptions: 1,
    redeemed: 0,
    games: [],
    active: true,
    expiresAt: "2026-12-31T23:59:00Z",
  },
];

export const CODE_WORDS = [
  "NOVA",
  "PULSE",
  "ONYX",
  "VIVID",
  "ZEST",
  "BURST",
  "JADE",
  "ECHO",
  "FLUX",
  "MOCHI",
  "RUSH",
  "CINDER",
];

/** Deterministic pseudo-random code from a seed string. */
export function makeCode(seedStr: string, prefix: string): string {
  const r = rand(seedStr);
  const word = CODE_WORDS[Math.floor(r() * CODE_WORDS.length)];
  const n = String(10 + Math.floor(r() * 89));
  const tail = strSeed(seedStr).toString(36).slice(0, 2).toUpperCase();
  return `${(prefix || "SLIX").toUpperCase()}-${word}${n}${tail}`;
}

/* ── PAGE-147 · Affiliates ─────────────────────────────────────────────── */

export interface AffiliateTier {
  game: string;
  pct: number;
}

export interface Affiliate {
  id: string;
  handle: string;
  name: string;
  joinedAt: string;
  status: "approved" | "pending" | "paused";
  monthlyReferrals: number;
  earnedCents: number;
  tiers: AffiliateTier[];
}

export const AFFILIATES: Affiliate[] = [
  {
    id: "af-01",
    handle: "@ucguideplaya",
    name: "Andre Cardoso",
    joinedAt: "2026-04-11",
    status: "approved",
    monthlyReferrals: 1284,
    earnedCents: 74210,
    tiers: [
      { game: "pubg-mobile", pct: 5 },
      { game: "free-fire", pct: 4 },
    ],
  },
  {
    id: "af-02",
    handle: "@gachawhale",
    name: "Mira Zhang",
    joinedAt: "2026-02-27",
    status: "approved",
    monthlyReferrals: 917,
    earnedCents: 59880,
    tiers: [{ game: "genshin-impact", pct: 4 }],
  },
  {
    id: "af-03",
    handle: "@steamdealsdn",
    name: "Nikolaj Dahl",
    joinedAt: "2026-05-30",
    status: "approved",
    monthlyReferrals: 630,
    earnedCents: 24510,
    tiers: [{ game: "steam-wallet", pct: 3 }],
  },
  {
    id: "af-04",
    handle: "@mlbotaku",
    name: "Sakura Ito",
    joinedAt: "2026-07-19",
    status: "approved",
    monthlyReferrals: 512,
    earnedCents: 28340,
    tiers: [{ game: "mobile-legends", pct: 6 }],
  },
  {
    id: "af-05",
    handle: "@roblox_creator_mia",
    name: "Mia Okafor",
    joinedAt: "2026-08-09",
    status: "approved",
    monthlyReferrals: 400,
    earnedCents: 17600,
    tiers: [{ game: "roblox", pct: 5 }],
  },
  {
    id: "af-06",
    handle: "@ffresident",
    name: "Bruno Salcedo",
    joinedAt: "2026-09-14",
    status: "pending",
    monthlyReferrals: 0,
    earnedCents: 0,
    tiers: [{ game: "free-fire", pct: 4 }],
  },
  {
    id: "af-07",
    handle: "@bigodescontos",
    name: "Rafael Matos",
    joinedAt: "2026-09-22",
    status: "pending",
    monthlyReferrals: 0,
    earnedCents: 0,
    tiers: [{ game: "bigo-live", pct: 7 }],
  },
  {
    id: "af-08",
    handle: "@streamwatcher",
    name: "Emily Vance",
    joinedAt: "2026-06-04",
    status: "paused",
    monthlyReferrals: 0,
    earnedCents: 9980,
    tiers: [{ game: "netflix", pct: 3 }],
  },
];

export interface PayoutRow {
  id: string;
  handle: string;
  period: string;
  amountCents: number;
  state: "awaiting" | "approved" | "held";
  reason?: string;
}

export const PAYOUT_QUEUE: PayoutRow[] = [
  {
    id: "po-01",
    handle: "@ucguideplaya",
    period: "Sep 2026",
    amountCents: 74210,
    state: "awaiting",
  },
  {
    id: "po-02",
    handle: "@gachawhale",
    period: "Sep 2026",
    amountCents: 59880,
    state: "awaiting",
  },
  {
    id: "po-03",
    handle: "@steamdealsdn",
    period: "Sep 2026",
    amountCents: 24510,
    state: "awaiting",
  },
  {
    id: "po-04",
    handle: "@mlbotaku",
    period: "Sep 2026",
    amountCents: 28340,
    state: "awaiting",
  },
  {
    id: "po-05",
    handle: "@roblox_creator_mia",
    period: "Sep 2026",
    amountCents: 17600,
    state: "awaiting",
  },
  {
    id: "po-06",
    handle: "@streamwatcher",
    period: "Aug 2026",
    amountCents: 9980,
    state: "held",
    reason: "Tax profile re-validation outstanding (W-8BEN).",
  },
  {
    id: "po-07",
    handle: "@nofiltergg",
    period: "Jul 2026",
    amountCents: 41200,
    state: "approved",
  },
];

/* ── PAGE-148 · Message templates ──────────────────────────────────────── */

export type Channel = "email" | "sms" | "whatsapp" | "push";

export const CHANNELS: { key: Channel; label: string; note: string }[] = [
  { key: "email", label: "Email", note: "HTML + plain text · SMTP via notifications.email queue" },
  { key: "sms", label: "SMS", note: "160-char segments · SMS gateway · DTwG-redact codes" },
  { key: "whatsapp", label: "WhatsApp", note: "Pre-approved templates · 24h session rules" },
  { key: "push", label: "Web push", note: "VAPID · silent default, customer opt-in" },
];

export interface MessageTemplate {
  id: string;
  channel: Channel;
  key: string; // machine key, e.g. order_confirm
  label: string;
  subject: string;
  body: string;
}

export const TEMPLATES: MessageTemplate[] = [
  {
    id: "tp-01",
    channel: "email",
    key: "order_confirm",
    label: "Order confirmed",
    subject: "Your {{order_number}} is on the way — {{game_name}}",
    body:
      "Hi {{first_name}}!\n\nWe've confirmed your purchase for {{sku_label}} ({{amount}}). Voucher delivery usually takes under two minutes — we'll email you the instant it lands.\n\nTrack it any time: {{support_url}}\n\n— The Slix crew",
  },
  {
    id: "tp-02",
    channel: "email",
    key: "otp_login",
    label: "Login OTP",
    subject: "{{otp_code}} is your Slix sign-in code",
    body:
      "Your one-time code is {{otp_code}}.\nIt expires in 10 minutes ({{expires_at}}). Never share this code — the Slix team will never ask for it.",
  },
  {
    id: "tp-03",
    channel: "email",
    key: "promo_blast",
    label: "Promo blast",
    subject: "⚡ {{game_name}} flash deal — ends {{expires_at}}",
    body:
      "{{first_name}}, your top-up window is open: {{game_name}} at a limited-time rate.\n\nUse code {{code_value}} at checkout. This drop ends {{expires_at}} — no rain checks.",
  },
  {
    id: "tp-04",
    channel: "sms",
    key: "otp",
    label: "OTP code",
    subject: "",
    body: "Slix: {{otp_code}} is your verification code. Expires {{expires_at}}. Don't share it.",
  },
  {
    id: "tp-05",
    channel: "sms",
    key: "order_ready",
    label: "Order ready",
    subject: "",
    body: "Slix: {{order_number}} delivered! Your {{game_name}} code is in your account. Enjoy!",
  },
  {
    id: "tp-06",
    channel: "sms",
    key: "delivery_failure",
    label: "Delivery issue",
    subject: "",
    body: "Slix: we couldn't deliver {{order_number}} yet. Our team is on it — updates at {{support_url}}.",
  },
  {
    id: "tp-07",
    channel: "whatsapp",
    key: "order_confirm",
    label: "Order confirmed",
    subject: "",
    body:
      "Hi {{first_name}} 👋\nOrder {{order_number}} confirmed: {{sku_label}} for {{game_name}}.\nWe'll ping you here the second your code is ready.",
  },
  {
    id: "tp-08",
    channel: "whatsapp",
    key: "code_reveal",
    label: "Code delivered",
    subject: "",
    body:
      "Your {{game_name}} code is live! Reveal it here: {{support_url}}\nOrder {{order_number}} · {{amount}}",
  },
  {
    id: "tp-09",
    channel: "whatsapp",
    key: "support_reply",
    label: "Support reply",
    subject: "",
    body: "Agente replied to ticket on {{order_number}}: check the thread at {{support_url}}",
  },
  {
    id: "tp-10",
    channel: "push",
    key: "order_delivered",
    label: "Order delivered",
    subject: "{{game_name}} code delivered 🎉",
    body: "Tap to reveal your code for order {{order_number}}.",
  },
  {
    id: "tp-11",
    channel: "push",
    key: "price_drop_watch",
    label: "Watched price drop",
    subject: "{{game_name}} just dropped to {{amount}}",
    body: "Your watchlist item moved. Grab it before the window closes {{expires_at}}.",
  },
  {
    id: "tp-12",
    channel: "push",
    key: "flash_sale_start",
    label: "Flash sale start",
    subject: "Flash sale live: {{game_name}}",
    body: "2 hours only. Ends {{expires_at}} — don't sleep on it.",
  },
];

export const MERGE_TAGS = [
  "first_name",
  "order_number",
  "game_name",
  "sku_label",
  "amount",
  "code_value",
  "otp_code",
  "expires_at",
  "support_url",
];

/* ── PAGE-149 · SEO manager ────────────────────────────────────────────── */

export interface SitemapSection {
  path: string;
  label: string;
  urls: number;
  enabled: boolean;
  lastBuildMin: number;
}

export const SITEMAP_SECTIONS: SitemapSection[] = [
  { path: "/", label: "Storefront home", urls: 1, enabled: true, lastBuildMin: 38 },
  { path: "/games", label: "Game catalogue index", urls: 1, enabled: true, lastBuildMin: 38 },
  { path: "/game/[slug]", label: "Game detail pages", urls: 24, enabled: true, lastBuildMin: 38 },
  { path: "/topup/[slug]", label: "Top-up studios", urls: 8, enabled: true, lastBuildMin: 38 },
  { path: "/gift-cards/[slug]", label: "Gift-card detail", urls: 12, enabled: true, lastBuildMin: 112 },
  { path: "/blog/[slug]", label: "Blog posts", urls: 41, enabled: true, lastBuildMin: 205 },
  { path: "/deals", label: "Deals hub", urls: 1, enabled: true, lastBuildMin: 38 },
  { path: "/category/[slug]", label: "Category shells", urls: 6, enabled: false, lastBuildMin: 1440 },
];

export interface GameMeta {
  slug: string;
  title: string;
  description: string;
  ogImage: string;
  jsonLd: boolean;
  currency: string;
  tint: Tint;
}

const BASE_GAME_SLUGS = [
  "pubg-mobile",
  "free-fire",
  "call-of-duty-mobile",
  "mobile-legends",
  "genshin-impact",
  "roblox",
  "tiktok",
  "steam-wallet",
];

export const GAME_META: GameMeta[] = BASE_GAME_SLUGS.map((slug) => {
  const r = rand(`seo-${slug}`);
  const g = GAMES.find((x) => x.slug === slug);
  const currency = g?.currency ?? "credits";
  return {
    slug,
    title: `${g?.name ?? slug} ${currency} top-up — instant delivery | Slix`,
    description: `Recharge ${g?.name ?? slug} ${currency} at Slix. Official supply, foil-proof codes, ${
      Math.floor(r() * 6) + 1
    } beat global average delivery.`,
    ogImage: `/og/${slug}.png`,
    jsonLd: r() > 0.25,
    currency,
    tint: (g?.tint ?? "sand") as Tint,
  };
});

export const SEO_GLOBAL = {
  siteTitle: "Slix — Game top-ups, diamonds UC & gift cards",
  titleTemplate: "%page | Slix",
  fallbackOg: "/og/default.png",
  canonicalBase: "https://slix.gg",
};

/* ── PAGE-150 · Team ───────────────────────────────────────────────────── */

export type Role =
  | "SUPER_ADMIN"
  | "OPS_LEAD"
  | "FINANCE_DIRECTOR"
  | "MARKETING_LEAD"
  | "DEVOPS_ENGINEER"
  | "SUPPORT_LEAD";

export const ROLE_LABEL: Record<Role, string> = {
  SUPER_ADMIN: "Super admin",
  OPS_LEAD: "Ops lead",
  FINANCE_DIRECTOR: "Finance director",
  MARKETING_LEAD: "Marketing lead",
  DEVOPS_ENGINEER: "DevOps engineer",
  SUPPORT_LEAD: "Support lead",
};

export interface Staff {
  id: string;
  name: string;
  email: string;
  role: Role;
  twofa: boolean;
  lastActiveMin: number | null;
  status: "active" | "invited" | "suspended";
}

export const STAFF: Staff[] = [
  { id: "st-01", name: "Amara Diallo", email: "amara@slix.gg", role: "SUPER_ADMIN", twofa: true, lastActiveMin: 1, status: "active" },
  { id: "st-02", name: "Kenji Watanabe", email: "kenji@slix.gg", role: "DEVOPS_ENGINEER", twofa: true, lastActiveMin: 3, status: "active" },
  { id: "st-03", name: "Priya Raghavan", email: "priya@slix.gg", role: "FINANCE_DIRECTOR", twofa: true, lastActiveMin: 12, status: "active" },
  { id: "st-04", name: "Luca Moretti", email: "luca@slix.gg", role: "MARKETING_LEAD", twofa: true, lastActiveMin: 46, status: "active" },
  { id: "st-05", name: "Mikael Andersen", email: "mikael@slix.gg", role: "OPS_LEAD", twofa: false, lastActiveMin: 29, status: "active" },
  { id: "st-06", name: "Sofia Estevez", email: "sofia@slix.gg", role: "SUPPORT_LEAD", twofa: true, lastActiveMin: 128, status: "active" },
  { id: "st-07", name: "Dana Whitfield", email: "dana@slix.gg", role: "SUPPORT_LEAD", twofa: true, lastActiveMin: 4320, status: "suspended" },
  { id: "st-08", name: "Rina Suzuki", email: "rina@slix.gg", role: "OPS_LEAD", twofa: true, lastActiveMin: 365, status: "active" },
  { id: "st-09", name: "Jonah Park", email: "jonah@slix.gg", role: "MARKETING_LEAD", twofa: false, lastActiveMin: null, status: "invited" },
];

export const ROLE_SUMMARY: { role: Role; blurb: string }[] = [
  { role: "SUPER_ADMIN", blurb: "Full control, break-glass, team & permission matrix. 2FA is always mandatory." },
  { role: "OPS_LEAD", blurb: "Orders, fulfillment queue, overrides, inventory ops." },
  { role: "FINANCE_DIRECTOR", blurb: "Ledger reads & adjustments, gateways, payouts, tax." },
  { role: "MARKETING_LEAD", blurb: "Campaigns, banners, coupons, affiliates, SEM & CMS." },
  { role: "DEVOPS_ENGINEER", blurb: "Telemetry, queues, circuit breakers, deployments." },
  { role: "SUPPORT_LEAD", blurb: "Tickets, disputes, CSAT, order lookups." },
];

/* ── PAGE-151 · Permission matrix ──────────────────────────────────────── */

export const ROLES: Role[] = [
  "SUPER_ADMIN",
  "OPS_LEAD",
  "FINANCE_DIRECTOR",
  "MARKETING_LEAD",
  "DEVOPS_ENGINEER",
  "SUPPORT_LEAD",
];

export interface PermGroup {
  domain: string;
  perms: { key: string; label: string }[];
}

export const PERM_GROUPS: PermGroup[] = [
  {
    domain: "orders",
    perms: [
      { key: "orders:read", label: "Read orders" },
      { key: "orders:refund", label: "Issue refunds" },
      { key: "orders:override_fulfillment", label: "Override fulfillment" },
      { key: "orders:batch_actions", label: "Batch actions" },
    ],
  },
  {
    domain: "catalog",
    perms: [
      { key: "catalog:read", label: "Read catalog" },
      { key: "catalog:edit", label: "Edit catalog" },
      { key: "catalog:publish", label: "Publish changes" },
    ],
  },
  {
    domain: "vault",
    perms: [
      { key: "vault:upload", label: "Upload vouchers" },
      { key: "vault:view_codes", label: "View voucher codes" },
      { key: "vault:quarantine", label: "Quarantine vouchers" },
    ],
  },
  {
    domain: "finance",
    perms: [
      { key: "finance:read", label: "Read finance" },
      { key: "finance:adjust_ledger", label: "Adjust ledger" },
      { key: "finance:approve_payouts", label: "Approve payouts" },
    ],
  },
  {
    domain: "fraud",
    perms: [
      { key: "fraud:review", label: "Review cases" },
      { key: "fraud:blacklist", label: "Blacklist actors" },
    ],
  },
  {
    domain: "cms",
    perms: [
      { key: "cms:banners", label: "Manage banners" },
      { key: "cms:marketing", label: "Manage marketing" },
      { key: "cms:seo", label: "Manage SEO" },
    ],
  },
  {
    domain: "system",
    perms: [
      { key: "system:team", label: "Manage team" },
      { key: "system:permissions", label: "Edit permission matrix" },
      { key: "system:telemetry", label: "View telemetry" },
      { key: "system:audit_export", label: "Export audit logs" },
    ],
  },
];

export const ALL_PERMS: string[] = PERM_GROUPS.flatMap((g) => g.perms.map((p) => p.key));

export const HIGH_RISK: Set<string> = new Set([
  "vault:view_codes",
  "finance:adjust_ledger",
  "system:permissions",
]);

/** Initial truth per perm × role.SUPER_ADMIN is always true (locked). */
export const MATRIX_SEED: Record<string, Partial<Record<Role, boolean>>> = {
  "orders:read": { OPS_LEAD: true, FINANCE_DIRECTOR: true, MARKETING_LEAD: true, DEVOPS_ENGINEER: false, SUPPORT_LEAD: true },
  "orders:refund": { OPS_LEAD: true, FINANCE_DIRECTOR: true, SUPPORT_LEAD: false },
  "orders:override_fulfillment": { OPS_LEAD: true },
  "orders:batch_actions": { OPS_LEAD: true },
  "catalog:read": { OPS_LEAD: true, FINANCE_DIRECTOR: true, MARKETING_LEAD: true, DEVOPS_ENGINEER: false, SUPPORT_LEAD: true },
  "catalog:edit": { MARKETING_LEAD: true },
  "catalog:publish": { MARKETING_LEAD: true },
  "vault:upload": { OPS_LEAD: true },
  "vault:view_codes": { DEVOPS_ENGINEER: true },
  "vault:quarantine": { OPS_LEAD: true },
  "finance:read": { FINANCE_DIRECTOR: true, OPS_LEAD: true },
  "finance:adjust_ledger": {},
  "finance:approve_payouts": { FINANCE_DIRECTOR: true },
  "fraud:review": { OPS_LEAD: true, SUPPORT_LEAD: true },
  "fraud:blacklist": { OPS_LEAD: true },
  "cms:banners": { MARKETING_LEAD: true },
  "cms:marketing": { MARKETING_LEAD: true },
  "cms:seo": { MARKETING_LEAD: true },
  "system:team": {},
  "system:permissions": {},
  "system:telemetry": { DEVOPS_ENGINEER: true, OPS_LEAD: true },
  "system:audit_export": { DEVOPS_ENGINEER: true, FINANCE_DIRECTOR: true },
};

/* ── PAGE-152 · Telemetry ──────────────────────────────────────────────── */

export interface QueueRow {
  name: string;
  backlog: number;
  inFlight: number;
  workers: number;
  heartbeatSec: number | null;
  lagSec: number;
}

export const QUEUES: QueueRow[] = [
  { name: "fulfillment.digitals", backlog: 214, inFlight: 12, workers: 8, heartbeatSec: 4, lagSec: 6 },
  { name: "fulfillment.giftcards", backlog: 61, inFlight: 4, workers: 3, heartbeatSec: 6, lagSec: 9 },
  { name: "ledger.posting", backlog: 38, inFlight: 6, workers: 4, heartbeatSec: 3, lagSec: 2 },
  { name: "notifications.email", backlog: 1250, inFlight: 9, workers: 4, heartbeatSec: 41, lagSec: 83 },
  { name: "notifications.push", backlog: 96, inFlight: 3, workers: 2, heartbeatSec: 5, lagSec: 7 },
  { name: "fraud.recheck", backlog: 17, inFlight: 2, workers: 2, heartbeatSec: 8, lagSec: 12 },
  { name: "notifications.sms", backlog: 240, inFlight: 0, workers: 0, heartbeatSec: null, lagSec: 415 },
];

export function heartbeatState(q: QueueRow): "ok" | "warn" | "danger" {
  if (q.workers === 0 && q.backlog > 0) return "danger";
  if ((q.heartbeatSec ?? 999) > 30 || q.lagSec > 60) return "warn";
  return "ok";
}

export interface Incident {
  id: string;
  at: string;
  minutesAgo: number;
  severity: "ok" | "warn" | "danger";
  state: "resolved" | "monitoring";
  issue: string;
}

export const INCIDENTS: Incident[] = [
  {
    id: "in-01",
    at: "2026-10-25T09:41Z",
    minutesAgo: 139,
    severity: "danger",
    state: "monitoring",
    issue: "notifications.sms worker pool OOM — scaled back, backlog draining at 2 tickets/s",
  },
  {
    id: "in-02",
    at: "2026-10-24T18:12Z",
    minutesAgo: 1068,
    severity: "warn",
    state: "resolved",
    issue: "Redis failover during nightly snapshot — 2 brief timeouts on session reads",
  },
  {
    id: "in-03",
    at: "2026-10-23T07:55Z",
    minutesAgo: 1986,
    severity: "warn",
    state: "resolved",
    issue: "p99 spike on /api/catalog during supplier failover walk (SandboxGateway route)",
  },
  {
    id: "in-04",
    at: "2026-10-21T11:20Z",
    minutesAgo: 5881,
    severity: "ok",
    state: "resolved",
    issue: "Migration 0043 vouchers_issuer_idx created CONCURRENTLY (no downtime)",
  },
];

export interface TelemetryStat {
  id: string;
  label: string;
  value: string;
  sub: string;
  series: number[];
  tone: "ok" | "warn" | "danger" | "accent";
}

export const TELEMETRY_STATS: TelemetryStat[] = [
  {
    id: "pg",
    label: "PostgreSQL pool",
    value: "34 in-use / 22 idle",
    sub: "max 100 · 0 waiting",
    series: synthSeries("pg-pool", 30, 9, 0.4, 0.06),
    tone: "ok",
  },
  {
    id: "redis",
    label: "Redis memory",
    value: "843 MB",
    sub: "of 2,048 MB · 41% pressure",
    series: synthSeries("redis-mem", 810, 42, 1.2, 0.5),
    tone: "accent",
  },
  {
    id: "bullmq",
    label: "BullMQ backlog",
    value: fmtNum(QUEUES.reduce((s, q) => s + q.backlog, 0)),
    sub: "across 7 queues · notifications.sms stalling",
    series: synthSeries("bull-backlog", 420, 140, 2.4, 1.4),
    tone: "warn",
  },
  {
    id: "p99",
    label: "API p99",
    value: "189 ms",
    sub: "edge→db · budget 250 ms",
    series: synthSeries("api-p99", 170, 34, 3.1, 0.2),
    tone: "ok",
  },
];
