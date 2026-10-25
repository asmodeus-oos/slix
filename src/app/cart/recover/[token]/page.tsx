/* PAGE-041 done — /cart/recover/[token] */

import { Suspense } from "react";
import { Clock, Flame, Check, Cart, ArrowRight } from "@/components/icon";
import { Tile } from "@/components/ui/tile";
import { ButtonLink } from "@/components/ui/button";
import { tokenState } from "@/components/checkout/derive";
import { ChRecoverActions } from "@/components/checkout/recover-actions";

export const metadata = { title: "Restore cart" };

/* Abandoned cart recovery landing (huge_plan PAGE-041). Tokenized guests only.
   Tokens are hashed, per-cart secrets — rendered on demand behind a
   Suspense shell; demo states via token: valid / expired / consumed —
   e.g. CART7, NEO, TABLE-7.                                              */

export default function RecoverCartPage(props: PageProps<"/cart/recover/[token]">) {
  return (
    <Suspense
      fallback={
        <div className="w-full min-h-72 rounded-tile bg-card-muted px-4 py-10" aria-hidden />
      }
    >
      <RecoverCartBody params={props.params} />
    </Suspense>
  );
}

async function RecoverCartBody({ params }: { params: PageProps<"/cart/recover/[token]">["params"] }) {
  const { token } = await params;
  const state = tokenState(token);

  return (
    <div className="w-full px-4 sm:px-6 lg:px-8 xl:px-12 2xl:px-16 pb-10 pt-6 md:pt-10">
      <h1 className="font-display text-3xl font-bold tracking-tight text-ink md:text-4xl">
        {state === "valid"
          ? "Your cart is ready when you are"
          : state === "expired"
            ? "This recovery link has expired"
            : "This cart was already restored"}
      </h1>
      <p className="mt-1 max-w-xl text-base text-ink-soft">
        {state === "valid"
          ? "We saved your basket — restore it below and keep shopping within the timed window."
          : state === "expired"
            ? "Recovery links stay live for a limited window. Your items can still be found in the catalogue."
            : "Someone already used this link to restore the basket — likely you."}
      </p>

      {state === "valid" && (
        <Tile tint="sage" className="mt-6 p-6">
          <p className="mb-1 flex items-center gap-2 text-sm font-semibold text-ink">
            <Check className="size-4 text-ok" aria-hidden />
            Signature verified for token{" "}
            <span className="font-mono">{token === "" ? "EMPTY" : token}</span>
          </p>
          <ChRecoverActions token={token} />
        </Tile>
      )}

      {state === "expired" && (
        <Tile tint="blush" className="mt-6 p-6">
          <p className="flex items-start gap-2 text-sm font-semibold text-ink">
            <Clock className="mt-0.5 size-4 shrink-0 text-danger" aria-hidden />
            The discount clock for this link ran out. Items often stay in the catalogue at the
            regular price.
          </p>
          <ButtonLink href="/cart" variant="secondary" size="md" className="mt-4">
            Open a fresh cart
            <ArrowRight className="size-4" aria-hidden />
          </ButtonLink>
        </Tile>
      )}

      {state === "consumed" && (
        <Tile tint="sand" className="mt-6 p-6">
          <p className="flex items-start gap-2 text-sm font-semibold text-ink">
            <Flame className="mt-0.5 size-4 shrink-0 text-warn" aria-hidden />
            Token <span className="font-mono">{token}</span> was used once — recovery links are
            single-use by design.
          </p>
          <ButtonLink href="/cart" variant="secondary" size="md" className="mt-4">
            <Cart className="size-4" aria-hidden />
            Go to your cart
          </ButtonLink>
        </Tile>
      )}
    </div>
  );
}
