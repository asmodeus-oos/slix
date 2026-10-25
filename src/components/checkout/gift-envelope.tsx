"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Gift, Quote, User, Clock } from "@/components/icon";
import { Tile } from "@/components/ui/tile";
import { Button, ButtonLink } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { PriceTag } from "@/components/ui/price";
import { addItem } from "./cart-store";

/* ChGiftEnvelope — gift claim presentation (huge_plan PAGE-042).
   Closed envelope → 1-tap open → reveal item, sender, note; claiming
   drops the gift straight into the cart for a friendlier checkout.       */

export interface GiftPayload {
  slug: string;
  sku: string;
  name: string;
  label: string;
  subLabel: string;
  priceCents: number;
  sender: string;
  note: string;
}

const GIFT_FALLBACK: GiftPayload[] = [
  {
    slug: "google-play",
    sku: "GP10",
    name: "Google Play",
    label: "$10 gift card",
    subLabel: "Google Play · USD gift card",
    priceCents: 1069,
    sender: "Alex",
    note: "Happy ranking up! Snack credits for the next double-XP weekend.",
  },
  {
    slug: "discord",
    sku: "NITRO1M",
    name: "Discord",
    label: "Nitro — 1 month",
    subLabel: "Discord · Nitro",
    priceCents: 999,
    sender: "Maria",
    note: "Squad gifts Nitro. Boost the server, blame the lag.",
  },
];

export function ChGiftEnvelope({ giftIndex }: { giftIndex: number }) {
  const router = useRouter();
  const gift = GIFT_FALLBACK[giftIndex % GIFT_FALLBACK.length];
  const [open, setOpen] = useState(false);
  const [claiming, setClaiming] = useState(false);

  const claim = () => {
    setClaiming(true);
    addItem(gift.slug, gift.sku, { qty: 1 });
    setTimeout(() => router.push("/checkout"), 500);
  };

  if (!open) {
    return (
      <Tile tint="butter" className="p-7 text-center md:p-10">
        <p className="text-2xs font-semibold tracking-widest text-ink-faint uppercase">
          A gift is waiting
        </p>
        <p className="mx-auto mt-2 max-w-md font-display text-2xl font-bold leading-snug text-ink md:text-3xl">
          Someone tucked a top-up inside this envelope for you
        </p>
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label="Open your gift"
          className="mx-auto mt-6 flex size-20 cursor-pointer items-center justify-center rounded-tile-md bg-card shadow-tile transition-transform duration-200 ease-expo hover:-translate-y-1 hover:shadow-lift active:scale-95"
        >
          <Gift className="size-9 text-warn" aria-hidden />
        </button>
        <p className="mt-4 text-sm font-semibold text-accent">Tap to unwrap</p>
      </Tile>
    );
  }

  return (
    <Tile tint="card" className="p-6 md:p-8">
      <div className="mb-4 flex items-center gap-3">
        <span aria-hidden className="flex size-11 shrink-0 items-center justify-center rounded-tile-md bg-butter">
          <Gift className="size-5 text-warn" />
        </span>
        <div>
          <Badge tone="ok">Unwrapped</Badge>
          <h2 className="mt-1 font-display text-xl font-bold text-ink">It&apos;s yours to claim</h2>
        </div>
      </div>

      <div className="grid gap-3 md:grid-cols-2">
        <div className="rounded-tile-md bg-card-muted p-4">
          <p className="text-2xs font-semibold tracking-widest text-ink-faint uppercase">
            Inside the envelope
          </p>
          <p className="mt-1 font-display text-lg font-bold text-ink">
            {gift.name} — {gift.label}
          </p>
          <p className="text-sm text-ink-soft">{gift.subLabel}</p>
          <PriceTag cents={gift.priceCents} size="md" className="mt-2" />
        </div>

        <div className="flex flex-col gap-3">
          <div className="rounded-tile-md bg-card-muted p-4">
            <p className="flex items-center gap-1.5 text-sm font-semibold text-ink">
              <User className="size-4 text-accent" aria-hidden />
              From {gift.sender}
            </p>
            <p className="mt-1 flex items-start gap-1.5 text-sm text-ink-soft">
              <Quote className="mt-0.5 size-3.5 shrink-0 text-ink-faint" aria-hidden />
              {gift.note}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Button size="md" loading={claiming} onClick={claim}>
              Claim to cart
            </Button>
            <ButtonLink href="/games" variant="secondary" size="md">
              Browse the store instead
            </ButtonLink>
          </div>
          <p className="tnum flex items-center gap-1.5 text-2xs text-ink-faint">
            <Clock className="size-3.5" aria-hidden />
            Claim window open for 72 hours from gift send.
          </p>
        </div>
      </div>
    </Tile>
  );
}
