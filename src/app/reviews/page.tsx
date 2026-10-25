/* PAGE-015 done — /reviews customer reviews & proof of delivery */

import { Suspense } from "react";
import { SfPageHero } from "@/components/storefront/SfPageHero";
import { SfGridSkeleton } from "@/components/storefront/SfGridSkeleton";
import { Tile } from "@/components/ui/tile";
import { EmptyState } from "@/components/ui/empty-state";
import { getReviews, type VerifiedReview } from "@/lib/storefront-cache";
import { Star, Quote, Clock, Check } from "@/components/icon";

export const metadata = { title: "Reviews" };

function Stars({ rating }: { rating: number }) {
  return (
    <p className="tnum flex items-center gap-0.5" aria-label={`Rated ${rating} out of 5`}>
      {[1, 2, 3, 4, 5].map((n) => (
        <Star
          key={n}
          className={`size-4 ${n <= Math.round(rating) ? "text-butter" : "text-card-muted"}`}
          aria-hidden
        />
      ))}
      <span className="ml-1.5 text-2xs font-semibold text-ink-soft">{rating}</span>
    </p>
  );
}

function ReviewCard({ r }: { r: VerifiedReview }) {
  return (
    <li>
      <Tile tint="card" className="flex h-full flex-col gap-3 p-5">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-ink">{r.alias}</p>
            <p className="truncate text-2xs text-ink-faint">{r.item} · {r.date}</p>
          </div>
          <Quote className="size-4 shrink-0 text-card-muted" aria-hidden />
        </div>
        <Stars rating={r.rating} />
        <p className="text-sm leading-relaxed text-ink-soft">“{r.text}”</p>
        {/* Delivery receipt proof */}
        <p className="tnum mt-auto flex items-center gap-1.5 text-2xs text-ok">
          <Check className="size-3" aria-hidden />
          Delivered in {r.deliveredInMin < 1 ? "under a minute" : `${r.deliveredInMin} min`} · verified buyer
        </p>
      </Tile>
    </li>
  );
}

async function ReviewsBody() {
  const { reviews, stats } = await getReviews();

  if (reviews.length === 0) {
    return (
      <EmptyState
        icon={<Star className="size-8" aria-hidden />}
        title="No reviews yet"
        body="Every delivery receipt becomes an invitation to review — check back after your order."
      />
    );
  }

  return (
    <>
      {/* Aggregate stats strip */}
      <ul className="grid gap-3 sm:grid-cols-4">
        <Tile tint="sand" className="p-5">
          <p className="tnum font-display text-3xl font-bold text-ink">{stats.total}</p>
          <p className="text-2xs text-ink-faint">verified reviews on this page</p>
        </Tile>
        <Tile tint="butter" className="p-5">
          <p className="tnum font-display text-3xl font-bold text-ink">{stats.average}</p>
          <p className="text-2xs text-ink-faint">average rating out of 5</p>
        </Tile>
        <Tile tint="sage" className="p-5">
          <p className="tnum font-display text-3xl font-bold text-ink">{stats.underSixty}%</p>
          <p className="text-2xs text-ink-faint">of orders delivered inside 60s</p>
        </Tile>
        <Tile tint="sky" className="p-5">
          <p className="tnum font-display text-3xl font-bold text-ink">{stats.verifiedPct}%</p>
          <p className="text-2xs text-ink-faint">tied to a paid, delivered order</p>
        </Tile>
      </ul>

      <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {reviews.map((r) => (
          <ReviewCard key={r.id} r={r} />
        ))}
      </ul>
    </>
  );
}

export default function ReviewsPage() {
  return (
    <div className="w-full px-4 sm:px-6 lg:px-8 xl:px-12 2xl:px-16 pb-4 pt-6 md:pt-10">
      <SfPageHero
        eyebrow="Proof of delivery"
        badge={{ tone: "accent", label: "Only delivered orders can review" }}
        tint="butter"
        title="Reviews &amp; delivery receipts"
        intro="Verified-buyer reviews with delivery receipt timestamps — the time between payment and the credits landing, shown on every card. Nothing here is curated: the newest receipts sit at the top with their minutes attached."
      />

      <div className="mt-6">
        <Suspense fallback={<SfGridSkeleton count={6} cardClass="h-56" />}>
          <ReviewsBody />
        </Suspense>
      </div>

      <Tile tint="card" className="mt-10 p-6 md:p-7">
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div className="max-w-2xl">
            <h2 className="font-display text-lg font-bold text-ink">How timestamps work</h2>
            <p className="mt-1 text-sm leading-relaxed text-ink-soft">
              The “delivered in” line measures from payment confirmation to the delivery webhook
              that credited your account — the same stepper your order page renders live. Aggregate
              latency per gateway is published separately on the{" "}
              <a href="/status" className="font-semibold text-accent underline-offset-2 hover:underline">
                status page
              </a>
              .
            </p>
          </div>
          <p className="tnum flex shrink-0 items-center gap-2 text-2xs text-ink-faint">
            <Clock className="size-3.5" aria-hidden />
            Median across all gateways: 25s
          </p>
        </div>
      </Tile>
    </div>
  );
}
