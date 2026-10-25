/* PAGE-032 done — /topup/bulk-order */

import type { Metadata } from "next";

import { notFound } from "next/navigation";

import { Check, Layout, Refresh, ShieldCheck, User } from "@/components/icon";
import { Badge } from "@/components/ui/badge";
import { Tile } from "@/components/ui/tile";
import { SectionHeader } from "@/components/ui/section";
import { BulkOrderTool } from "@/components/studio/usi-bulk-order";
import { getStudio } from "@/lib/studio";

export const metadata: Metadata = {
  title: "Guild & Clan Bulk Top-Up Matrix",
  description:
    "Upload a CSV of player IDs, nicknames and pack tiers and check out an entire guild in one escrow-protected order. Every row is validated against the studio ID format before it hits the cart.",
};

const DEFAULT_SLUG = "pubg-mobile";

const EXPLAINERS = [
  {
    icon: Layout,
    title: "CSV in, matrix out",
    body: "Paste rows or drop a .csv file — three columns: playerId, nickname (optional), pack (optional). Bad guesses get flagged per row, and any row's pack can be overridden inline before checkout.",
  },
  {
    icon: User,
    title: "Verified before you pay",
    body: "Every ID is checked against that title's studio format before it reaches the cart, so a typo'd Player ID never burns a purchased pack. Row count drives the total — no hidden line items.",
  },
] as const;

export default async function BulkOrderPage() {
  /* Phase 0 seeds the matrix from the PUBG Mobile studio; Phase 1 swaps this
     for per-guild tier lists once the audit ledger lands.                   */
  const studio = await getStudio(DEFAULT_SLUG);
  if (!studio) notFound();

  const { game, config } = studio;

  return (
    <div className="w-full px-4 sm:px-6 lg:px-8 xl:px-12 2xl:px-16 pb-16 pt-6 md:pt-10">
      {/* Tool hero — one h1 per page */}
      <Tile tint="sand" className="p-6 md:p-9">
        <div className="mb-4 flex flex-wrap items-center gap-2">
          <Badge tone="accent" dot={false}>
            <User className="size-3" aria-hidden /> For guild masters & team leads
          </Badge>
          <Badge tone="neutral" dot={false}>
            <ShieldCheck className="size-3" aria-hidden /> One checkout, every member
          </Badge>
        </div>
        <h1 className="max-w-2xl font-display text-3xl font-bold leading-[1.1] tracking-tight text-ink md:text-5xl">
          Guild & clan bulk top-up
        </h1>
        <p className="mt-3 max-w-xl text-base leading-relaxed text-ink-soft">
          Paste your roster as CSV, review the pack matrix row by row, and check out
          every verified Player ID in a single escrow-protected order.
        </p>
      </Tile>

      {/* Matrix tool */}
      <Tile tint="card" className="mt-3 p-5 md:mt-4 md:p-7">
        <SectionHeader eyebrow="Interactive tool" title="Bulk order matrix" />
        <BulkOrderTool game={game} config={config} />
      </Tile>

      {/* Explainer bento */}
      <div className="mt-3 grid gap-3 md:grid-cols-12 md:mt-4">
        {EXPLAINERS.map((e) => (
          <Tile key={e.title} tint="muted" className="p-6 md:col-span-6">
            <span aria-hidden className="mb-3 flex size-10 items-center justify-center rounded-tile-md bg-card">
              <e.icon className="size-5 text-ink-soft" />
            </span>
            <p className="font-display font-bold text-ink">{e.title}</p>
            <p className="mt-1.5 text-sm leading-relaxed text-ink-soft">{e.body}</p>
          </Tile>
        ))}

        <Tile tint="butter" className="p-6 md:col-span-5">
          <span aria-hidden className="mb-3 flex size-10 items-center justify-center rounded-tile-md bg-card">
            <Check className="size-5 text-ok" />
          </span>
          <p className="font-display font-bold text-ink">Built for team cashiers</p>
          <p className="mt-1 text-sm leading-relaxed text-ink-soft">
            Keep the roster file in your drive, re-upload each week, and the matrix
            resolves nicknames and pack tiers automatically — the Load Sample button
            seeds a valid three-player run so you can rehearse the flow before paying
            for the whole guild.
          </p>
        </Tile>

        <Tile tint="card" className="p-6 md:col-span-7">
          <span aria-hidden className="mb-3 flex size-10 items-center justify-center rounded-tile-md bg-accent-soft">
            <Refresh className="size-5 text-accent" />
          </span>
          <p className="font-display font-bold text-ink">Phase 0: open preview, sign-in lands later</p>
          <p className="mt-1 text-sm leading-relaxed text-ink-soft">
            Bulk ordering currently runs on the open console with no account required.
            When the CRM phase ships, the matrix will checkpoint under your Slix account
            and every bulk checkout gets a dedicated order ledger for reimbursement —
            today&#39;s runs use the same shared receipt and escrow window as standard orders.
          </p>
        </Tile>
      </div>

      <p className="mt-6 text-center text-2xs text-ink-faint">
        The matrix defaults to the PUBG Mobile studio; per-title bulk tier lists expand with the studios catalog.
      </p>
    </div>
  );
}
