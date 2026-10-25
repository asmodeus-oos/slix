"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { formatUSD } from "@/components/ui/price";
import { Check, Clock } from "@/components/icon";

/* ── StickyCheckoutBar — the studio's single primary action ─────────────────
   Sticky near the page bottom (in-flow once the page ends). Adds via the
   slix:cart bus + increments localStorage "slix-cart-count", which
   components/ui/cart-badge.tsx consumes. After the click the aria-live
   region swaps to the reserve microcopy.                                  */

const CART_COUNT_KEY = "slix-cart-count";

export function StickyCheckoutBar({
  itemLabel,
  priceCents,
  feeCents = 0,
  ready,
  disabledHint,
  reserveNote,
}: {
  itemLabel: string;
  priceCents: number;
  feeCents?: number;
  ready: boolean;
  disabledHint: string;
  reserveNote: string;
}) {
  const [added, setAdded] = useState(false);

  useEffect(() => {
    if (!added) return;
    const timer = setTimeout(() => setAdded(false), 6000);
    return () => clearTimeout(timer);
  }, [added]);

  function addToCart() {
    const next = Number(window.localStorage.getItem(CART_COUNT_KEY) ?? "0") + 1;
    window.localStorage.setItem(CART_COUNT_KEY, String(next));
    window.dispatchEvent(new CustomEvent("slix:cart", { detail: { add: true } }));
    setAdded(true);
  }

  const total = priceCents + feeCents;

  return (
    <div className="sticky bottom-4 z-30 mt-3 md:mt-4">
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2 rounded-tile border border-line bg-card/95 p-3 shadow-lift backdrop-blur-sm md:flex-nowrap">
        <div className="min-w-0 flex-1">
          {added ? (
            <p className="flex items-center gap-1.5 text-sm font-semibold text-ink">
              <Check className="size-4 text-ok" aria-hidden />
              Added to cart — {reserveNote}
            </p>
          ) : (
            <>
              <p className="truncate text-sm font-semibold text-ink">{itemLabel}</p>
              <p className="text-2xs text-ink-faint">
                {ready ? "Delivery starts the moment payment clears." : disabledHint}
              </p>
            </>
          )}
        </div>

        <p className="tnum font-display text-lg font-bold text-ink">
          {formatUSD(total)}
          {feeCents > 0 && (
            <span className="ms-2 text-2xs font-medium text-ink-faint">
              incl. {formatUSD(feeCents)} fee
            </span>
          )}
        </p>

        <Button size="md" disabled={!ready || added} onClick={addToCart} aria-live="polite">
          {added ? "Added" : "Add to cart"}
        </Button>

        <p className="hidden items-center gap-1 text-2xs text-ink-faint md:flex">
          <Clock className="size-3.5" aria-hidden />
          Held 10 min in checkout
        </p>
      </div>
      <span className="sr-only" role="status" aria-live="polite">
        {added ? `Added to cart — ${reserveNote}` : ready ? "Ready to add to cart" : disabledHint}
      </span>
    </div>
  );
}
