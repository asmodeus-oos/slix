"use client";

import { useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Cart, Close, ShieldCheck, Zap } from "@/components/icon";
import { PriceTag } from "@/components/ui/price";
import { EmptyState } from "@/components/ui/empty-state";
import { ButtonLink } from "@/components/ui/button";
import { useCart } from "./cart-store";

/* ChCartDrawer — KVIST-style slide-over quick cart drawer */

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
      {/* Backdrop */}
      <Link
        href={returnPath}
        aria-label="Close quick cart overlay"
        className="absolute inset-0 cursor-default bg-ink/25 backdrop-blur-sm transition-opacity duration-300"
      />

      {/* Slide-in Tile Drawer matching KVIST */}
      <aside
        aria-label="Quick cart contents"
        className="relative z-10 m-0 flex h-full w-full sm:m-3 sm:h-[calc(100%-1.5rem)] sm:w-[min(560px,calc(100vw-24px))] flex-col rounded-none sm:rounded-[32px] border-0 sm:border border-line bg-card p-5 sm:p-6 shadow-lift overflow-hidden"
      >
        {/* Drawer Header with Rotating Close Button */}
        <div className="flex items-center justify-between border-b border-line pb-4">
          <h2 className="flex items-center gap-2.5 font-display text-2xl font-bold tracking-tight text-ink">
            <Cart className="size-5" aria-hidden /> Your Cart
            <span className="font-mono text-[13px] font-semibold text-ink-faint">
              ({ready ? count : "…"})
            </span>
          </h2>
          <Link
            href={returnPath}
            className="grid size-10 cursor-pointer place-items-center rounded-full bg-canvas text-ink transition-transform hover:rotate-90 hover:scale-105 duration-200"
            aria-label="Close quick cart"
          >
            <Close className="size-4" aria-hidden />
          </Link>
        </div>

        {/* Scrollable Items */}
        <div className="flex-1 overflow-y-auto py-4">
          {!ready ? (
            <p className="text-sm text-ink-soft py-6 text-center" aria-live="polite">
              Loading cart…
            </p>
          ) : lines.length === 0 ? (
            <div className="py-12">
              <EmptyState
                icon={<Cart className="size-8" />}
                title="Your cart is empty"
                body="Add top-ups, game vouchers, or digital cards from any store section."
              />
            </div>
          ) : (
            <ul className="space-y-2.5">
              {lines.map((l) => (
                <li
                  key={l.id}
                  className="flex items-center justify-between gap-3 rounded-2xl border border-line/60 bg-canvas/60 p-3.5 transition-colors hover:bg-canvas"
                >
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-mono text-[11px] uppercase tracking-wider text-ink-faint">{l.game}</p>
                    <p className="truncate text-[14px] font-semibold text-ink">{l.label}</p>
                    <div className="tnum mt-1.5 flex items-center gap-2 text-2xs text-ink-faint">
                      <button
                        type="button"
                        aria-label={`Decrease ${l.label}`}
                        disabled={l.qty <= 1}
                        onClick={() => setQty(l.id, l.qty - 1)}
                        className="grid size-6 cursor-pointer place-items-center rounded-full border border-line/80 bg-card text-xs font-bold text-ink transition-colors hover:bg-ink hover:text-canvas disabled:opacity-30"
                      >
                        −
                      </button>
                      <span className="font-mono font-bold text-ink">×{l.qty}</span>
                      <button
                        type="button"
                        aria-label={`Increase ${l.label}`}
                        disabled={l.qty >= 10}
                        onClick={() => setQty(l.id, l.qty + 1)}
                        className="grid size-6 cursor-pointer place-items-center rounded-full border border-line/80 bg-card text-xs font-bold text-ink transition-colors hover:bg-ink hover:text-canvas disabled:opacity-30"
                      >
                        +
                      </button>
                    </div>
                  </div>
                  <PriceTag cents={l.unitPriceCents * l.qty} size="sm" />
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Footer Summary & Checkout CTA */}
        {lines.length > 0 && (
          <div className="border-t border-line pt-4 space-y-3">
            <div className="flex items-center justify-between text-[15px]">
              <span className="text-ink-soft">Subtotal</span>
              <span className="font-display text-xl font-bold tracking-tight text-ink">
                {`$${(subtotalCents / 100).toFixed(2)}`}
              </span>
            </div>

            <ButtonLink href="/checkout" variant="accent" size="lg" className="w-full h-13 text-[15px] font-semibold shadow-tile">
              Checkout · ${ (subtotalCents / 100).toFixed(2) }
            </ButtonLink>
            <ButtonLink href="/cart" variant="secondary" size="md" className="w-full text-center">
              View full bag
            </ButtonLink>

            <div className="flex items-center justify-center gap-2 pt-1">
              <span className="inline-flex items-center gap-1 rounded-full bg-ok-soft px-2.5 py-0.5 font-mono text-[10px] text-ok">
                <ShieldCheck className="size-3" aria-hidden /> Escrow-protected
              </span>
              <span className="inline-flex items-center gap-1 rounded-full bg-accent-soft px-2.5 py-0.5 font-mono text-[10px] text-accent">
                <Zap className="size-3" aria-hidden /> Instant Delivery
              </span>
            </div>
          </div>
        )}
      </aside>
    </div>
  );
}
