/* PAGE-033 done — /cart */

import Link from "next/link";
import { Suspense } from "react";
import { ShieldCheck, Zap, GiftCard, Clock, ArrowRight, Gamepad } from "@/components/icon";
import { Tile } from "@/components/ui/tile";
import { SectionHeader } from "@/components/ui/section";
import { ButtonLink } from "@/components/ui/button";
import { ChCartLines } from "@/components/checkout/cart-lines";
import { ChOrderSummary, CheckoutTrustStrip } from "@/components/checkout/order-summary";
import { ChCartDrawer } from "@/components/checkout/drawer";

export const metadata = { title: "Cart" };

/* The ?drawer=cart open state is the only runtime read — it sits behind a
   Suspense gate so the whole cart shell prerenders instantly (CACHE rules). */

export default function CartPage(props: PageProps<"/cart">) {
  return (
    <Suspense fallback={<div className="w-full min-h-64 rounded-tile bg-card-muted px-4 py-10" aria-hidden />}>
      <CartBody searchParams={props.searchParams} />
    </Suspense>
  );
}

async function CartBody({ searchParams }: { searchParams: PageProps<"/cart">["searchParams"] }) {
  const sp = await searchParams;
  const drawerOpen = sp?.drawer === "cart";

  return (
    <div className="w-full px-4 sm:px-6 lg:px-8 xl:px-12 2xl:px-16 pb-10 pt-6 md:pt-10">
      <h1 className="font-display text-3xl font-bold tracking-tight text-ink md:text-4xl">
        Your cart
      </h1>
      <p className="mt-1 max-w-xl text-base text-ink-soft">
        Top-ups, vouchers and gift cards ride together — pay once, everything lands under 60
        seconds.
      </p>

      <div className="mt-6 grid gap-6 lg:grid-cols-12">
        {/* Item list */}
        <div className="lg:col-span-8 xl:col-span-9">
          <div className="mb-3 flex items-center justify-between gap-3">
            <SectionHeader eyebrow="Items" title="Your top-ups & cards" as="h2" className="mb-0" />
            <Link
              href="/cart?drawer=cart"
              className="group inline-flex cursor-pointer items-center gap-1 text-sm font-semibold text-accent"
            >
              Open quick drawer
              <ArrowRight className="size-4 transition-transform duration-150 ease-expo group-hover:translate-x-0.5" aria-hidden />
            </Link>
          </div>
          <ChCartLines />
        </div>

        {/* Summary rail */}
        <div className="space-y-4 lg:sticky lg:top-24 lg:col-span-4 xl:col-span-3 lg:h-fit">
          <ChOrderSummary />
          <Tile tint="sage" className="p-5">
            <p className="mb-2 flex items-center gap-2 text-sm font-semibold text-ink">
              <ShieldCheck className="size-4 text-ok" aria-hidden />
              Why checkout here is calm
            </p>
            <ul className="tnum space-y-1.5 text-sm text-ink-soft">
              <li className="flex items-center gap-2">
                <Zap className="size-3.5 text-accent" aria-hidden /> Median dispatch: 25 seconds
              </li>
              <li className="flex items-center gap-2">
                <Clock className="size-3.5 text-warn" aria-hidden /> Supplier hops chained & monitored
              </li>
              <li className="flex items-center gap-2">
                <GiftCard className="size-3.5 text-danger" aria-hidden /> Codes vault-secured until reveal
              </li>
            </ul>
          </Tile>
          <CheckoutTrustStrip />
        </div>
      </div>

      {/* Express crosslink */}
      <Tile tint="butter" className="mt-4 flex flex-wrap items-center justify-between gap-3 p-5">
        <div className="flex items-center gap-3">
          <span aria-hidden className="flex size-10 items-center justify-center rounded-tile-md bg-card">
            <Gamepad className="size-5 text-warn" />
          </span>
          <p className="text-sm font-semibold text-ink">
            Buying exactly one thing? Express 1-click checkout skips the wizard.
          </p>
        </div>
        <ButtonLink href="/checkout/express" variant="secondary" size="md">
          Express checkout
        </ButtonLink>
      </Tile>

      {/* PAGE-034 — slide-over quick cart, mounted on this page via ?drawer=cart */}
      <ChCartDrawer open={drawerOpen} returnPath="/cart" />
    </div>
  );
}
