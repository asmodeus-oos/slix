/* PAGE-005 done — /gift-cards gift cards & vouchers hub */

import { Suspense } from "react";
import Link from "next/link";
import { SfPageHero } from "@/components/storefront/SfPageHero";
import { SfProductCard } from "@/components/storefront/SfProductCard";
import { SfGridSkeleton } from "@/components/storefront/SfGridSkeleton";
import { Tile } from "@/components/ui/tile";
import { EmptyState } from "@/components/ui/empty-state";
import { ButtonLink } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { getGiftCards } from "@/lib/storefront-cache";
import { Gift, Shield, Globe } from "@/components/icon";

export const metadata = { title: "Gift cards & vouchers" };

/* Region banner is server static — the "select first" rule of the spec:
   codes are rebinding-proof but store-country-bound, so it goes above
   everything, high-contrast. */

async function CardsBody() {
  const cards = await getGiftCards();

  return (
    <>
      {cards.length === 0 ? (
        <EmptyState
          icon={<Gift className="size-8" aria-hidden />}
          title="No cards are listed right now"
          body="Voucher vaults restock continuously — check back shortly or top a game wallet instead."
        />
      ) : (
        <>
          <p className="tnum mb-3 text-xs text-ink-faint" aria-live="polite">
            {cards.length} brands · every code scanned and verified before reveal
          </p>
          <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-6">
            {cards.map((p) => (
              <li key={p.item.slug}>
                <SfProductCard
                  summary={p}
                  href={`/gift-cards/${p.item.slug}`}
                  kind="card"
                  note={`${p.denoCount} values · ${p.item.publisher}`}
                />
              </li>
            ))}
          </ul>
        </>
      )}

      <div className="mt-10 grid gap-3 sm:grid-cols-2">
        <Tile tint="blush" className="flex flex-col gap-2 p-6">
          <p className="text-2xs font-semibold tracking-widest text-ink-faint uppercase">Also</p>
          <h2 className="font-display text-xl font-bold text-ink md:text-2xl">
            Streaming eGifts &amp; Nitro
          </h2>
          <p className="text-sm text-ink-soft">
            Netflix, Spotify, Hulu and Discord deliver as claimable eGift links or direct
            subscriptions — same vault quality, username-only checkout.
          </p>
          <ButtonLink href="/streaming-apps" variant="secondary" size="sm" className="self-start">
            Browse streaming apps
          </ButtonLink>
        </Tile>
        <Tile tint="sage" className="flex flex-col gap-2 p-6">
          <p className="text-2xs font-semibold tracking-widest text-ink-faint uppercase">Learn</p>
          <h2 className="font-display text-xl font-bold text-ink md:text-2xl">
            Avoiding region traps
          </h2>
          <p className="text-sm text-ink-soft">
            A five-question checklist before you pay, straight from our most common support
            tickets — store country always decides redemption.
          </p>
          <ButtonLink
            href="/blog/gift-card-region-traps"
            variant="secondary"
            size="sm"
            className="self-start"
          >
            Read the guide
          </ButtonLink>
        </Tile>
      </div>
    </>
  );
}

export default function GiftCardsPage() {
  return (
    <div className="w-full px-4 sm:px-6 lg:px-8 xl:px-12 2xl:px-16 pb-4 pt-6 md:pt-10">
      <SfPageHero
        eyebrow="Digital vouchers"
        badge={{ tone: "ok", label: "Scanned & verified before reveal" }}
        title="Gift cards & store vouchers"
        intro="Steam, Google Play, Apple, Xbox and PlayStation wallet codes. Every code is pulled from a scanned vault slot, delivered to your order page in seconds, and never re-sold."
      />

      {/* Region / country warning — must be seen before the grid (spec) */}
      <Tile
        tint="butter"
        className="mt-4 border-2 border-warn/40 p-6 md:p-7"
        role="region"
        aria-label="Region notice"
      >
        <div className="flex flex-col gap-4 md:flex-row md:items-start">
          <span className="flex size-11 shrink-0 items-center justify-center rounded-tile-md bg-warn-soft">
            <Globe className="size-5 text-warn" aria-hidden />
          </span>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="font-display text-lg font-bold text-ink">
                Check your store country first
              </h2>
              <Badge tone="warn">Codes bind to their store region</Badge>
            </div>
            <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-ink-soft">
              Every card listed here is a <strong className="text-ink">USA-store</strong> code: it
              redeems only on an account whose store country is set to the United States. A
              US-store card redeemed on a Turkey, Brazil or UK account will grey out at
              checkout — and an opened code cannot be refunded. Not sure?{" "}
              <Link
                href="/region-selector"
                className="font-semibold text-accent underline-offset-2 hover:underline"
              >
                confirm your region
              </Link>{" "}
              before paying.
            </p>
          </div>
        </div>
      </Tile>

      <div className="mt-6">
        <Suspense fallback={<SfGridSkeleton count={5} cardClass="h-52" />}>
          <CardsBody />
        </Suspense>
      </div>

      {/* Trust strip */}
      <ul className="mt-10 grid gap-3 sm:grid-cols-3">
        <Tile tint="card" className="flex items-start gap-3 p-5">
          <Shield className="mt-0.5 size-5 shrink-0 text-ok" aria-hidden />
          <div>
            <p className="font-semibold text-ink">Vault-issued only</p>
            <p className="text-sm text-ink-soft">
              Codes come from supplier lots we scan and verify — never grey-market resales.
            </p>
          </div>
        </Tile>
        <Tile tint="card" className="flex items-start gap-3 p-5">
          <Gift className="mt-0.5 size-5 shrink-0 text-accent" aria-hidden />
          <div>
            <p className="font-semibold text-ink">Gifting works</p>
            <p className="text-sm text-ink-soft">
              Claim links can sit in an email or chat until the receiver is ready to redeem.
            </p>
          </div>
        </Tile>
        <Tile tint="card" className="flex items-start gap-3 p-5">
          <Globe className="mt-0.5 size-5 shrink-0 text-warn" aria-hidden />
          <div>
            <p className="font-semibold text-ink">Region labeled</p>
            <p className="text-sm text-ink-soft">
              The store country is printed on every card page before the denomination grid.
            </p>
          </div>
        </Tile>
      </ul>
    </div>
  );
}
