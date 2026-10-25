"use client";

import Link from "next/link";
import { Gamepad, GiftCard, User } from "@/components/icon";
import { Tile } from "@/components/ui/tile";
import { Input } from "@/components/ui/input";
import { PriceTag } from "@/components/ui/price";
import { ButtonLink } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { useCart, type CartLine } from "./cart-store";

/* ChCartLines — full cart line items (huge_plan PAGE-033): thumbnail tile,
   title, denomination, target Player ID editor, nickname badge, qty stepper,
   removal. Skeleton face while the localStorage store hydrates.           */

const tints: Record<CartLine["tint"], string> = {
  sand: "bg-sand",
  sage: "bg-sage",
  sky: "bg-sky",
  blush: "bg-blush",
  butter: "bg-butter",
};

function LineThumb({ line }: { line: CartLine }) {
  return (
    <span
      aria-hidden
      className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-tile-md ${tints[line.tint]} font-display text-base font-bold text-ink`}
    >
      {line.game.slice(0, 2).toUpperCase()}
    </span>
  );
}

function CartRows() {
  const { lines, ready, setQty, setTarget, remove } = useCart();

  if (!ready) {
    return (
      <div className="space-y-3" aria-hidden>
        <Skeleton className="h-32" />
        <Skeleton className="h-32" />
      </div>
    );
  }

  if (lines.length === 0) {
    return (
      <EmptyState
        icon={<Gamepad className="size-8" />}
        title="No items yet"
        body="Top-ups, gift cards and streaming credits all wait in this one cart."
        action={<ButtonLink href="/games" variant="secondary">Browse games</ButtonLink>}
      />
    );
  }

  return (
    <ul className="space-y-3">
      {lines.map((l) => (
        <li key={l.id}>
          <Tile as="div" tint="card" className="p-4 md:p-5">
            <div className="flex flex-wrap items-start gap-4">
              <LineThumb line={l} />
              <div className="min-w-0 flex-1">
                <p className="text-2xs font-semibold tracking-widest text-ink-faint uppercase">
                  {l.publisher}
                </p>
                <h3 className="font-display text-base font-bold leading-snug text-ink">
                  <Link href={`/topup/${l.slug}`} className="cursor-pointer hover:underline">
                    {l.game}
                  </Link>
                </h3>
                <p className="text-sm text-ink-soft">
                  {l.label} <span className="text-2xs text-ink-faint">· SKU {l.sku}</span>
                </p>
                {l.kind === "topup" ? (
                  <Badge tone="accent" className="mt-2">
                    <User className="size-3.5" aria-hidden /> Direct top-up
                  </Badge>
                ) : (
                  <Badge tone="warn" className="mt-2">
                    <GiftCard className="size-3.5" aria-hidden /> Voucher / gift card
                  </Badge>
                )}
                {l.kind === "topup" && l.nickname && (
                  <Badge tone="ok" className="mt-2 ms-1.5">
                    {l.nickname}
                  </Badge>
                )}
              </div>
              <div className="flex shrink-0 flex-col items-end gap-2">
                <PriceTag cents={l.unitPriceCents * l.qty} size="md" />
                <div className="tnum flex items-center gap-1 rounded-pill border border-line bg-card-muted p-1">
                  <button
                    type="button"
                    aria-label={`Decrease quantity of ${l.game} ${l.label}`}
                    onClick={() => setQty(l.id, l.qty - 1)}
                    className="flex size-8 cursor-pointer items-center justify-center rounded-pill text-lg font-bold text-ink-soft transition-colors hover:bg-card hover:text-ink disabled:cursor-not-allowed disabled:opacity-40"
                    disabled={l.qty <= 1}
                  >
                    −
                  </button>
                  <span className="tnum w-6 text-center text-sm font-bold text-ink" aria-live="polite">
                    {l.qty}
                  </span>
                  <button
                    type="button"
                    aria-label={`Increase quantity of ${l.game} ${l.label}`}
                    onClick={() => setQty(l.id, l.qty + 1)}
                    className="flex size-8 cursor-pointer items-center justify-center rounded-pill text-lg font-bold text-ink-soft transition-colors hover:bg-card hover:text-ink disabled:cursor-not-allowed disabled:opacity-40"
                    disabled={l.qty >= 10}
                  >
                    +
                  </button>
                </div>
              </div>
            </div>

            <div className="mt-3 grid gap-3 border-t border-line pt-3 sm:grid-cols-2">
              {l.kind === "topup" ? (
                <Input
                  id={`pid-${l.id}`}
                  label="Target player ID"
                  defaultValue={l.playerId}
                  placeholder="e.g. 528199437"
                  onBlur={(e) => setTarget(l.id, e.target.value.trim(), l.nickname)}
                  className="h-11"
                />
              ) : (
                <div className="flex flex-col justify-center">
                  <p className="text-sm font-medium text-ink-soft">Delivered as redeemable voucher</p>
                  <p className="text-2xs text-ink-faint">
                    No player ID needed — codes unlock in your secure chamber.
                  </p>
                </div>
              )}
              <div className="flex items-end justify-between gap-3">
                <button
                  type="button"
                  onClick={() => remove(l.id)}
                  className="inline-flex h-11 cursor-pointer items-center rounded-pill px-4 text-sm font-semibold text-danger transition-colors hover:bg-danger-soft"
                  aria-label={`Remove ${l.game} ${l.label} from cart`}
                >
                  Remove
                </button>
              </div>
            </div>
          </Tile>
        </li>
      ))}
    </ul>
  );
}

export function ChCartLines() {
  return <CartRows />;
}
