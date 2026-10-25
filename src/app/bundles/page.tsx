/* PAGE-009 done — /bundles bundles & gaming pass packs */

import { Suspense } from "react";
import { SfPageHero } from "@/components/storefront/SfPageHero";
import { SfGridSkeleton } from "@/components/storefront/SfGridSkeleton";
import { Tile } from "@/components/ui/tile";
import { EmptyState } from "@/components/ui/empty-state";
import { Badge } from "@/components/ui/badge";
import { PriceTag, formatUSD } from "@/components/ui/price";
import { getBundles } from "@/lib/storefront-cache";
import { Zap, Check, Coins } from "@/components/icon";

export const metadata = { title: "Bundles" };

const tintBg: Record<string, string> = {
  sand: "bg-sand",
  sage: "bg-sage",
  sky: "bg-sky",
  blush: "bg-blush",
  butter: "bg-butter",
};

/* Spec: package contents breakdown + value vs bundled price savings +
   one-click checkout. One-click lands on the bundle's destination page
   with its buy flow (checkout receives the full package this phase).   */

async function BundlesBody() {
  const bundles = await getBundles();

  if (bundles.length === 0) {
    return (
      <EmptyState
        icon={<Coins className="size-8" aria-hidden />}
        title="No bundles are live right now"
        body="We retire a bundle the moment its two-item alternative gets cheaper on our own shelves — check back next rotation."
      />
    );
  }

  return (
    <>
      <p className="tnum mb-3 text-xs text-ink-faint" aria-live="polite">
        {bundles.length} packs · priced against our own shelves, retired when the math flips
      </p>
      <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {bundles.map((b) => {
          const saveCents = b.valueCents - b.priceCents;
          const savePct = Math.round((1 - b.priceCents / b.valueCents) * 100);
          return (
            <li key={b.slug}>
              <Tile tint="card" className="flex h-full flex-col gap-4 p-5">
                <div className="flex items-start gap-3">
                  <span
                    aria-hidden
                    className={`flex size-11 shrink-0 items-center justify-center rounded-tile-md text-ink ${tintBg[b.tint]}`}
                  >
                    <Coins className="size-5" />
                  </span>
                  <div className="min-w-0">
                    <h2 className="font-display text-sm font-bold leading-snug text-ink">{b.name}</h2>
                    <p className="mt-0.5 text-2xs text-ink-faint">{b.tagline}</p>
                  </div>
                </div>

                {/* Package contents breakdown */}
                <div>
                  <p className="mb-1.5 text-2xs font-semibold tracking-widest text-ink-faint uppercase">
                    Package contents
                  </p>
                  <ul className="flex flex-col gap-1.5">
                    {b.contents.map((c) => (
                      <li key={c.label} className="flex items-start gap-2 text-sm text-ink">
                        <Check className="mt-0.5 size-3.5 shrink-0 text-ok" aria-hidden />
                        <span>
                          {c.label}
                          {c.note && <span className="text-ink-faint"> · {c.note}</span>}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Value vs bundled price */}
                <div className="rounded-tile-md bg-card-muted p-3.5">
                  <p className="text-2xs text-ink-faint">
                    Items bought separately: <span className="tnum line-through">{formatUSD(b.valueCents)}</span>
                  </p>
                  <div className="mt-1 flex items-end justify-between gap-2">
                    <PriceTag cents={b.priceCents} compareAtCents={b.valueCents} size="md" />
                    <p className="tnum text-2xs font-semibold text-ok">
                      Save {formatUSD(saveCents, { compact: true })} (−{savePct}%)
                    </p>
                  </div>
                </div>

                <p className="text-2xs text-ink-faint">
                  <Badge tone="warn" dot={false} className="mr-1.5">
                    {b.limitPerUser}
                  </Badge>
                </p>

                <a
                  href={`${b.href}#buy`}
                  className="mt-auto inline-flex h-11 cursor-pointer items-center justify-center gap-2 rounded-pill bg-accent px-6 text-sm font-semibold text-accent-foreground transition-all duration-150 hover:brightness-110 active:scale-[0.98]"
                >
                  <Zap className="size-4" aria-hidden />
                  One-click checkout
                </a>
              </Tile>
            </li>
          );
        })}
      </ul>
    </>
  );
}

export default function BundlesPage() {
  return (
    <div className="w-full px-4 sm:px-6 lg:px-8 xl:px-12 2xl:px-16 pb-4 pt-6 md:pt-10">
      <SfPageHero
        eyebrow="Pass packs"
        badge={{ tone: "accent", label: "Priced against our own shelves" }}
        tint="sky"
        title="Bundles &amp; gaming pass packs"
        intro="Multi-product packs — pass credit plus bonus currency in one order, one Player ID, one receipt. Every line item is listed so you can audit exactly what lands before you pay."
      />

      <div className="mt-6">
        <Suspense fallback={<SfGridSkeleton count={6} cardClass="h-80" />}>
          <BundlesBody />
        </Suspense>
      </div>

      <Tile tint="butter" className="mt-10 p-6 md:p-7">
        <h2 className="font-display text-lg font-bold text-ink">Bundle rules, plainly</h2>
        <ul className="mt-2 grid gap-2 text-sm text-ink-soft sm:grid-cols-2">
          <li>· Contents are delivered in one fulfillment run — no second delivery window.</li>
          <li>· Loyalty bonuses are credited by Slix, not the publisher — they appear as a separate line on your receipt.</li>
          <li>· Pass credits apply to the Player ID you confirm at checkout; they cannot be moved afterward.</li>
          <li>· Per-user limits are enforced per ID, not per card — trying to check out twice simply queues the second pack.</li>
        </ul>
      </Tile>
    </div>
  );
}
