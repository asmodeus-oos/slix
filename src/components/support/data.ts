/* Shared static demo data for the support surface (PAGE-073..082).
   Everything here is sync + serializable so it can cross the client
   boundary into leaf client components without Suspense plumbing.     */

/* ── Service status strip (support hub) ─────────────────────────────── */

export type SpService = {
  id: string;
  name: string;
  note: string;
  /** Values resolvable by <StatusPill /> in src/components/ui/status-pill.tsx */
  status: string;
};

export const SP_SERVICES: SpService[] = [
  { id: "topup-relay", name: "Top-up supply", note: "PUBG · Free Fire · Genshin", status: "delivered" },
  { id: "wallet", name: "Wallet & payments", note: "42 methods live", status: "processing" },
  { id: "chat", name: "Live chat agents", note: "Staffed 24/7", status: "delivered" },
  { id: "ticket-desk", name: "Ticket desk", note: "Median first reply 14 min", status: "under_review" },
  { id: "gift-batch", name: "Gift-card supplier batch", note: "One retailer resyncing", status: "flagged" },
];

/* ── Demo ticket thread (PAGE-075) ───────────────────────────────────── */

export type SpTicketMessage = {
  id: string;
  from: "customer" | "agent";
  author: string;
  at: string;
  text: string;
};

export type SpTicket = {
  id: string;
  subject: string;
  game: string;
  orderNumber: string;
  priority: "high" | "normal" | "low";
  createdAt: string;
  /** Linear status timeline — tone matches Badge tones. */
  timeline: { label: string; at: string; tone: "neutral" | "accent" | "ok" | "warn" }[];
  messages: SpTicketMessage[];
};

export const SP_TICKET: SpTicket = {
  id: "SP-1042",
  subject: "PUBG UC pack not delivered",
  game: "PUBG Mobile",
  orderNumber: "SLX-4821",
  priority: "high",
  createdAt: "Today, 13:47",
  timeline: [
    { label: "Opened", at: "13:47", tone: "neutral" },
    { label: "Agent engaged", at: "13:52", tone: "accent" },
    { label: "Waiting on customer", at: "14:05", tone: "warn" },
    { label: "Resolved", at: "14:21", tone: "ok" },
  ],
  messages: [
    {
      id: "m1",
      from: "customer",
      author: "Ada M.",
      at: "13:47",
      text: "Hi — I paid for the 660 UC pack 20 minutes ago (order SLX-4821) but nothing has landed in my in-game mailbox yet.",
    },
    {
      id: "m2",
      from: "agent",
      author: "Rae · Slix Support",
      at: "13:52",
      text: "Thanks Ada — pulling up SLX-4821 now. It shows Paid and Delivered at 14:02 on our side, with a distributor receipt attached.",
    },
    {
      id: "m3",
      from: "customer",
      author: "Ada M.",
      at: "14:03",
      text: "Screenshot attached — my mailbox is empty and the recharge history shows nothing.",
    },
    {
      id: "m4",
      from: "agent",
      author: "Rae · Slix Support",
      at: "14:21",
      text: "Resolved: the distributor ledger shows the pack reserved to a stale player ID from a previous season. We re-issued a manual resend to UID 5124482 — resend completed at 14:19 UTC. Check your mailbox once more and reply here if it's still missing.",
    },
  ],
};

/* Opened-thread template for any other SP-XXXX id (demo). */
export function openThreadFor(id: string): SpTicket {
  return {
    id,
    subject: "Support request",
    game: "—",
    orderNumber: "—",
    priority: "normal",
    createdAt: "Today",
    timeline: [
      { label: "Opened", at: "just now", tone: "neutral" },
      { label: "Agent engaged", at: "—", tone: "accent" },
      { label: "Waiting on customer", at: "—", tone: "warn" },
      { label: "Resolved", at: "—", tone: "ok" },
    ],
    messages: [
      {
        id: "m1",
        from: "agent",
        author: "Slix Support",
        at: "just now",
        text: `Ticket ${id} is open. An agent replies within the SLA window for your priority — in the meantime, drop any screenshots or order numbers here so we can work faster.`,
      },
    ],
  };
}

/* ── Existing dispute demo states (PAGE-076 / 077) ───────────────────── */

export type SpDisputeCase = {
  id: string;
  subject: string;
  opened: string;
  /** StatusPill-resolvable status. */
  status: string;
};

export const SP_DISPUTES: SpDisputeCase[] = [
  { id: "DP-2291", subject: "Free Fire diamonds — partial delivery", opened: "Oct 21", status: "under_review" },
  { id: "DP-2287", subject: "Steam wallet code rejected at redeem", opened: "Oct 19", status: "refunded" },
  { id: "DP-2280", subject: "Genshin crystals — not delivered", opened: "Oct 16", status: "delivered" },
];

/* ── Faux order universe for guest lookup (PAGE-081) ─────────────────── */

const ORDER_GAMES = [
  { name: "PUBG Mobile", pack: "660 UC", cents: 999, eta: "38s" },
  { name: "Free Fire", pack: "720 Diamonds", cents: 749, eta: "24s" },
  { name: "Genshin Impact", pack: "1,980 Genesis Crystals", cents: 2999, eta: "51s" },
  { name: "Call of Duty: Mobile", pack: "CP Battle Pass", cents: 1099, eta: "33s" },
  { name: "Roblox", pack: "1,700 Robux", cents: 1899, eta: "27s" },
];

export type SpLookupOrder = {
  orderNumber: string;
  game: string;
  pack: string;
  cents: number;
  statusSteps: { label: string; at: string; done: boolean }[];
  eta: string;
};

/** Deterministic faux order derived from the SLX-XXXX number itself. */
export function fauxOrderFor(orderNumber: string): SpLookupOrder {
  const sum = [...orderNumber].reduce((acc, c) => acc + c.charCodeAt(0), 0);
  const g = ORDER_GAMES[sum % ORDER_GAMES.length];
  const minute = String(2 + (sum % 55)).padStart(2, "0");
  const minute2 = String(2 + ((sum + 1) % 55)).padStart(2, "0");
  const minute3 = String(2 + ((sum + 2) % 55)).padStart(2, "0");
  return {
    orderNumber,
    game: g.name,
    pack: g.pack,
    cents: g.cents,
    eta: g.eta,
    statusSteps: [
      { label: "Paid", at: `Today ${minute}:12`, done: true },
      { label: "Verified", at: `Today ${minute2}:08`, done: true },
      { label: "Delivered", at: `Today ${minute3}:${String(sum % 59).padStart(2, "0")}`, done: true },
    ],
  };
}
