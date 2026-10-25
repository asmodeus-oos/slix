"use client";

/* PAGE-062 view — wishlist grid with notify toggles (local state).      */

import { useState } from "react";
import Link from "next/link";
import { Bell, Heart, Zap } from "@/components/icon";
import { ButtonLink } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { PriceTag, formatUSD } from "@/components/ui/price";
import { EmptyState } from "@/components/ui/empty-state";
import { getCatalogItem, detailHrefOf } from "@/lib/catalog";
import { AC_WISHLIST_SEED, type AcWishlistSeed } from "@/components/account/demo-data";

export function AcWishlist() {
  const [items, setItems] = useState<AcWishlistSeed[]>(AC_WISHLIST_SEED);

  function toggleNotify(slug: string) {
    setItems((its) => its.map((i) => (i.slug === slug ? { ...i, notify: !i.notify } : i)));
  }

  const enriched = items.map((w) => {
    const item = getCatalogItem(w.slug);
    const deno = item?.denominations.find((d) => d.sku === w.sku);
    return { seed: w, item, deno };
  }).filter((e) => e.item && e.deno);

  if (enriched.length === 0) {
    return (
      <EmptyState
        icon={<Heart className="size-6" />}
        title="Wishlist is empty"
        body="Star a denomination while you browse and price-drop alerts follow it here."
        action={<ButtonLink href="/games" size="sm">Browse the catalog</ButtonLink>}
      />
    );
  }

  const watchTotal = enriched.reduce((s, e) => s + e.deno!.priceCents, 0);

  return (
    <>
      <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {enriched.map(({ seed, item, deno }) => {
          const drop = deno!.compareAtCents && deno!.compareAtCents > deno!.priceCents
            ? Math.round((1 - deno!.priceCents / deno!.compareAtCents) * 100)
            : 0;
          return (
            <li key={`${seed.slug}-${seed.sku}`} className="flex flex-col rounded-tile bg-card p-5 shadow-tile">
              <div className="flex items-start justify-between gap-3">
                <p className="min-w-0 truncate font-display font-bold text-ink">{item!.name}</p>
                {item!.badge && <Badge tone={item!.badge === "Hot" ? "warn" : "accent"} dot={false}>{item!.badge}</Badge>}
              </div>
              <p className="mt-1 text-xs text-ink-soft">{deno!.label} <span className="tnum">({item!.currency})</span></p>

              <div className="mt-3 flex items-end gap-2">
                <PriceTag cents={deno!.priceCents} compareAtCents={deno!.compareAtCents} size="md" />
                {drop > 0 && (
                  <span className="tnum flex items-center gap-1 rounded-pill bg-ok-soft px-2 py-0.5 text-2xs font-semibold text-ok">
                    <Zap className="size-3" aria-hidden /> −{drop}%
                  </span>
                )}
              </div>

              <label className="mt-4 flex min-h-11 cursor-pointer items-center justify-between gap-3 rounded-tile-md bg-card-muted px-3 py-2">
                <span className="flex items-center gap-2 text-xs font-medium text-ink-soft">
                  <Bell className="size-3.5" aria-hidden /> Notify on price drops
                </span>
                <span className="relative inline-flex cursor-pointer items-center">
                  <input
                    type="checkbox"
                    checked={seed.notify}
                    onChange={() => toggleNotify(seed.slug)}
                    className="peer sr-only"
                    aria-label={`Price-drop alerts for ${item!.name} ${deno!.label}`}
                  />
                  <span
                    aria-hidden
                    className={`h-6 w-10 rounded-pill transition-colors duration-200 ease-expo peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-accent ${seed.notify ? "bg-ok" : "bg-line"}`}
                  />
                  <span
                    aria-hidden
                    className={`absolute start-1 size-4 rounded-pill bg-card transition-transform duration-200 ease-expo ${seed.notify ? "translate-x-4" : ""}`}
                  />
                </span>
              </label>

              <div className="mt-auto flex gap-2 pt-4">
                <ButtonLink
                  href={detailHrefOf(item!)}
                  size="sm"
                  className="flex-1"
                >
                  Move to cart
                </ButtonLink>
                <Link
                  href="/account/player-book"
                  className="inline-flex min-h-9 cursor-pointer items-center rounded-pill px-2 text-xs font-semibold text-accent"
                >
                  Player ID
                </Link>
              </div>
            </li>
          );
        })}
      </ul>

      <p className="tnum mt-4 text-2xs text-ink-faint">
        Lowest watch total {formatUSD(watchTotal, { compact: true })} · alerts fire on email + web push
      </p>
    </>
  );
}
