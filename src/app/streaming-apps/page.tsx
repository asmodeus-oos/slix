/* PAGE-007 done — /streaming-apps streaming & social app top-up hub */

import { Suspense } from "react";
import { SfPageHero } from "@/components/storefront/SfPageHero";
import { SfStreamingCard } from "@/components/storefront/SfStreamingCard";
import { SfGridSkeleton } from "@/components/storefront/SfGridSkeleton";
import { Tile } from "@/components/ui/tile";
import { EmptyState } from "@/components/ui/empty-state";
import { ButtonLink } from "@/components/ui/button";
import { getStreamingApps, type ProductSummary } from "@/lib/storefront-cache";
import { Zap, User, Coins } from "@/components/icon";

export const metadata = { title: "Streaming & social apps" };

/* Spec anatomy: direct user-ID input + package selector. Streaming items
   are username-only delivery with denominations listed inline on each
   card (no detail route this phase), so the card grid is the selector. */

async function StreamingBody() {
  const apps: ProductSummary[] = await getStreamingApps();

  return (
    <>
      {apps.length === 0 ? (
        <EmptyState
          icon={<Coins className="size-8" aria-hidden />}
          title="No streaming packs listed right now"
          body="Coin and diamond vaults restock continuously — check back shortly."
        />
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-4">
          {apps.map((p) => (
            <li key={p.item.slug}>
              <SfStreamingCard summary={p} />
            </li>
          ))}
        </ul>
      )}

      <div className="mt-10 grid gap-3 sm:grid-cols-3">
        <Tile tint="sand" className="flex flex-col gap-2 p-6">
          <Zap className="size-5 text-warn" aria-hidden />
          <h3 className="font-display text-lg font-bold text-ink">~10–18s delivery</h3>
          <p className="text-sm text-ink-soft">
            Coins and diamonds land mid-stream. Every order page shows its live stepper.
          </p>
        </Tile>
        <Tile tint="sage" className="flex flex-col gap-2 p-6">
          <User className="size-5 text-ok" aria-hidden />
          <h3 className="font-display text-lg font-bold text-ink">Username-only delivery</h3>
          <p className="text-sm text-ink-soft">
            No passwords, no 2FA codes, no logins — ever. The receiving handle is typed by you and
            confirmed before payment.
          </p>
        </Tile>
        <Tile tint="sky" className="flex flex-col gap-2 p-6">
          <Coins className="size-5 text-accent" aria-hidden />
          <h3 className="font-display text-lg font-bold text-ink">Best-value tiers flagged</h3>
          <p className="text-sm text-ink-soft">
            The cheapest per-coin tier is pre-marked on every card, so mid-stream buys never
            overpay.
          </p>
        </Tile>
      </div>
    </>
  );
}

export default function StreamingAppsPage() {
  return (
    <div className="w-full px-4 sm:px-6 lg:px-8 xl:px-12 2xl:px-16 pb-4 pt-6 md:pt-10">
      <SfPageHero
        eyebrow="Streaming & social"
        badge={{ tone: "ok", label: "No logins, ever" }}
        tint="blush"
        title="Streaming apps top-up"
        intro="TikTok coins, Bigo Live diamonds — plus Netflix, Spotify, Discord and Hulu eGifts. Packs are selected below and delivered to your username or as a claimable gift link, usually in under 20 seconds."
      />

      <div className="mt-6">
        <Suspense fallback={<SfGridSkeleton count={4} cols="grid-cols-1 sm:grid-cols-2" cardClass="h-72" />}>
          <StreamingBody />
        </Suspense>
      </div>

      <div className="mt-10 flex flex-col items-center gap-3 rounded-tile bg-card-muted p-7 text-center md:p-9">
        <h2 className="font-display text-xl font-bold text-ink md:text-2xl">Top a game instead</h2>
        <p className="max-w-md text-sm text-ink-soft">
          Battle royale, MOBA and RPG currencies live on the main catalog shelf with direct
          player-ID delivery.
        </p>
        <ButtonLink href="/games" size="md" className="mt-1">
          Browse all games
        </ButtonLink>
      </div>
    </div>
  );
}
