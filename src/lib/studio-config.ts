/* ── Top-Up Studio config (pure data → safe to import in client components) ──
   Per-game validation fields, server/region switches and add-on cards for
   pages 023–030. Regexes mirror the task spec:
   pubg/free-fire/cod/bigo numeric 5–12 digits · mlbb "ID (zone)" ·
   genshin 9-digit UID · roblox/tiktok usernames 3–20 chars.               */

export interface IdField {
  key: "id" | "zone";
  label: string;
  placeholder: string;
  inputMode: "numeric" | "text";
  /** String pattern — RegExp instances cannot cross the server→client boundary. */
  pattern: string;
  maxLen: number;
  error: string;
  hint: string;
}

export interface StudioServer {
  value: string;
  label: string;
  hint?: string;
}

export interface StudioAddon {
  id: string;
  label: string;
  description: string;
  priceCents: number;
}

export interface StudioConfig {
  idFields: IdField[];
  servers?: StudioServer[];
  serverLabel?: string;
  regions?: string[];
  showLevel?: boolean;
  addons?: StudioAddon[];
  addonHeading?: string;
}

interface StudioConfigMap {
  [slug: string]: StudioConfig | undefined;
}

export const NUMERIC_FIELD: IdField = {
  key: "id",
  label: "Player ID",
  placeholder: "e.g. 523417896",
  inputMode: "numeric",
  pattern: "^\\d{5,12}$",
  maxLen: 12,
  error: "Player IDs are 5–12 digits — copy it from your in-game profile screen.",
  hint: "Shown in the game's profile / account screen",
};

const GENSIMPACT_FIELD: IdField = {
  key: "id",
  label: "UID",
  placeholder: "e.g. 704928155",
  inputMode: "numeric",
  pattern: "^\\d{9}$",
  maxLen: 9,
  error: "Genshin UIDs are exactly 9 digits — you'll find it in your friends list.",
  hint: "Friends list → your card → UID at the bottom",
};

const USERNAME_FIELD: IdField = {
  key: "id",
  label: "Username",
  placeholder: "e.g. nightowl.plays",
  inputMode: "text",
  pattern: "^[A-Za-z0-9_.]{3,20}$",
  maxLen: 20,
  error: "Usernames are 3–20 characters — letters, numbers, dots or underscores, exact spelling.",
  hint: "Copy the handle exactly as shown in the app",
};

const MLBB_ID_FIELD: IdField = {
  key: "id",
  label: "User ID",
  placeholder: "e.g. 12345678",
  inputMode: "numeric",
  pattern: "^\\d{6,12}$",
  maxLen: 12,
  error: "User IDs are 6–12 digits — find it beside your avatar in-game.",
  hint: "The first number in your profile card",
};

const MLBB_ZONE_FIELD: IdField = {
  key: "zone",
  label: "Zone ID",
  placeholder: "e.g. 2166",
  inputMode: "numeric",
  pattern: "^\\d{3,5}$",
  maxLen: 5,
  error: "Zone IDs are 3–5 digits — it's the number in parentheses, e.g. 12345678 (2166).",
  hint: "The number in parentheses on your profile card",
};

const GENSHIN_SERVERS: StudioServer[] = [
  { value: "america", label: "America" },
  { value: "europe", label: "Europe" },
  { value: "asia", label: "Asia" },
  { value: "twhkmo", label: "TW / HK / MO" },
];

const PUBG_SERVERS: StudioServer[] = [
  { value: "global", label: "Global", hint: "Matches most accounts — we vote-match the region for you" },
  { value: "krjp", label: "Korea / Japan" },
  { value: "taiwan", label: "Taiwan" },
  { value: "vietnam", label: "Vietnam" },
];

const SHOW_CONFIG: StudioConfigMap = {
  "pubg-mobile": {
    idFields: [NUMERIC_FIELD],
    servers: PUBG_SERVERS,
    serverLabel: "Route to server",
    addons: [
      {
        id: "elite-pass",
        label: "Royale Pass — Elite upgrade",
        description: "Skip the RP 50–100 grind; unlocks on your next login.",
        priceCents: 999,
      },
      {
        id: "elite-pass-plus",
        label: "Royale Pass — Elite Plus",
        description: "Everything in Elite plus bonus RP rewards and prodigy emotes.",
        priceCents: 2499,
      },
    ],
    addonHeading: "Royale Pass upgrade",
  },
  "free-fire": {
    idFields: [NUMERIC_FIELD],
    addons: [
      {
        id: "membership-weekly",
        label: "Weekly membership",
        description: "Daily diamonds + card perks for 7 days, stacked onto your account.",
        priceCents: 199,
      },
      {
        id: "membership-monthly",
        label: "Monthly membership",
        description: "Best value — 30 days of daily diamond drops and store bonus.",
        priceCents: 999,
      },
    ],
    addonHeading: "Membership subscriptions",
  },
  "call-of-duty-mobile": {
    idFields: [NUMERIC_FIELD],
    regions: ["Global (Activision)", "Garena"],
  },
  "mobile-legends": {
    idFields: [MLBB_ID_FIELD, MLBB_ZONE_FIELD],
  },
  "genshin-impact": {
    idFields: [GENSIMPACT_FIELD],
    servers: GENSHIN_SERVERS,
    serverLabel: "Server region",
    addons: [
      {
        id: "welkin",
        label: "Blessing of the Welkin Moon",
        description: "90 crystals instantly, then 90 more every day for 30 days.",
        priceCents: 499,
      },
    ],
    addonHeading: "Blessing of the moon",
  },
  roblox: {
    idFields: [USERNAME_FIELD],
    addons: [
      {
        id: "premium-450",
        label: "Premium — 450 Robux / month",
        description: "Voucher card traded into your account balance.",
        priceCents: 499,
      },
      {
        id: "premium-1000",
        label: "Premium — 1,000 Robux / month",
        description: "Premium perks without cancelling anything — pre-paid month.",
        priceCents: 999,
      },
      {
        id: "premium-2200",
        label: "Premium — 2,200 Robux / month",
        description: "For builders stacking group payouts and Discord Nitro links.",
        priceCents: 1999,
      },
    ],
    addonHeading: "Premium membership vouchers",
  },
  tiktok: {
    idFields: [USERNAME_FIELD],
  },
  "bigo-live": {
    idFields: [{ ...NUMERIC_FIELD, label: "Bigo ID", error: "Bigo IDs are 5–12 digits — check the Me tab for your numeric ID." }],
    showLevel: true,
  },
};

export const STUDIO_SLUGS = Object.keys(SHOW_CONFIG);

export function studioConfig(slug: string): StudioConfig | undefined {
  return SHOW_CONFIG[slug];
}

/* ── Payment methods (shared across every studio) ────────────────────────── */

export interface PaymentMethod {
  id: string;
  label: string;
  note: string;
  feeCents: number;
  feeChip: string;
}

export const PAYMENT_METHODS: PaymentMethod[] = [
  { id: "card", label: "Visa / Mastercard", note: "3-D Secure · instant", feeCents: 0, feeChip: "No fee" },
  { id: "apple-pay", label: "Apple Pay", note: "Face ID — one tap", feeCents: 0, feeChip: "No fee" },
  { id: "paypal", label: "PayPal", note: "Buyer protection", feeCents: 30, feeChip: "+ $0.30" },
  { id: "crypto", label: "Crypto · USDT", note: "Binance Pay & Trust", feeCents: 0, feeChip: "network fee" },
  { id: "wallet", label: "Slix wallet", note: "Instant · no fees", feeCents: 0, feeChip: "No fee" },
];

/* ── Optimal bundle math for /topup/custom-amount (PAGE-031) ────────────────*/

export interface BundlePiece {
  sku: string;
  label: string;
  amount: number;
  qty: number;
}

export interface ComputedBundle {
  targetUnits: number;
  deliveredUnits: number;
  cents: number;
  pieces: BundlePiece[];
}

/* Smallest over-cost combination of stock SKUs that lands you at or above the
   custom target — tiny bounded DP, exact-cover style. Denominations are few,
   so this is microseconds of work per slider tick.                        */
export function computeBundle(
  denoms: { sku: string; label: string; amount: number; priceCents: number }[],
  targetUnits: number
): ComputedBundle | null {
  if (denoms.length === 0 || targetUnits <= 0) return null;
  const maxUnit = Math.max(...denoms.map((d) => d.amount));
  const W = targetUnits + maxUnit;
  const cost = new Array<number>(W + 1).fill(Infinity);
  const pick = new Array<number>(W + 1).fill(-1);
  cost[0] = 0;

  for (let w = 1; w <= W; w++) {
    for (let i = 0; i < denoms.length; i++) {
      const amount = denoms[i].amount;
      if (amount <= w && cost[w - amount] + denoms[i].priceCents < cost[w]) {
        cost[w] = cost[w - amount] + denoms[i].priceCents;
        pick[w] = i;
      }
    }
  }

  let best = -1;
  for (let w = targetUnits; w <= W; w++) {
    if (cost[w] < Infinity && (best === -1 || cost[w] < cost[best])) best = w;
  }
  if (best === -1) return null;

  const pieces: BundlePiece[] = [];
  let w = best;
  let total = 0;
  while (w > 0) {
    const i = pick[w];
    if (i < 0) return null;
    const sku = denoms[i];
    total += sku.amount;
    const existing = pieces.find((p) => p.sku === sku.sku);
    if (existing) existing.qty += 1;
    else pieces.push({ sku: sku.sku, label: sku.label, amount: sku.amount, qty: 1 });
    w -= sku.amount;
  }

  return {
    targetUnits,
    deliveredUnits: total,
    cents: cost[best],
    pieces: pieces.sort((a, b) => b.amount - a.amount),
  };
}
