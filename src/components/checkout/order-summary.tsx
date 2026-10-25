"use client";

import { useState } from "react";
import { ShieldCheck, Zap, Cart } from "@/components/icon";
import { Tile } from "@/components/ui/tile";
import { ButtonLink } from "@/components/ui/button";
import { PriceTag, formatUSD } from "@/components/ui/price";
import { Skeleton } from "@/components/ui/skeleton";
import { EmptyState } from "@/components/ui/empty-state";
import { useCart, type CartLine, estSurchargeCents } from "./cart-store";
import { ChPromoField } from "./promo-field";

/* ChOrderSummary — sticky cart tile with promo + totals (huge_plan PAGE-033/036).
   tnum everywhere; line prices come from catalog.ts via the cart store.     */

export function ChOrderSummary({
  ctaHref = "/checkout",
  ctaLabel = "Proceed to checkout",
  className = "",
}: {
  ctaHref?: string;
  ctaLabel?: string;
  className?: string;
}) {
  const { lines, ready, totals } = useCart();
  const [promoApplied, setPromoApplied] = useState(false);
  const { subtotalCents, count } = totals;
  const discountCents = promoApplied ? Math.round(subtotalCents * 0.1) : 0;

  return (
    <Tile tint="card" className={`p-5 md:sticky md:top-24 ${className}`}>
      <div className="mb-3 flex items-center justify-between">
        <h2 className="font-display text-lg font-bold text-ink">Order summary</h2>
        <span className="tnum text-xs font-semibold text-ink-soft" aria-live="polite">
          {ready ? count : "…"} item{count === 1 ? "" : "s"}
        </span>
      </div>

      {!ready ? (
        <div className="space-y-2" aria-hidden>
          <Skeleton className="h-12" />
          <Skeleton className="h-12" />
        </div>
      ) : lines.length === 0 ? (
        <EmptyState
          icon={<Cart className="size-8" />}
          title="Cart is empty"
          body="Add a top-up or card, then it will show up right here."
        />
      ) : (
        <>
          <ul className="mb-3 space-y-2">
            {lines.map((l: CartLine) => (
              <li
                key={l.id}
                className="flex items-center justify-between gap-2 rounded-tile-md bg-card-muted px-3 py-2.5"
              >
                <div className="min-w-0">
                  <p className="truncate text-xs font-semibold text-ink-faint">{l.game}</p>
                  <p className="text-sm font-semibold text-ink">
                    {l.label}
                    {l.qty > 1 && <span className="tnum text-ink-faint"> × {l.qty}</span>}
                  </p>
                  {l.playerId && (
                    <p className="tnum font-mono text-2xs text-ink-faint">ID {l.playerId}</p>
                  )}
                </div>
                <PriceTag cents={l.unitPriceCents * l.qty} size="sm" />
              </li>
            ))}
          </ul>

          <div className="mb-3">
            <ChPromoField onDiscount={setPromoApplied} />
          </div>

          <TotalsLines subtotalCents={subtotalCents} discountCents={discountCents} />

          <ButtonLink href={ctaHref} className="mt-4 w-full">
            {ctaLabel}
          </ButtonLink>
        </>
      )}
    </Tile>
  );
}

export function TotalsLines({
  subtotalCents,
  discountCents = 0,
  feeCents,
}: {
  subtotalCents: number;
  discountCents?: number;
  feeCents?: number;
}) {
  const surcharge = feeCents ?? estSurchargeCents(subtotalCents);
  const total = Math.max(0, subtotalCents - discountCents) + surcharge;
  const hasDiscount = discountCents > 0;
  return (
    <dl className="tnum space-y-1.5 border-t border-line pt-3 text-sm">
      <div className="flex justify-between">
        <dt className="text-ink-soft">Subtotal</dt>
        <dd className="font-medium text-ink">{formatUSD(subtotalCents, { compact: true })}</dd>
      </div>
      {hasDiscount && (
        <div className="flex justify-between">
          <dt className="text-ink-soft">WELCOME10 discount</dt>
          <dd className="font-medium text-ok">−{formatUSD(discountCents, { compact: true })}</dd>
        </div>
      )}
      <div className="flex justify-between">
        <dt className="text-ink-soft">Gateway surcharge (est.)</dt>
        <dd className="font-medium text-ink">{formatUSD(surcharge, { compact: true })}</dd>
      </div>
      <div className="flex justify-between border-t border-line pt-1.5 text-base">
        <dt className="font-semibold text-ink">Estimated total</dt>
        <dd className="font-display font-bold text-ink">{formatUSD(total, { compact: true })}</dd>
      </div>
    </dl>
  );
}

/* Trust strip used under checkout CTAs (huge_plan PAGE-033 "trust badges"). */
export function CheckoutTrustStrip({ className = "" }: { className?: string }) {
  return (
    <ul className={`flex flex-wrap gap-1.5 ${className}`}>
      {[
        { icon: <ShieldCheck className="size-3.5 text-ok" />, t: "Escrow-protected" },
        { icon: <Zap className="size-3.5 text-accent" />, t: "Under-60s delivery" },
        { icon: <ShieldCheck className="size-3.5 text-warn" />, t: "Official sources" },
      ].map((c) => (
        <li
          key={c.t}
          className="flex items-center gap-1.5 rounded-pill bg-card-muted px-2.5 py-1.5 text-2xs font-medium text-ink-soft"
        >
          {c.icon}
          {c.t}
        </li>
      ))}
    </ul>
  );
}
