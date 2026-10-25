/* Knowledge Base static content (PAGE-079 / PAGE-080).
   All sync + serializable — safe to import from server and client leaves. */

export type KbSection = {
  id: string;
  heading: string;
  intro?: string;
  steps?: string[];
  note?: string;
};

export type KbArticle = {
  slug: string;
  title: string;
  summary: string;
  minutes: number;
  updated: string;
  sections: KbSection[];
};

export type KbCollection = {
  slug: string;
  title: string;
  blurb: string;
  tint: "sand" | "sage" | "sky" | "blush" | "butter";
  articles: KbArticle[];
};

function fmtUpdated(day: string) {
  return `Updated ${day}`;
}

const u = fmtUpdated;

export const KB_COLLECTIONS: KbCollection[] = [
  {
    slug: "getting-started",
    title: "Getting started",
    blurb: "First top-up, player IDs and how a Slix order flows end to end.",
    tint: "sand",
    articles: [
      {
        slug: "how-a-topup-works",
        title: "How a Slix top-up works",
        summary: "The five stages of every order, from player ID to in-game delivery.",
        minutes: 3,
        updated: u("Oct 18"),
        sections: [
          {
            id: "find-your-game",
            heading: "Find your game and pack",
            intro: "Every game studio has its own top-up form. Slix pre-loads the live denomination list.",
            steps: [
              "Open the game page from the storefront or search.",
              "Pick a denomination — prices refresh against the official store.",
              "Check the pack bonus badge; some packs include event bonuses.",
            ],
          },
          {
            id: "enter-player-id",
            heading: "Enter your Player ID",
            intro: "Slix looks up your in-game nickname so you can confirm the account before paying.",
            steps: [
              "Type your numeric Player ID — it's on the game's profile screen.",
              "Confirm the nickname shown by the lookup card.",
              "Never share your password; no top-up ever needs it.",
            ],
            note: "If the nickname doesn't match your account, stop and check the ID. Wrong-ID deliveries are rarely reversible.",
          },
          {
            id: "track-your-order",
            heading: "Track your order",
            intro: "The status page shows a live stepper until the credits land.",
            steps: [
              "Follow the checkout link to your order status page.",
              "Watch the stepper: Paid → Verified → Delivered.",
              "Median delivery is 25 seconds; gift-card codes take up to 2 minutes.",
            ],
          },
        ],
      },
      {
        slug: "find-your-player-id",
        title: "Where to find your Player ID",
        summary: "Per-game locations for player IDs, UIDs and account handles.",
        minutes: 4,
        updated: u("Oct 14"),
        sections: [
          {
            id: "pubg",
            heading: "PUBG Mobile",
            intro: "The long number under your character name on the lobby profile card.",
            steps: [
              "Open PUBG Mobile and tap your avatar.",
              "Copy the 8–10 digit ID shown below your nickname.",
              "Paste it into the Slix top-up form — the lookup shows your exact nickname.",
            ],
          },
          {
            id: "free-fire",
            heading: "Free Fire",
            intro: "Free Fire calls it the Player Number on the profile screen.",
            steps: [
              "Tap the profile banner on the main menu.",
              "The number under your nickname is the ID Slix needs.",
              "Region matters: make sure your account region matches your login.",
            ],
          },
          {
            id: "wrong-id",
            heading: "Entered the wrong ID?",
            intro: "Message support immediately — before the pack processes.",
            steps: [
              "Open a ticket under 60 seconds of payment for the best odds.",
              "Include both the wrong ID and the correct one.",
              "Partial deliveries after a wrong-ID order are handled case by case.",
            ],
          },
        ],
      },
      {
        slug: "gift-a-topup",
        title: "Gift a top-up to a friend",
        summary: "Send any order as a claimable gift link with a personal note.",
        minutes: 2,
        updated: u("Oct 20"),
        sections: [
          {
            id: "enable-gift",
            heading: "Enable gifting at checkout",
            steps: [
              "Pick the pack and player ID as usual.",
              "Toggle “Gift” to turn the delivery into a claimable link.",
              "Add the recipient's name and an optional note.",
            ],
          },
          {
            id: "claim-window",
            heading: "Claim window",
            steps: [
              "Gift links stay claimable for 30 days.",
              "The recipient enters their own Player ID to claim.",
              "Unclaimed gifts auto-refund to your Slix balance.",
            ],
          },
        ],
      },
    ],
  },
  {
    slug: "payments",
    title: "Payments",
    blurb: "Charges, wallets, refunds and what to do when a payment disappears.",
    tint: "sky",
    articles: [
      {
        slug: "paid-but-no-order",
        title: "Charged but no order showing",
        summary: "Deductions without an order number — how to recover the payment.",
        minutes: 4,
        updated: u("Oct 19"),
        sections: [
          {
            id: "check-both-sides",
            heading: "Check both perspectives",
            steps: [
              "Open your wallet or bank statement and note the exact amount and timestamp.",
              "Open /account and check whether an order or a failed-payment record exists.",
              "Look for a pending (not captured) row — those settle or reverse within 24h.",
            ],
          },
          {
            id: "open-a-ticket",
            heading: "Escalate with evidence",
            steps: [
              "Attach a statement crop showing the single charge.",
              "Include the payment method and last 4 digits where visible.",
              "Slix reconciles against the processor ledger within one business day.",
            ],
            note: "Duplicate or unauthorized charges are refunded to the original method.",
          },
        ],
      },
      {
        slug: "refund-timelines",
        title: "Refund timelines by method",
        summary: "Where refunds land and how long each method takes.",
        minutes: 3,
        updated: u("Oct 11"),
        sections: [
          {
            id: "timelines",
            heading: "Standard timelines",
            steps: [
              "Card refunds: 5–7 business days back to the card.",
              "Wallets: 24 hours, usually immediate.",
              "Slix balance: instant, never expires.",
              "Purchases cancelled before payment never charge at all.",
            ],
          },
          {
            id: "tracking",
            heading: "Tracking a refund",
            steps: [
              "The order status page flips to “Refunded” with a reference id.",
              "Use the reference id with your bank or wallet support if funds lag.",
              "Nothing arriving after 10 business days? Open a ticket with the reference.",
            ],
          },
        ],
      },
      {
        slug: "failed-payment-fixes",
        title: "Payment failed — what now",
        summary: "Declined? 3DS stuck? Common fixes before retrying.",
        minutes: 3,
        updated: u("Oct 16"),
        sections: [
          {
            id: "declines",
            heading: "Common decline reasons",
            steps: [
              "3D-Secure window closed: finish 3DS inside the popup, then retry.",
              "Insufficient limits: gaming merchants sometimes need a one-time approval.",
              "Currency mismatch: pay in the currency your card is issued in.",
            ],
          },
          {
            id: "retry-safe",
            heading: "Retrying safely",
            steps: [
              "Wait 2 minutes so any pending authorisation releases.",
              "Don't double-tap; duplicate authorisations are the #1 support ask.",
              "Check /orders before retrying — a “processing” order may already be live.",
            ],
          },
        ],
      },
    ],
  },
  {
    slug: "delivery-codes",
    title: "Delivery & codes",
    blurb: "In-game mailboxes, recharge history, and redeeming voucher codes.",
    tint: "sage",
    articles: [
      {
        slug: "check-your-in-game-mailbox",
        title: "Check your in-game mailbox & recharge history",
        summary: "Where delivered packs show up and how to screenshot proof.",
        minutes: 4,
        updated: u("Oct 17"),
        sections: [
          {
            id: "mailbox",
            heading: "In-game mailbox",
            intro: "Most studios deliver by system mail with a claim button.",
            steps: [
              "Open the game's mail/system message screen — message packs expire in 7–30 days.",
              "Claim each attachment; the balance shows in your currency bar.",
              "Screenshot the empty mailbox plus your currency bar if you still see nothing.",
            ],
          },
          {
            id: "recharge-history",
            heading: "Recharge history tab",
            steps: [
              "Open the game's store → recharge history.",
              "Delivered packs appear with a UTC timestamp.",
              "That timestamp is the key evidence Slix cross-references with the distributor.",
            ],
          },
        ],
      },
      {
        slug: "verify-a-gift-code",
        title: "Verify a digital code before redeeming",
        summary: "Sanity checks so a good code never gets burned.",
        minutes: 3,
        updated: u("Oct 15"),
        sections: [
          {
            id: "before-redeem",
            heading: "Before you redeem",
            steps: [
              "Open the code from your Slix order page — codes are single-view from the vault.",
              "Check the brand, region, and denomination match your expectation.",
              "Redeem on the official site or app only — never “checker” sites.",
            ],
            note: "Formatting rules: Steam codes are 15 characters; Apple codes are 16; Google Play 19. Extra spaces after copy-paste are the most common false alarm.",
          },
          {
            id: "if-invalid",
            heading: "If the code reads invalid",
            steps: [
              "Re-copy without leading/trailing spaces and try exactly once more.",
              "Still rejected? Report it — do not retype guesses; wrong retries can lock the code.",
              "Use the voucher report below; supplier batch records settle it within a day.",
            ],
          },
        ],
      },
      {
        slug: "delivery-status-glossary",
        title: "Order status glossary",
        summary: "What every status pill means and who acts next.",
        minutes: 2,
        updated: u("Oct 13"),
        sections: [
          {
            id: "pill-map",
            heading: "The pills",
            steps: [
              "Awaiting payment — reserved pack, nothing charged yet.",
              "Processing — payment captured, distributor call in flight.",
              "Delivering — funds committed, awaiting publisher confirmation.",
              "Delivered — publisher receipt confirmed; check your in-game history.",
            ],
          },
          {
            id: "edge-states",
            heading: "Edge states",
            steps: [
              "Under review — anti-fraud or distributor check; median clear time 9 minutes.",
              "Refunded — money returned; see refund timelines for delivery speed.",
              "Failed — nothing captured; safe to retry.",
            ],
          },
        ],
      },
    ],
  },
  {
    slug: "account-security",
    title: "Account & security",
    blurb: "Passwords, linked SSO accounts, devices and recovery.",
    tint: "blush",
    articles: [
      {
        slug: "account-recovery",
        title: "Recover a Slix account",
        summary: "Regain access via email or paired SSO without losing order history.",
        minutes: 4,
        updated: u("Oct 12"),
        sections: [
          {
            id: "email-recovery",
            heading: "Email recovery",
            steps: [
              "Use “Forgot password” on the sign-in dialog.",
              "The recovery link is valid for 30 minutes.",
              "If you changed emails, old links still work until revoked.",
            ],
          },
          {
            id: "sso",
            heading: "Paired SSO account",
            steps: [
              "Sign in with the same provider you paired at signup.",
              "Pairings are one-to-one: a provider account is bound to one Slix account.",
              "Unbind only with an active session — support cannot unbind on your behalf.",
            ],
          },
        ],
      },
      {
        slug: "sessions-and-devices",
        title: "Sessions & devices you should audit",
        summary: "A 90-second list of what to check after any suspicious sign-in.",
        minutes: 3,
        updated: u("Oct 10"),
        sections: [
          {
            id: "audit",
            heading: "The audit",
            steps: [
              "Sign out everywhere to invalidate fresh tokens.",
              "Change your password, then re-enable any 2FA.",
              "Check /account/orders for surprises — unknown orders are a red flag.",
            ],
            note: "Slix staff never ask for your password or 2FA codes, in chat or anywhere else.",
          },
        ],
      },
    ],
  },
  {
    slug: "fraud-safety",
    title: "Fraud & safety",
    blurb: "Spot reseller scams, fake “checker” sites and account-takeover attempts.",
    tint: "butter",
    articles: [
      {
        slug: "spot-a-reseller-scam",
        title: "Spot a reseller scam",
        summary: "Signals that a “cheap UC” seller will leave you empty-handed.",
        minutes: 4,
        updated: u("Oct 21"),
        sections: [
          {
            id: "red-flags",
            heading: "Red flags",
            steps: [
              "Prices 50%+ below the official funnel.",
              "Sellers asking for your password, OTP or a “transfer code”.",
              "Payment via direct P2P with no order number or receipt.",
            ],
          },
          {
            id: "verify",
            heading: "Verify the seller",
            steps: [
              "Real stores give you an order page with a live status stepper.",
              "Codes come from a vault with a single redeem link.",
              "When in doubt, report the seller in the fraud report form.",
            ],
          },
        ],
      },
      {
        slug: "checker-sites",
        title: "Never use “code checker” sites",
        summary: "Why third-party validators steal codes — and the safe alternative.",
        minutes: 2,
        updated: u("Oct 9"),
        sections: [
          {
            id: "why",
            heading: "Why they exist",
            steps: [
              "Checker sites ask you to paste the code “to validate”.",
              "They log the code and redeem it before you can.",
              "Even one paste is enough to burn it.",
            ],
          },
          {
            id: "safe",
            heading: "The safe path",
            steps: [
              "Redeem only at the publisher's official redeem page.",
              "If a code fails there once, report it instead of guessing.",
              "The Slix vault only ever shows each code once.",
            ],
          },
        ],
      },
    ],
  },
];

export function getCollection(slug: string): KbCollection | undefined {
  return KB_COLLECTIONS.find((c) => c.slug === slug);
}

export function getArticle(
  collSlug: string,
  articleSlug: string
): { collection: KbCollection; article: KbArticle } | undefined {
  const collection = getCollection(collSlug);
  const article = collection?.articles.find((a) => a.slug === articleSlug);
  return collection && article ? { collection, article } : undefined;
}

/** Flat index reused by the support-hub search (PAGE-073) and popular list. */
export type KbIndexEntry = {
  href: string;
  title: string;
  summary: string;
  collectionTitle: string;
};

export const KB_INDEX: KbIndexEntry[] = KB_COLLECTIONS.flatMap((c) =>
  c.articles.map((a) => ({
    href: `/kb/${c.slug}/${a.slug}`,
    title: a.title,
    summary: a.summary,
    collectionTitle: c.title,
  }))
);

export function kbEntry(href: string): KbIndexEntry | undefined {
  return KB_INDEX.find((e) => e.href === href);
}

/** Hand-picked popular articles for the support hub (must exist in KB_INDEX). */
export const KB_POPULAR: KbIndexEntry[] = [
  kbEntry("/kb/delivery-codes/check-your-in-game-mailbox"),
  kbEntry("/kb/payments/paid-but-no-order"),
  kbEntry("/kb/delivery-codes/verify-a-gift-code"),
  kbEntry("/kb/getting-started/how-a-topup-works"),
].filter((e): e is KbIndexEntry => e !== undefined);
