"use client";

import { useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Cart, ShieldCheck, Zap } from "@/components/icon";
import { PriceTag } from "@/components/ui/price";
import { EmptyState } from "@/components/ui/empty-state";
import { ButtonLink } from "@/components/ui/button";
import { useCart } from "./cart-store";

/* ChCartDrawer — slide-over quick cart (huge_plan PAGE-034).
   Controlled by the `?drawer=cart` query param on the page that mounts it
   (server passes `open`), so it overlays the same page without navigation.  */

export function ChCartDrawer({ open, returnPath = "/cart" }: { open: boolean; returnPath?: string }) {
  const { lines, ready, totals, setQty } = useCart();
  const router = useRouter();

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") router.push(returnPath);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, returnPath, router]);

  if (!open) return null;

  const { subtotalCents, count } = totals;

  return (
    <div className="fixed inset-0 z-50 flex justify-end" role="dialog" aria-modal="true" aria-label="Quick cart">
      <Link
        href={returnPath}
        aria-label="Close quick cart overlay"
        className="absolute inset-0 cursor-default bg-ink/40 opacity-100 transition-opacity duration-200 ease-expo"
      />
      <aside
        aria-label="Quick cart contents"
        className="relative m-2 flex h-[calc(100%-1rem)] w-full max-w-sm flex-col overflow-y-auto rounded-tile bg-card p-5 shadow-lift"
      >
        <div className="mb-4 flex items-center justify-between">
          <h2 className="flex items-center gap-2 font-display text-xl font-bold text-ink">
            <Cart className="size-5" aria-hidden /> Quick cart
            <span className="tnum text-sm font-semibold text-ink-faint">
              ({ready ? count : "…"})
            </span>
          </h2>
          <Link
            href={returnPath}
            className="flex size-11 cursor-pointer items-center justify-center rounded-pill border border-line bg-card-muted text-ink-soft transition-colors hover:text-ink"
            aria-label="Close quick cart"
          >
            <ArrowRight className="size-4 rotate-180" aria-hidden />
          </Link>
        </div>

        {!ready ? (
          <p className="text-sm text-ink-soft" aria-live="polite">
            Loading cart…
          </p>
        ) : lines.length === 0 ? (
          <EmptyState
            icon={<Cart className="size-8" />}
            title="Cart is empty"
            body="Add a top-up, gift card or streaming pack from any store page."
          />
        ) : (
          <>
            <ul className="space-y-2">
              {lines.map((l) => (
                <li
                  key={l.id}
                  className="flex items-center justify-between gap-3 rounded-tile-md bg-card-muted px-3 py-2.5"
                >
                  <div className="min-w-0">
                    <p className="truncate text-xs font-semibold text-ink-faint">{l.game}</p>
                    <p className="truncate text-sm font-semibold text-ink">{l.label}</p>
                    <div className="tnum mt-1 flex items-center gap-2 text-2xs text-ink-faint">
                      <button
                        type="button"
                        aria-label={`Decrease ${l.label}`}
                        disabled={l.qty <= 1}
                        onClick={() => setQty(l.id, l.qty - 1)}
                        className="tnum flex size-6 cursor-pointer items-center justify-center rounded-pill border border-line text-xs font-bold transition-colors hover:bg-card disabled:opacity-40"
                      >
                        −
                      </button>
                      <span className="tnum font-bold text-ink">×{l.qty}</span>
                      <button
                        type="button"
                        aria-label={`Increase ${l.label}`}
                        disabled={l.qty >= 10}
                        onClick={() => setQty(l.id, l.qty + 1)}
                        className="tnum flex size-6 cursor-pointer items-center justify-center rounded-pill border border-line text-xs font-bold transition-colors hover:bg-card disabled:opacity-40"
                      >
                        +
                      </button>
                    </div>
                  </div>
                  <PriceTag cents={l.unitPriceCents * l.qty} size="sm" />
                </li>
              ))}
            </ul>

            <div className="tnum mt-4 flex items-center justify-between border-t border-line pt-3 text-sm">
              <span className="text-ink-soft">Subtotal</span>
              <span className="font-display font-bold text-ink">
                {`$${(subtotalCents / 100).toFixed(2)}`}
              </span>
            </div>
          </>
        )}

        <div className="mt-6 space-y-2">
          <ButtonLink href="/checkout" size="lg" className="w-full">
            Checkout {ready && subtotalCents > 0 ? `$${(subtotalCents / 100).toFixed(2)}` : ""}
          </ButtonLink>
          <ButtonLink href="/cart" variant="secondary" size="md" className="w-full">
            View full cart
          </ButtonLink>
        </div>

        <ul className="mt-4 flex flex-wrap gap-1.5 text-2xs">
          <li className="flex items-center gap-1 rounded-pill bg-ok-soft px-2.5 py-1 font-semibold text-ok">
            <ShieldCheck className="size-3.5" aria-hidden /> Escrow-protected
          </li>
          <li className="flex items-center gap-1 rounded-pill bg-accent-soft px-2.5 py-1 font-semibold text-accent">
            <Zap className="size-3.5" aria-hidden /> Under 60s
          </li>
        </ul>
      </aside>
    </div>
  );
}
