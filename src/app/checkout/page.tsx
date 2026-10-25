/* PAGE-036 done — /checkout */

import { Suspense } from "react";
import { ShieldCheck } from "@/components/icon";
import { Tile } from "@/components/ui/tile";
import { ChCheckoutWizard } from "@/components/checkout/checkout-wizard";
import { ChOrderSummary, CheckoutTrustStrip } from "@/components/checkout/order-summary";

export const metadata = { title: "Checkout" };

/* Multi-step standard checkout (huge_plan PAGE-036).
   Four steps: 1 contact → 2 recipient confirmation → 3 gateway → 4 consent.
   Step state lives inside the wizard; the page only seeds `?step=` for deep
   links — that read sits behind Suspense so the shell prerenders instantly.  */

export default function CheckoutPage(props: PageProps<"/checkout">) {
  return (
    <Suspense fallback={<div className="w-full min-h-96 rounded-tile bg-card-muted px-4 py-10" aria-hidden />}>
      <CheckoutBody searchParams={props.searchParams} />
    </Suspense>
  );
}

async function CheckoutBody({ searchParams }: { searchParams: PageProps<"/checkout">["searchParams"] }) {
  const sp = await searchParams;
  const raw = Number(sp?.step);
  const initialStep = Number.isFinite(raw) ? Math.min(4, Math.max(1, Math.floor(raw))) : 1;

  return (
    <div className="w-full px-4 sm:px-6 lg:px-8 xl:px-12 2xl:px-16 pb-10 pt-6 md:pt-10">
      <h1 className="font-display text-3xl font-bold tracking-tight text-ink md:text-4xl">
        Checkout
      </h1>
      <p className="mt-1 max-w-xl text-base text-ink-soft">
        Four calm steps — contact, recipient confirmation, gateway, digital-delivery consent. Your
        cart stays safe if you leave.
      </p>

      <div className="mt-6 grid gap-6 lg:grid-cols-12">
        {/* Wizard */}
        <div className="lg:col-span-8 xl:col-span-9">
          <ChCheckoutWizard initialStep={initialStep} />
        </div>

        {/* Summary rail */}
        <div className="space-y-4 lg:sticky lg:top-24 lg:col-span-4 xl:col-span-3 lg:h-fit">
          <ChOrderSummary />
          <Tile tint="sage" className="p-5">
            <p className="mb-1 flex items-center gap-2 text-sm font-semibold text-ink">
              <ShieldCheck className="size-4 text-ok" aria-hidden />
              What you&rsquo;re agreeing to
            </p>
            <p className="text-sm text-ink-soft">
              Digital goods are injected live — by completing checkout you waive the statutory
              right of withdrawal once codes are revealed. Nothing here renews or stores your
              card.
            </p>
          </Tile>
          <CheckoutTrustStrip />
        </div>
      </div>
    </div>
  );
}
