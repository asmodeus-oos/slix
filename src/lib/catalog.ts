/* ── Slix catalog seed (Phase 0 stub; Phase 1 moves this into PostgreSQL) ──
   Prices in USD cents. Every storefront page reads through these helpers
   so the DB swap is a one-file change. DENOMINATIONS mirror the plan's
   supplier SKU triples (_UC120, _DD310, …).                                  */

import { STUDIO_SLUGS } from "./studio-config";

export type Category = "battle-royale" | "moba" | "rpg" | "sandbox" | "social" | "gift-card";

export interface Denomination {
  sku: string;
  label: string;
  /** Currency units received, e.g. 60 UC */
  amount: number;
  unit: string;
  priceCents: number;
  compareAtCents?: number;
  bonus?: string;
  tag?: "hot" | "best value" | "new";
  stock: "in-stock" | "low" | "restocking";
}

export interface CatalogItem {
  slug: string;
  name: string;
  publisher: string;
  category: Category;
  currency: string;
  tint: "sand" | "sage" | "sky" | "blush" | "butter";
  badge?: "Hot" | "New" | "Flash deal";
  rating: number;
  monthlyPlayers: string;
  deliverySeconds: number;
  featured?: boolean;
  idPattern?: string;
  denominations: Denomination[];
}

const d = (
  sku: string,
  label: string,
  amount: number,
  unit: string,
  priceCents: number,
  extra: Partial<Denomination> = {}
): Denomination => ({ sku, label, amount, unit, priceCents, stock: "in-stock", ...extra });

export const GAMES: CatalogItem[] = [
  {
    slug: "pubg-mobile",
    name: "PUBG Mobile",
    publisher: "Tencent / Krafton",
    category: "battle-royale",
    currency: "UC",
    tint: "sand",
    badge: "Hot",
    rating: 4.9,
    monthlyPlayers: "620M+",
    deliverySeconds: 25,
    featured: true,
    idPattern: "Numeric Player ID (5–9 digits)",
    denominations: [
      d("UC060", "60 UC", 60, "UC", 99, { tag: "hot" }),
      d("UC120", "120 UC", 120, "UC", 189),
      d("UC325", "325 UC", 325, "UC", 499, { bonus: "+25 UC bonus", tag: "best value" }),
      d("UC660", "660 UC", 660, "UC", 999),
      d("UC1800", "1,800 UC", 1800, "UC", 2499, { bonus: "+300 UC bonus" }),
      d("UC3850", "3,850 UC", 3850, "UC", 4999),
    ],
  },
  {
    slug: "free-fire",
    name: "Free Fire",
    publisher: "Garena",
    category: "battle-royale",
    currency: "Diamonds",
    tint: "blush",
    badge: "Hot",
    rating: 4.8,
    monthlyPlayers: "500M+",
    deliverySeconds: 20,
    featured: true,
    idPattern: "Numeric Player ID (8–12 digits)",
    denominations: [
      d("DD100", "100 Diamonds", 100, "Diamonds", 99),
      d("DD310", "310 Diamonds", 310, "Diamonds", 289, { tag: "hot" }),
      d("DD520", "520 Diamonds", 520, "Diamonds", 469),
      d("DD1060", "1,060 Diamonds", 1060, "Diamonds", 899, { bonus: "+106 bonus", tag: "best value" }),
      d("DD2180", "2,180 Diamonds", 2180, "Diamonds", 1799),
      d("DD5600", "5,600 Diamonds", 5600, "Diamonds", 4299),
    ],
  },
  {
    slug: "call-of-duty-mobile",
    name: "Call of Duty: Mobile",
    publisher: "Activision / TiMi",
    category: "battle-royale",
    currency: "CP",
    tint: "sky",
    rating: 4.8,
    monthlyPlayers: "180M+",
    deliverySeconds: 30,
    featured: true,
    idPattern: "User UID shown in profile (9–12 digits)",
    denominations: [
      d("CP80", "80 CP", 80, "CP", 99),
      d("CP420", "420 CP", 420, "CP", 499),
      d("CP880", "880 CP", 880, "CP", 999, { tag: "hot" }),
      d("CP2400", "2,400 CP", 2400, "CP", 2499, { tag: "best value" }),
      d("CP5000", "5,000 CP", 5000, "CP", 4999),
    ],
  },
  {
    slug: "mobile-legends",
    name: "Mobile Legends: Bang Bang",
    publisher: "Moonton",
    category: "moba",
    currency: "Diamonds",
    tint: "sage",
    rating: 4.7,
    monthlyPlayers: "120M+",
    deliverySeconds: 22,
    featured: true,
    idPattern: "User ID + Zone ID (e.g. 12345678 (2166))",
    denominations: [
      d("MLBD86", "86 Diamonds", 86, "Diamonds", 149),
      d("MLBD172", "172 Diamonds", 172, "Diamonds", 299),
      d("MLBD706", "706 Diamonds", 706, "Diamonds", 999, { bonus: "+12% bonus" }),
      d("MLBD2195", "2,195 Diamonds", 2195, "Diamonds", 2999, { tag: "best value" }),
    ],
  },
  {
    slug: "genshin-impact",
    name: "Genshin Impact",
    publisher: "HoYoverse",
    category: "rpg",
    currency: "Genesis Crystals",
    tint: "sky",
    badge: "Flash deal",
    rating: 4.9,
    monthlyPlayers: "60M+",
    deliverySeconds: 35,
    featured: true,
    idPattern: "UID (9 digits) + server region",
    denominations: [
      d("GC60", "60 Genesis Crystals", 60, "Crystals", 99),
      d("GC330", "330 Genesis Crystals", 330, "Crystals", 499, { bonus: "+30 bonus" }),
      d("GC1090", "1,090 Genesis Crystals", 1090, "Crystals", 1599),
      d("GC3280", "3,280 Genesis Crystals", 3280, "Crystals", 4999, { bonus: "+600 bonus", tag: "best value" }),
    ],
  },
  {
    slug: "roblox",
    name: "Roblox",
    publisher: "Roblox Corp.",
    category: "sandbox",
    currency: "Robux",
    tint: "butter",
    rating: 4.7,
    monthlyPlayers: "380M+",
    deliverySeconds: 15,
    featured: true,
    idPattern: "Roblox username (exact spelling)",
    denominations: [
      d("RBX80", "80 Robux", 80, "Robux", 99),
      d("RBX400", "400 Robux", 400, "Robux", 499),
      d("RBX800", "800 Robux", 800, "Robux", 999, { tag: "hot" }),
      d("RBX1700", "1,700 Robux", 1700, "Robux", 1999, { tag: "best value" }),
      d("RBX4500", "4,500 Robux", 4500, "Robux", 4999),
    ],
  },
  {
    slug: "tiktok",
    name: "TikTok",
    publisher: "ByteDance",
    category: "social",
    currency: "Coins",
    tint: "blush",
    rating: 4.6,
    monthlyPlayers: "1.6B MAU",
    deliverySeconds: 12,
    idPattern: "TikTok username",
    denominations: [
      d("TTK70", "70 Coins", 70, "Coins", 89),
      d("TTK350", "350 Coins", 350, "Coins", 429),
      d("TTK700", "700 Coins", 700, "Coins", 849, { tag: "hot" }),
      d("TTK1400", "1,400 Coins", 1400, "Coins", 1649),
      d("TTK3500", "3,500 Coins", 3500, "Coins", 3999, { tag: "best value" }),
    ],
  },
  {
    slug: "bigo-live",
    name: "Bigo Live",
    publisher: "Bigo Technology",
    category: "social",
    currency: "Diamonds",
    tint: "sage",
    rating: 4.5,
    monthlyPlayers: "45M MAU",
    deliverySeconds: 18,
    idPattern: "Bigo ID (7–11 digits)",
    denominations: [
      d("BGD60", "60 Diamonds", 60, "Diamonds", 99),
      d("BGD300", "300 Diamonds", 300, "Diamonds", 479),
      d("BGD1000", "1,000 Diamonds", 1000, "Diamonds", 1549),
      d("BGD3900", "3,900 Diamonds", 3900, "Diamonds", 5999),
    ],
  },
  {
    slug: "valorant",
    name: "Valorant",
    publisher: "Riot Games",
    category: "rpg",
    currency: "VP",
    tint: "sky",
    badge: "New",
    rating: 4.8,
    monthlyPlayers: "35M MAU",
    deliverySeconds: 40,
    idPattern: "Riot ID #tagline (e.g. Sova#NA1)",
    denominations: [
      d("VP475", "475 VP", 475, "VP", 499),
      d("VP1000", "1,000 VP", 1000, "VP", 999),
      d("VP2050", "2,050 VP", 2050, "VP", 1999, { bonus: "+20% bonus" }),
      d("VP5350", "5,350 VP", 5350, "VP", 4999, { tag: "best value" }),
    ],
  },
];

export const GIFT_CARDS: CatalogItem[] = [
  {
    slug: "steam-wallet",
    name: "Steam Wallet",
    publisher: "Valve",
    category: "gift-card",
    currency: "USD gift card",
    tint: "sand",
    badge: "Hot",
    rating: 4.9,
    monthlyPlayers: "132M MAU",
    deliverySeconds: 15,
    featured: true,
    denominations: [
      d("STEAM5", "$5 card", 5, "USD", 549),
      d("STEAM10", "$10 card", 10, "USD", 1049, { tag: "hot" }),
      d("STEAM20", "$20 card", 20, "USD", 2069),
      d("STEAM50", "$50 card", 50, "USD", 5099, { tag: "best value" }),
    ],
  },
  {
    slug: "google-play",
    name: "Google Play",
    publisher: "Google",
    category: "gift-card",
    currency: "USD gift card",
    tint: "sage",
    rating: 4.8,
    monthlyPlayers: "—",
    deliverySeconds: 12,
    denominations: [
      d("GP10", "$10 card", 10, "USD", 1069),
      d("GP25", "$25 card", 25, "USD", 2569),
      d("GP50", "$50 card", 50, "USD", 5069, { tag: "hot" }),
      d("GP100", "$100 card", 100, "USD", 9999, { tag: "best value" }),
    ],
  },
  {
    slug: "apple-itunes",
    name: "Apple / iTunes",
    publisher: "Apple",
    category: "gift-card",
    currency: "USD gift card",
    tint: "blush",
    rating: 4.8,
    monthlyPlayers: "—",
    deliverySeconds: 12,
    featured: true,
    denominations: [
      d("APL10", "$10 card", 10, "USD", 1059),
      d("APL25", "$25 card", 25, "USD", 2539),
      d("APL50", "$50 card", 50, "USD", 5019, { tag: "hot" }),
      d("APL100", "$100 card", 100, "USD", 9899, { tag: "best value" }),
    ],
  },
  {
    slug: "xbox",
    name: "Xbox",
    publisher: "Microsoft",
    category: "gift-card",
    currency: "USD gift card",
    tint: "sky",
    rating: 4.7,
    monthlyPlayers: "—",
    deliverySeconds: 18,
    denominations: [
      d("XBX10", "$10 card", 10, "USD", 1079),
      d("XBX25", "$25 card", 25, "USD", 2589),
      d("XBX50", "$50 card", 50, "USD", 5079, { tag: "hot" }),
    ],
  },
  {
    slug: "playstation",
    name: "PlayStation Store",
    publisher: "Sony",
    category: "gift-card",
    currency: "USD gift card",
    tint: "butter",
    rating: 4.7,
    monthlyPlayers: "—",
    deliverySeconds: 20,
    denominations: [
      d("PSN10", "$10 card", 10, "USD", 1089),
      d("PSN25", "$25 card", 25, "USD", 2579),
      d("PSN50", "$50 card", 50, "USD", 5089, { tag: "hot" }),
      d("PSN100", "$100 card", 100, "USD", 9999),
    ],
  },
];

export const STREAMING_APPS: CatalogItem[] = [
  {
    slug: "netflix",
    name: "Netflix",
    publisher: "Netflix, Inc.",
    category: "gift-card",
    currency: "USD gift card",
    tint: "blush",
    rating: 4.8,
    monthlyPlayers: "283M subs",
    deliverySeconds: 14,
    featured: true,
    denominations: [
      d("NFLX25", "$25 card", 25, "USD", 2569),
      d("NFLX50", "$50 card", 50, "USD", 5079, { tag: "hot" }),
      d("NFLX100", "$100 card", 100, "USD", 9999),
    ],
  },
  {
    slug: "spotify",
    name: "Spotify",
    publisher: "Spotify AB",
    category: "gift-card",
    currency: "eGift",
    tint: "sage",
    rating: 4.7,
    monthlyPlayers: "675M MAU",
    deliverySeconds: 10,
    denominations: [
      d("SPOT10", "$10 eGift", 10, "USD", 1049, { tag: "hot" }),
      d("SPOT30", "$30 eGift", 30, "USD", 3059),
      d("SPOT60", "$60 eGift", 60, "USD", 6049),
    ],
  },
  {
    slug: "discord",
    name: "Discord",
    publisher: "Discord Inc.",
    category: "gift-card",
    currency: "Nitro",
    tint: "sky",
    rating: 4.9,
    monthlyPlayers: "200M MAU",
    deliverySeconds: 10,
    featured: true,
    denominations: [
      d("NITRO1M", "Nitro — 1 month", 1, "month", 999, { tag: "hot" }),
      d("NITRO1Y", "Nitro — 12 months", 12, "months", 9999, { tag: "best value" }),
      d("NITROBOOST", "Nitro — Basic 1 month", 1, "month", 299),
    ],
  },
  {
    slug: "hulu",
    name: "Hulu",
    publisher: "Disney/ABC",
    category: "gift-card",
    currency: "eGift",
    tint: "butter",
    rating: 4.6,
    monthlyPlayers: "52M subs",
    deliverySeconds: 16,
    denominations: [
      d("HULU25", "$25 eGift", 25, "USD", 2579),
      d("HULU50", "$50 eGift", 50, "USD", 5099, { tag: "hot" }),
    ],
  },
];

/* ── Helpers ──────────────────────────────────────────────────────────────── */

const ALL: CatalogItem[] = [...GAMES, ...GIFT_CARDS, ...STREAMING_APPS];

export function getGame(slug: string): CatalogItem | undefined {
  return GAMES.find((g) => g.slug === slug);
}

export function getGiftCard(slug: string): CatalogItem | undefined {
  return GIFT_CARDS.find((g) => g.slug === slug);
}

export function getStreamingApp(slug: string): CatalogItem | undefined {
  return STREAMING_APPS.find((g) => g.slug === slug);
}

export function getCatalogItem(slug: string): CatalogItem | undefined {
  return ALL.find((i) => i.slug === slug);
}

export function featuredGames(): CatalogItem[] {
  return GAMES.filter((g) => g.featured);
}

export function denominationsFor(item: CatalogItem): Denomination[] {
  return item.denominations;
}

export function cheapestFor(item: CatalogItem): Denomination | undefined {
  return item.denominations.reduce<Denomination | undefined>(
    (best, cur) => (!best || cur.priceCents < best.priceCents ? cur : best),
    undefined
  );
}

export function hotDeals(): Deal[] {
  return ALL.flatMap((item) =>
    item.denominations
      .filter((deno) => deno.compareAtCents != null || deno.tag === "best value" || deno.tag === "hot")
      .slice(0, 2)
      .map((deno) => ({ item, deno }))
  ).slice(0, 8);
}

export interface Deal {
  item: CatalogItem;
  deno: Denomination;
}

export const CATEGORIES: { slug: Category; label: string; tint?: CatalogItem["tint"] }[] = [
  { slug: "battle-royale", label: "Battle royale", tint: "sand" },
  { slug: "moba", label: "MOBA", tint: "sage" },
  { slug: "rpg", label: "RPG & shooters", tint: "sky" },
  { slug: "sandbox", label: "Sandbox", tint: "butter" },
  { slug: "social", label: "Social & streaming", tint: "blush" },
  { slug: "gift-card", label: "Gift cards", tint: "sand" },
];

/** Contract-safe detail route for a catalog item — mirrors the enumerated
    detail routes: STREAMING_APPS members only have a hub (/streaming-apps);
    GIFT_CARDS have /gift-cards/[slug]; STUDIO_SLUGS have /topup/[slug];
    every other game has /game/[slug]. The link sweep never hits a dead
    detail URL.                                                              */
export function detailHrefOf(item: CatalogItem): string {
  if (STREAMING_APPS.some((s) => s.slug === item.slug)) return "/streaming-apps";
  if (item.category === "gift-card") return `/gift-cards/${item.slug}`;
  if (STUDIO_SLUGS.includes(item.slug)) return `/topup/${item.slug}`;
  return `/game/${item.slug}`;
}
