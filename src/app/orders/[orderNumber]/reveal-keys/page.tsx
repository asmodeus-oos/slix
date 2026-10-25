/* PAGE-039 done — /orders/[orderNumber]/reveal-keys */

import { Suspense } from "react";
import { Shield } from "@/components/icon";
import { Tile } from "@/components/ui/tile";
import { ChRevealChamber } from "@/components/checkout/reveal-keys";

export const metadata = { title: "Reveal keys" };

/* Secure digital code reveal vault (huge_plan PAGE-039).
   PIN re-auth, masked key cards, copy + redeem deep-links — all inside the chamber.
   Order numbers are per-customer tokens rendered on demand behind a
   Suspense shell (Cache Components rules).                              */

export default function RevealKeysPage(props: PageProps<"/orders/[orderNumber]/reveal-keys">) {
  return (
    <Suspense
      fallback={
        <div className="w-full min-h-72 rounded-tile bg-card-muted px-4 py-10" aria-hidden />
      }
    >
      <RevealKeysBody params={props.params} />
    </Suspense>
  );
}

async function RevealKeysBody({ params }: { params: PageProps<"/orders/[orderNumber]/reveal-keys">["params"] }) {
  const { orderNumber } = await params;

  return (
    <div className="w-full px-4 sm:px-6 lg:px-8 xl:px-12 2xl:px-16 pb-10 pt-6 md:pt-10">
      <h1 className="font-display text-3xl font-bold tracking-tight text-ink md:text-4xl">
        Reveal keys
      </h1>
      <p className="mt-1 max-w-xl text-base text-ink-soft">
        Vault <span className="font-mono tnum">{orderNumber}</span> — decrypt and collect your
        purchased codes below.
      </p>

      <Tile tint="sand" className="mt-6 p-5">
        <p className="flex items-start gap-2 text-sm font-semibold text-ink">
          <Shield className="mt-0.5 size-4 shrink-0 text-danger" aria-hidden />
          Revealing these codes permanently marks them as delivered. Once viewed, codes cannot be
          refunded.
        </p>
      </Tile>

      <div className="mt-4">
        <ChRevealChamber orderNumber={orderNumber} />
      </div>
    </div>
  );
}
