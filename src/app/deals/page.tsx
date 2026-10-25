/* PAGE-008 done — /deals flash sales & daily deals */

import { Suspense } from "react";
import Link from "next/link";
import { SfPageHero } from "@/components/storefront/SfPageHero";
import { SfGridSkeleton } from "@/components/storefront/SfGridSkeleton";
import { Tile } from "@/components/ui/tile";
import { EmptyState } from "@/components/ui/empty-state";
import { Badge } from "@/components/ui/badge";
import { PriceTag } from "@/components/ui/price";
import { getFlashDeals, claimedPctOf, offPctOf, limitPerUserOf } from "@/lib/storefront-cache";
import { Countdown } from "@/components/home/countdown";
import { Flame, Ticket, Zap } from "@/components/icon";
import { detailHrefOf, type Deal } from "@/lib/catalog";

export const metadata = { title: "Flash deals" };

/* Countdown windows are static future timestamps from the promotion
   schedule (no Date.now at prerender — the Countdown client component
   ticks after hydration only).                                          */

const WINDOWS = ["2026-11-14T23:59:00Z", "2026-11-21T23:59:00Z", "2026-11-28T23:59:00Z"];

function DealCard({ deal, dealIndex }: { deal: Deal; dealIndex: number }) {
  const { item, deno } = deal;
  const claimed = claimedPctOf(deno.sku);
  const off = offPctOf(deno.sku);
  const limit = limitPerUserOf(deno.sku);
  const href = detailHrefOf(item);

  return (
    <li>
      <Tile tint="card" className="flex h-full flex-col gap-4 p-5">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="truncate font-display text-base font-bold text-ink">{item.name}</p>
            <p className="truncate text-sm text-ink-soft">{deno.label}</p>
          </div>
          <span className="flex shrink-0 items-center gap-1 rounded-pill bg-danger-soft px-2.5 py-1 text-xs font-semibold text-danger">
            <Flame className="size-3.5" aria-hidden />
            <span className="sr-only">Discount vs in-game store: </span>−{off}%
          </span>
        </div>

        <Countdown endsAt={WINDOWS[dealIndex % WINDOWS.length]} />

        {/* % of codes claimed progress bar */}
        <div>
          <div className="tnum mb-1.5 flex items-center justify-between text-2xs text-ink-faint">
            <span>{claimed}% of codes claimed</span>
            <span>
              Max <strong className="text-ink">{limit}</strong> per user
            </span>
          </div>
          <div
            role="progressbar"
            aria-valuenow={claimed}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label={`Codes claimed for ${item.name} ${deno.label}`}
            className="h-2 overflow-hidden rounded-pill bg-card-muted"
          >
            <div
              className={`h-full rounded-pill ${claimed > 80 ? "bg-danger" : claimed > 60 ? "bg-warn" : "bg-ok"}`}
              style={{ width: `${claimed}%` }}
            />
          </div>
        </div>

        <div className="mt-auto flex items-end justify-between gap-3">
          <PriceTag cents={deno.priceCents} compareAtCents={deno.compareAtCents} size="md" />
          <Link
            href={`${href}#buy`}
            className="inline-flex h-11 shrink-0 cursor-pointer items-center rounded-pill bg-ink px-4 text-sm font-medium text-canvas transition-all duration-150 hover:bg-ink/85 active:scale-[0.98]"
          >
            <Zap className="size-4" aria-hidden />
            Grab deal
          </Link>
        </div>

        {deno.bonus && (
          <p className="text-2xs text-ok">
            {deno.bonus} included — no promo code needed at any tier.
          </p>
        )}
      </Tile>
    </li>
  );
}

async function DealsBody() {
  const deals = await getFlashDeals();

  if (deals.length === 0) {
    return (
      <EmptyState
        icon={<Ticket className="size-8" aria-hidden />}
        title="No flash deals running"
        body="Promotions rotate with supplier lots. Until the next window opens, regular pricing is always below the in-game store."
      />
    );
  }

  return (
    <>
      <p className="tnum mb-3 text-xs text-ink-faint" aria-live="polite">
        {deals.length} live promotions · first-come vault inventory
      </p>
      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5">
        {deals.map((d, i) => (
          <DealCard key={d.deno.sku} deal={d} dealIndex={i} />
        ))}
      </ul>
    </>
  );
}

export default function DealsPage() {
  return (
    <div className="w-full px-4 sm:px-6 lg:px-8 xl:px-12 2xl:px-16 pb-4 pt-6 md:pt-10">
      <SfPageHero
        eyebrow="Flash sales"
        badge={{ tone: "danger", label: "Stock-limited promotions" }}
        tint="sand"
        title="Flash deals &amp; daily drops"
        intro="Time-limited windows on licensed inventory: every deal is capped per customer, shows how many codes are left to claim, and reverts to normal pricing when the vault empties or the clock ends."
      />

      <div className="mt-6">
        <Suspense fallback={<SfGridSkeleton count={8} cardClass="h-64" />}>
          <DealsBody />
        </Suspense>
      </div>

      <Tile tint="sage" className="mt-10 p-6 md:p-7">
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div className="max-w-xl">
            <h2 className="font-display text-lg font-bold text-ink">How deal limits work</h2>
            <p className="mt-1 text-sm leading-relaxed text-ink-soft">
              Limits are enforced per player ID or username — not per browser or card — and reset
              when a promotion window rotates. Bundled passes stack separately.{" "}
              <Link href="/bundles" className="font-semibold text-accent underline-offset-2 hover:underline">
                See pass bundles
              </Link>
              {" · "}
              <Link href="/refund-policy" className="font-semibold text-accent underline-offset-2 hover:underline">
                refund policy for claimed codes
              </Link>
            </p>
          </div>
          <Badge tone="ok">All deals from official distributors</Badge>
        </div>
      </Tile>
    </div>
  );
}
