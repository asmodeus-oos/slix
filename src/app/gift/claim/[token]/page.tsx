/* PAGE-042 done — /gift/claim/[token] */

import { Suspense } from "react";
import { Gift, Clock, Check, Gamepad, ArrowRight } from "@/components/icon";
import { Tile } from "@/components/ui/tile";
import { Badge } from "@/components/ui/badge";
import { ButtonLink } from "@/components/ui/button";
import { tokenState, tokenHash } from "@/components/checkout/derive";
import { ChGiftEnvelope } from "@/components/checkout/gift-envelope";

export const metadata = { title: "Claim your gift" };

/* Gift delivery and claim presentation (huge_plan PAGE-042). Public / gift recipient.
   Tokens are single-customer, so they render on demand behind a Suspense
   shell; the demo states via token: valid / expired / consumed — e.g.
   ROSE, SIX, LAB.                                                       */

export default function GiftClaimPage(props: PageProps<"/gift/claim/[token]">) {
  return (
    <Suspense
      fallback={
        <div className="w-full min-h-72 rounded-tile bg-card-muted px-4 py-10" aria-hidden />
      }
    >
      <GiftClaimBody params={props.params} />
    </Suspense>
  );
}

async function GiftClaimBody({ params }: { params: PageProps<"/gift/claim/[token]">["params"] }) {
  const { token } = await params;
  const state = tokenState(token);

  return (
    <div className="w-full px-4 sm:px-6 lg:px-8 xl:px-12 2xl:px-16 pb-10 pt-6 md:pt-10">
      <h1 className="font-display text-3xl font-bold tracking-tight text-ink md:text-4xl">
        {state === "valid"
          ? "You've got gift mail! 🎁"
          : state === "expired"
            ? "This gift link has expired"
            : "This gift was already claimed"}
      </h1>
      <p className="mt-1 max-w-xl text-base text-ink-soft">
        {state === "valid"
          ? "Someone sent you a top-up through Slix. Unwrap the envelope below — items land straight in your cart."
          : state === "expired"
            ? "Gift links stay valid for a limited window. Ask the sender to re-issue it from their order page."
            : "The envelope for this link was already unwrapped. Check your cart or order history."}
      </p>

      {state === "valid" && (
        <div className="mt-6">
          <ChGiftEnvelope giftIndex={tokenHash(token)} />
        </div>
      )}

      {state === "expired" && (
        <Tile tint="blush" className="mt-6 p-6">
          <p className="flex items-start gap-2 text-sm font-semibold text-ink">
            <Clock className="mt-0.5 size-4 shrink-0 text-danger" aria-hidden />
            This claim link timed out — unclaimed envelopes are safely held by the sender, nothing
            is lost.
          </p>
          <ButtonLink href="/cart" variant="secondary" size="md" className="mt-4">
            Browse the catalogue instead
            <ArrowRight className="size-4" aria-hidden />
          </ButtonLink>
        </Tile>
      )}

      {state === "consumed" && (
        <Tile tint="sage" className="mt-6 p-6">
          <p className="flex items-start gap-2 text-sm font-semibold text-ink">
            <Check className="mt-0.5 size-4 shrink-0 text-ok" aria-hidden />
            Token <span className="font-mono">{token}</span> was consumed after unwrap — a one-time
            claim, as gifts should be.
          </p>
          <ButtonLink href="/cart" variant="secondary" size="md" className="mt-4">
            <Gamepad className="size-4" aria-hidden />
            Go to your cart
          </ButtonLink>
        </Tile>
      )}

      {/* Sender reassurance */}
      <Tile tint="butter" className="mt-4 p-5">
        <div className="flex flex-wrap items-center gap-2">
          <Badge tone="accent">
            <Gift className="size-3.5" aria-hidden /> Gifted via Slix
          </Badge>
          <p className="text-sm text-ink-soft">
            Envelopes are encrypted until unwrapped — playing the claiming GIF is purely for joy.
          </p>
        </div>
      </Tile>
    </div>
  );
}
