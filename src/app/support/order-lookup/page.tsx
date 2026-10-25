/* PAGE-081 done — /support/order-lookup (guest order tracker) */

import Link from "next/link";
import { Tile } from "@/components/ui/tile";
import { Badge } from "@/components/ui/badge";
import { SpOrderLookup } from "@/components/support/order-lookup";
import { Truck, Lock } from "@/components/icon";

export const metadata = {
  title: "Track an order",
  description: "Guest order lookup — track any Slix order with just the order number and email.",
};

export default function OrderLookupPage() {
  return (
    <div className="w-full px-4 sm:px-6 lg:px-8 xl:px-12 2xl:px-16 pb-4 pt-6 md:pt-10">
      <Tile tint="sand" className="bento-in mb-4 p-7 md:p-9" style={{ "--i": 0 } as React.CSSProperties}>
        <Badge tone="accent" className="mb-4">No login needed</Badge>
        <h1 className="max-w-2xl font-display text-3xl font-bold tracking-tight text-ink md:text-4xl">
          Track your order without signing in
        </h1>
        <p className="mt-3 max-w-xl text-sm text-ink-soft">
          Guest checkouts included. Order number and email — that&apos;s it. Sample format{" "}
          <span className="tnum font-semibold text-ink">SLX-4821</span>.
        </p>
      </Tile>

      <Tile tint="card" className="bento-in p-6 md:p-8" style={{ "--i": 1 } as React.CSSProperties}>
        <h2 className="mb-1 flex items-center gap-2 font-display text-lg font-bold text-ink">
          <Truck className="size-5 text-accent" aria-hidden />
          Order tracker
        </h2>
        <p className="mb-6 text-sm text-ink-soft">
          Validates the format first, then pulls the delivery stepper for that order.
        </p>
        <SpOrderLookup />
      </Tile>

      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <Tile tint="card-muted" className="bento-in p-6" style={{ "--i": 2 } as React.CSSProperties}>
          <p className="mb-2 flex items-center gap-2 text-sm font-semibold text-ink">
            <Lock className="size-4 text-ok" aria-hidden />
            Privacy note
          </p>
          <p className="text-sm text-ink-soft">
            Result cards mask the email on file. Full payment details only ever show inside an
            authenticated account session.
          </p>
        </Tile>
        <Tile tint="sky" className="bento-in flex flex-col justify-center p-6" style={{ "--i": 3 } as React.CSSProperties}>
          <p className="text-sm font-semibold text-ink">Order number lost?</p>
          <p className="mt-1 text-sm text-ink-soft">
            The receipt email carries it in the subject line — or open a ticket and we match on the
            charge reference.
          </p>
          <Link
            href="/support/new-ticket"
            className="mt-3 inline-flex w-fit cursor-pointer items-center gap-1.5 rounded-pill bg-accent px-4 py-2.5 text-xs font-semibold text-accent-foreground transition-all duration-150 ease-expo hover:brightness-110"
          >
            Open a ticket
          </Link>
        </Tile>
      </div>
    </div>
  );
}
