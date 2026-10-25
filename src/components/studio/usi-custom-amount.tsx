"use client";

import { useId, useMemo, useState } from "react";
import { GAMES, type CatalogItem } from "@/lib/catalog";
import { STUDIO_SLUGS, computeBundle, type ComputedBundle } from "@/lib/studio-config";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { Coins, Clock } from "@/components/icon";

/* ── CustomAmountCalculator (PAGE-031) ───────────────────────────────────────
   One slider per studio title: the user drags a non-standard target and a
   bounded DP computes the cheapest combination of stock SKUs that lands at
   or above it. Add to cart through the shared slix:cart bus.               */

const CART_COUNT_KEY = "slix-cart-count";

const OPTIONS: CatalogItem[] = GAMES.filter((g) => STUDIO_SLUGS.includes(g.slug));

export function CustomAmountCalculator() {
  const uid = useId().replace(/[:]/g, "");
  const [slug, setSlug] = useState(OPTIONS[0].slug);
  const [added, setAdded] = useState(false);

  const game = OPTIONS.find((g) => g.slug === slug) ?? OPTIONS[0];
  const pickable = useMemo(
    () => game.denominations.filter((d) => d.stock !== "restocking"),
    [game]
  );
  const minUnits = Math.min(...pickable.map((d) => d.amount));
  const maxUnits = Math.max(...pickable.map((d) => d.amount));

  const [units, setUnits] = useState(minUnits);

  const bundle: ComputedBundle | null = useMemo(
    () => computeBundle(pickable, units),
    [pickable, units]
  );
  const extra = bundle ? bundle.deliveredUnits - bundle.targetUnits : 0;

  function selectGame(nextSlug: string) {
    setSlug(nextSlug);
    const next = OPTIONS.find((g) => g.slug === nextSlug);
    if (!next) return;
    const nextPickable = next.denominations.filter((d) => d.stock !== "restocking");
    const nextMin = Math.min(...nextPickable.map((d) => d.amount));
    setUnits(Math.min(Math.max(units, nextMin), Math.max(...nextPickable.map((d) => d.amount))));
  }

  function addToCart() {
    const next = Number(window.localStorage.getItem(CART_COUNT_KEY) ?? "0") + 1;
    window.localStorage.setItem(CART_COUNT_KEY, String(next));
    window.dispatchEvent(new CustomEvent("slix:cart", { detail: { add: true } }));
    setAdded(true);
  }

  return (
    <div className="grid gap-5 md:grid-cols-5">
      <div className="md:col-span-2 flex flex-col gap-4">
        <div className="flex flex-col gap-1.5">
          <label htmlFor={`${uid}-game`} className="text-sm font-medium text-ink-soft">
            Title
          </label>
          <select
            id={`${uid}-game`}
            value={slug}
            onChange={(e) => selectGame(e.target.value)}
            className="h-12 w-full cursor-pointer rounded-tile-md border border-line bg-card px-3 text-sm font-medium text-ink focus-visible:border-accent focus-visible:outline-hidden"
          >
            {OPTIONS.map((g) => (
              <option key={g.slug} value={g.slug}>
                {g.name} ({g.currency})
              </option>
            ))}
          </select>
        </div>

        <label htmlFor={`${uid}-slider`} className="text-sm font-medium text-ink-soft">
          Target {game.currency}
        </label>
        <input
          id={`${uid}-slider`}
          type="range"
          min={minUnits}
          max={maxUnits}
          step={1}
          value={units}
          onChange={(e) => setUnits(Number(e.target.value))}
          aria-valuetext={`${units.toLocaleString("en-US")} ${game.currency}`}
          className="h-6 cursor-pointer accent-accent"
        />
        <div className="flex items-baseline justify-between">
          <p className="tnum font-display text-3xl font-bold text-ink">
            {units.toLocaleString("en-US")}
            <span className="ms-1.5 text-sm font-semibold text-ink-soft">{game.currency}</span>
          </p>
          <p className="tnum text-2xs text-ink-faint">
            slider range {minUnits.toLocaleString()}–{maxUnits.toLocaleString()}
          </p>
        </div>
      </div>

      <div className="md:col-span-3 flex flex-col gap-4">
        {bundle == null ? (
          <EmptyState
            icon={<Coins className="size-6" aria-hidden />}
            title="No stock for that amount"
            body="The ledger has no combination that reaches this target right now."
          />
        ) : (
          <div className="flex flex-col gap-3 rounded-tile-md bg-card-muted p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-sm font-semibold text-ink">
                Cheapest in-stock combination
                {extra > 0 && (
                  <Badge tone="ok" className="ms-2">
                    +{extra.toLocaleString()} bonus units
                  </Badge>
                )}
              </p>
              <p className="tnum font-display text-xl font-bold text-ink">
                ${(bundle.cents / 100).toFixed(2)}
              </p>
            </div>

            <ul className="flex flex-col gap-2">
              {bundle.pieces.map((piece) => (
                <li
                  key={piece.sku}
                  className="flex items-center justify-between gap-3 rounded-tile-md bg-card px-4 py-3"
                >
                  <span className="flex min-w-0 items-center gap-3">
                    <span
                      aria-hidden
                      className="tnum flex size-9 shrink-0 items-center justify-center rounded-pill bg-accent-soft font-mono text-xs font-bold text-accent"
                    >
                      ×{piece.qty}
                    </span>
                    <span className="min-w-0">
                      <span className="block truncate text-sm font-semibold text-ink">
                        {piece.label}
                      </span>
                      <span className="tnum block text-2xs text-ink-faint">
                        {piece.amount.toLocaleString()} {game.currency}
                      </span>
                    </span>
                  </span>
                </li>
              ))}
            </ul>

            <p className="tnum text-2xs text-ink-faint">
              {bundle.deliveredUnits.toLocaleString()} {game.currency} land on your account —
              delivered in ~{game.deliverySeconds}s.
            </p>

            <Button
              size="md"
              onClick={addToCart}
              disabled={added}
              aria-live="polite"
              className="self-start"
            >
              {added ? "Added" : "Add to cart"}
            </Button>
            <div role="status" aria-live="polite">
              {added ? (
                <p className="flex items-center gap-1.5 text-sm font-semibold text-ink">
                  <Coins className="size-4 text-ok" aria-hidden />
                  Added to cart — custom {game.currency} bundle reserved for 10 minutes
                </p>
              ) : (
                <p className="flex items-center gap-1.5 text-2xs text-ink-faint">
                  <Clock className="size-3.5" aria-hidden />
                  Bundles hold for 10 min in checkout.
                </p>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
