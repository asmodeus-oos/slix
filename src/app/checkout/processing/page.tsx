/* PAGE-037 done — /checkout/processing */

import Link from "next/link";
import { Suspense } from "react";
import { ShieldCheck, Refresh, Bell, ArrowRight } from "@/components/icon";
import { Tile } from "@/components/ui/tile";
import { SectionHeader } from "@/components/ui/section";
import { ChProcessingTimeline } from "@/components/checkout/processing-timeline";

export const metadata = { title: "Processing payment" };

/* 3D Secure / blockchain confirmation interstitial (huge_plan PAGE-037).
   The timeline component runs the HUD and redirects to the live order page.
   The ?express=1 read sits behind Suspense so the shell prerenders.      */

export default function ProcessingCheckoutPage(props: PageProps<"/checkout/processing">) {
  return (
    <Suspense fallback={<div className="w-full min-h-72 rounded-tile bg-card-muted px-4 py-10" aria-hidden />}>
      <ProcessingBody searchParams={props.searchParams} />
    </Suspense>
  );
}

async function ProcessingBody({ searchParams }: { searchParams: PageProps<"/checkout/processing">["searchParams"] }) {
  const sp = await searchParams;
  const express = sp?.express === "1";

  return (
    <div className="w-full px-4 sm:px-6 lg:px-8 xl:px-12 2xl:px-16 pb-10 pt-6 md:pt-10">
      <h1 className="font-display text-3xl font-bold tracking-tight text-ink md:text-4xl">
        Securely confirming your payment
      </h1>
      <p className="mt-1 max-w-xl text-base text-ink-soft">
        {express
          ? "Express flow — your gateway is authorizing 60 UC right now."
          : "Your gateway is authorizing the charge while 3D Secure or chain confirmations finish."}
      </p>

      <div className="mt-4 flex items-center gap-2 rounded-tile-md bg-warn-soft px-4 py-3 text-sm font-semibold text-ink">
        <Refresh className="size-4 text-warn" aria-hidden />
        Do not refresh or close this window — the authorization runs server-side.
      </div>

      <div className="mt-6">
        <ChProcessingTimeline express={express} />
      </div>

      <div className="mt-6 grid gap-3 md:grid-cols-2">
        <Tile tint="card-muted" className="p-5">
          <SectionHeader eyebrow="While you wait" title="Live listener" className="mb-2" />
          <ul className="space-y-1.5 text-sm text-ink-soft">
            <li className="flex items-center gap-2">
              <Bell className="size-3.5 text-accent" aria-hidden /> WebSocket push when the webhook
              lands
            </li>
            <li className="flex items-center gap-2">
              <ShieldCheck className="size-4 text-ok" aria-hidden /> Codes vault-locked until delivery
              completes
            </li>
          </ul>
        </Tile>
        <Tile tint="card" className="p-5">
          <SectionHeader eyebrow="Fallback" title="Payment stuck?" className="mb-2" />
          <p className="text-sm text-ink-soft">
            Gateway challenges time out on their own — your cart is saved either way.
          </p>
          <Link
            href="/cart"
            className="group mt-3 inline-flex cursor-pointer items-center gap-1 text-sm font-semibold text-accent"
          >
            Return to your saved cart
            <ArrowRight
              className="size-4 transition-transform duration-150 ease-expo group-hover:translate-x-0.5"
              aria-hidden
            />
          </Link>
        </Tile>
      </div>
    </div>
  );
}
