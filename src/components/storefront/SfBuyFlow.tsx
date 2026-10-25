"use client";

/* SfBuyFlow — the conversion block shared by PAGE-004 (/game/[slug]) and
   PAGE-006 (/gift-cards/[slug]).
   Sections (spec): denomination matrix w/ selection ring → payment picker
   with live fee math → sticky bottom summary (item, target, price, CTA).
   Cart adds integrate with the header CartBadge contract:
   localStorage["slix-cart-count"] + window event "slix:cart".           */

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Zap, Shield, Wallet, Coins } from "@/components/icon";
import { formatUSD } from "@/components/ui/price";
import type { CatalogItem, Denomination } from "@/lib/catalog";

type PayMethod = { id: string; label: string; feePct: number; note: string; icon: React.ReactNode };

const METHODS: PayMethod[] = [
  { id: "card", label: "Card (Visa/MC)", feePct: 0, note: "3-D Secure v2, no data stored", icon: <Wallet className="size-4" aria-hidden /> },
  { id: "wallet-pay", label: "Apple Pay / Google Pay", feePct: 0, note: "Tokenized one-tap", icon: <Zap className="size-4" aria-hidden /> },
  { id: "paypal", label: "PayPal", feePct: 2, note: "+2% processor fee", icon: <Coins className="size-4" aria-hidden /> },
  { id: "crypto", label: "Crypto (USDT)", feePct: 1, note: "Releases after 1 confirmation", icon: <Zap className="size-4" aria-hidden /> },
  { id: "balance", label: "Slix balance", feePct: 0, note: "Instant, no fee", icon: <Wallet className="size-4" aria-hidden /> },
];

export function SfBuyFlow({
  item,
  target,
}: {
  item: CatalogItem;
  /** confirmed receiving account (resolved player ID / username) */
  target?: string;
}) {
  const router = useRouter();
  const [sku, setSku] = useState<string>(() => {
    const best = item.denominations.find((d) => d.tag === "best value") ?? item.denominations[0];
    return best?.sku ?? "";
  });
  const [method, setMethod] = useState<PayMethod>(METHODS[0]);
  const [added, setAdded] = useState(false);

  const selected: Denomination | undefined = useMemo(
    () => item.denominations.find((d) => d.sku === sku) ?? item.denominations[0],
    [item, sku]
  );

  const feeCents = selected ? Math.round((selected.priceCents * method.feePct) / 100) : 0;
  const totalCents = selected ? selected.priceCents + feeCents : 0;
  const savePct =
    selected?.compareAtCents && selected.compareAtCents > selected.priceCents
      ? Math.round((1 - selected.priceCents / selected.compareAtCents) * 100)
      : 0;

  function addToCart() {
    if (!selected) return;
    const next = Number(localStorage.getItem("slix-cart-count") ?? "0") + 1;
    localStorage.setItem("slix-cart-count", String(next));
    window.dispatchEvent(new Event("slix:cart"));
    setAdded(true);
    setTimeout(() => setAdded(false), 2400);
  }

  function buyNow() {
    if (!selected) return;
    const params = new URLSearchParams({ sku: selected.sku, item: item.slug, m: method.id });
    if (target) params.set("target", target);
    router.push(`/checkout?${params.toString()}`);
  }

  return (
    <div className="flex flex-col gap-6">
      {/* ── Section 2: denomination matrix ─────────────────────────────── */}
      <fieldset>
        <legend className="mb-3 font-display text-lg font-bold text-ink">
          Pick your {item.currency === "USD gift card" ? "voucher value" : `${item.currency} pack`}
        </legend>
        <div
          role="radiogroup"
          aria-label={`${item.name} denominations`}
          className="grid grid-cols-2 gap-2.5 sm:grid-cols-3"
        >
          {item.denominations.map((d) => {
            const active = d.sku === sku;
            const save = d.compareAtCents && d.compareAtCents > d.priceCents
              ? Math.round((1 - d.priceCents / d.compareAtCents) * 100)
              : 0;
            return (
              <label
                key={d.sku}
                className={`group relative flex cursor-pointer flex-col justify-between gap-2 rounded-tile-md border-2 p-3.5 transition-all duration-150 ease-expo hover:shadow-tile ${
                  active
                    ? "border-accent bg-accent-soft shadow-tile"
                    : "border-line bg-card hover:border-accent/40"
                }`}
              >
                <input
                  type="radio"
                  name="denomination"
                  value={d.sku}
                  checked={active}
                  onChange={() => setSku(d.sku)}
                  className="peer absolute start-2.5 top-2.5 size-4 accent-accent"
                  aria-describedby={`deno-${d.sku}-note`}
                />
                <div className="pt-4">
                  <p className="text-sm font-semibold leading-tight text-ink">{d.label}</p>
                  <p id={`deno-${d.sku}-note`} className="mt-0.5 text-2xs text-ink-faint">
                    {d.stock === "in-stock"
                      ? "Instant delivery"
                      : d.stock === "low"
                        ? "Low stock — order now"
                        : "Restocking soon"}
                    {d.bonus ? ` · ${d.bonus}` : ""}
                  </p>
                </div>
                <div className="flex items-baseline justify-between gap-2">
                  <p className="tnum font-display text-base font-bold text-ink">
                    {formatUSD(d.priceCents, { compact: true })}
                  </p>
                  {d.compareAtCents && save > 0 && (
                    <p className="tnum text-2xs font-semibold text-danger">−{save}%</p>
                  )}
                </div>
                {d.tag && (
                  <span
                    aria-hidden
                    className={`pointer-events-none absolute -top-2 right-2 rounded-pill px-2 py-0.5 text-2xs font-bold ${
                      d.tag === "hot"
                        ? "bg-warn text-canvas"
                        : d.tag === "best value"
                          ? "bg-ok text-canvas"
                          : "bg-ink text-canvas"
                    }`}
                  >
                    {d.tag}
                  </span>
                )}
              </label>
            );
          })}
        </div>
      </fieldset>

      {/* ── Section 3: payment picker ──────────────────────────────────── */}
      <fieldset>
        <legend className="mb-3 flex w-full items-center justify-between font-display text-lg font-bold text-ink">
          Pay how you want
          <span className="text-xs font-medium text-ink-faint">
            fees shown live · see{" "}
            <Link href="/payment-methods" className="text-accent underline-offset-2 hover:underline">
              all methods
            </Link>
          </span>
        </legend>
        <div
          role="radiogroup"
          aria-label="Payment methods"
          className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3"
        >
          {METHODS.map((m) => {
            const active = m.id === method.id;
            return (
              <label
                key={m.id}
                className={`flex min-h-11 cursor-pointer items-center gap-2.5 rounded-tile-md border-2 px-3.5 py-2.5 transition-colors ${
                  active ? "border-accent bg-accent-soft" : "border-line bg-card hover:border-accent/40"
                }`}
              >
                <input
                  type="radio"
                  name="method"
                  value={m.id}
                  checked={active}
                  onChange={() => setMethod(m)}
                  className="sr-only"
                />
                <span className="text-accent">{m.icon}</span>
                <span className="min-w-0">
                  <span className="block truncate text-xs font-semibold text-ink">{m.label}</span>
                  <span className="block truncate text-2xs text-ink-faint">
                    {m.feePct ? `+${m.feePct}% fee` : "No fee"} · {m.note}
                  </span>
                </span>
              </label>
            );
          })}
        </div>
      </fieldset>

      {/* ── Section 4: sticky checkout bar ─────────────────────────────── */}
      <div className="sticky bottom-3 z-10 rounded-tile bg-ink p-4 shadow-lift md:p-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-canvas">
              {selected?.label} · {item.name}
            </p>
            <p className="truncate text-2xs text-canvas/70">
              {target ? (
                <>
                  Delivering to{" "}
                  <span className="font-semibold text-canvas">&quot;{target}&quot;</span> — confirmed on next step
                </>
              ) : (
                "Receiving account confirmed at checkout"
              )}
            </p>
          </div>
          <div className="flex items-center gap-4">
            <p className="tnum text-end">
              <span className="block font-display text-2xl font-bold text-canvas">
                {formatUSD(totalCents, { compact: true })}
              </span>
              <span className="block text-2xs text-canvas/70">
                {feeCents ? `incl. ${formatUSD(feeCents, { compact: true })} fee` : "no fees"}
                {savePct ? ` · saved ${savePct}%` : ""}
              </span>
            </p>
            <div className="flex flex-col gap-2 sm:flex-row">
              <button
                type="button"
                onClick={addToCart}
                className="h-11 cursor-pointer rounded-pill border-2 border-canvas/25 px-5 text-sm font-medium text-canvas transition-all duration-150 hover:bg-canvas/10 active:scale-[0.98]"
              >
                {added ? "Added to cart" : "Add to cart"}
              </button>
              <button
                type="button"
                onClick={buyNow}
                className="h-11 cursor-pointer rounded-pill bg-accent px-6 text-sm font-semibold text-accent-foreground transition-all duration-150 hover:brightness-110 active:scale-[0.98]"
              >
                Buy now
              </button>
            </div>
          </div>
        </div>
        <p className="mt-3 flex items-center gap-1.5 text-2xs text-canvas/60">
          <Shield className="size-3.5" aria-hidden />
          Escrow-protected: funds release to the supplier only after your credits confirm.
        </p>
      </div>
    </div>
  );
}
