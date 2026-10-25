/* PAGE-040 done — /orders/[orderNumber]/remediation */

import { Suspense } from "react";
import { Gamepad, User, Coins, Refresh, ArrowRight } from "@/components/icon";
import { Tile } from "@/components/ui/tile";
import { Badge } from "@/components/ui/badge";
import { ButtonLink } from "@/components/ui/button";
import { formatUSD } from "@/components/ui/price";
import {
  orderAmountCents,
  orderPlayerId,
  orderNickname,
} from "@/components/checkout/derive";
import { ChRemediationPanel } from "@/components/checkout/remediation";

export const metadata = { title: "Resolve issue" };

/* Top-up failure and instant fallback selector (huge_plan PAGE-040).
   Hash-derived per-order demo data renders on demand behind a Suspense
   shell (Cache Components rules).                                       */

export default function RemediationPage(props: PageProps<"/orders/[orderNumber]/remediation">) {
  return (
    <Suspense
      fallback={
        <div className="w-full min-h-72 rounded-tile bg-card-muted px-4 py-10" aria-hidden />
      }
    >
      <RemediationBody params={props.params} />
    </Suspense>
  );
}

async function RemediationBody({ params }: { params: PageProps<"/orders/[orderNumber]/remediation">["params"] }) {
  const { orderNumber } = await params;
  const amountCents = orderAmountCents(orderNumber);
  const playerId = orderPlayerId(orderNumber);
  const nick = orderNickname(orderNumber);

  return (
    <div className="w-full px-4 sm:px-6 lg:px-8 xl:px-12 2xl:px-16 pb-10 pt-6 md:pt-10">
      <h1 className="font-display text-3xl font-bold tracking-tight text-ink md:text-4xl">
        Something went sideways — let&rsquo;s fix it
      </h1>
      <p className="mt-1 max-w-xl text-base text-ink-soft">
        Your payment for <span className="font-mono tnum">{orderNumber}</span> went through, but the
        game&rsquo;s servers are holding delivery. You have safe options below.
      </p>

      {/* Error explanation — non-technical, no ack-speak */}
      <div className="mt-6 rounded-tile-md bg-warn-soft p-5">
        <p className="text-sm font-semibold text-ink">
          What happened:
        </p>
        <p className="mt-1 text-sm text-ink-soft">
          The PUBG top-up servers in your region are currently undergoing scheduled maintenance, so
          our supplier couldn&rsquo;t inject the UC yet. Nothing is lost — your charge is held with
          us, not the game.
        </p>
        <div className="mt-3 flex flex-wrap gap-2">
          <Badge tone="neutral">
            <User className="size-3.5" aria-hidden /> {nick} · ID{" "}
            <span className="font-mono">{playerId}</span>
          </Badge>
          <Badge tone="warn">
            <Coins className="size-3.5" aria-hidden /> {formatUSD(amountCents, { compact: true })}{" "}
            on hold
          </Badge>
        </div>
      </div>

      <Tile tint="card" className="mt-4 p-6">
        <p className="mb-1 flex items-center gap-2 text-sm font-semibold text-ink">
          <Refresh className="size-4 text-accent" aria-hidden />
          Pick how you&rsquo;d like to resolve {orderNumber}
        </p>
        <ChRemediationPanel orderNumber={orderNumber} amountCents={amountCents} playerId={playerId} />
      </Tile>

      <Tile tint="butter" className="mt-4 flex flex-wrap items-center justify-between gap-3 p-5">
        <p className="flex items-center gap-2 text-sm font-semibold text-ink">
          <Gamepad className="size-4 text-warn" aria-hidden />
          Want to buy something else while we sort this out?
        </p>
        <ButtonLink href="/cart" variant="secondary" size="md">
          Back to your cart
          <ArrowRight className="size-4" aria-hidden />
        </ButtonLink>
      </Tile>
    </div>
  );
}
