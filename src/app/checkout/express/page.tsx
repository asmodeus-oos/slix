/* PAGE-035 done — /checkout/express */

import { Zap, ShieldCheck, User, Gamepad, Clock } from "@/components/icon";
import { Tile } from "@/components/ui/tile";
import { Badge } from "@/components/ui/badge";
import { ButtonLink } from "@/components/ui/button";
import { PriceTag, formatUSD } from "@/components/ui/price";
import { getGame } from "@/lib/catalog";

export const metadata = { title: "Express checkout" };

/* Express 1-click for instant direct top-ups (huge_plan PAGE-035).
   Demo item: 60 UC for $0.99 — pay hands off to /checkout/processing.  */

export default function ExpressCheckoutPage() {
  const pubg = getGame("pubg-mobile");
  const item = pubg?.denominations.find((d) => d.sku === "UC060") ?? pubg?.denominations[0];
  const priceCents = item?.priceCents ?? 99;

  return (
    <div className="w-full px-4 sm:px-6 lg:px-8 xl:px-12 2xl:px-16 pb-10 pt-6 md:pt-10">
      <h1 className="font-display text-3xl font-bold tracking-tight text-ink md:text-4xl">
        Express checkout
      </h1>
      <p className="mt-1 max-w-xl text-base text-ink-soft">
        One item, one tap — paid and dispatched before the load screen.
      </p>

      <div className="mt-6 grid gap-3 md:gap-4 lg:grid-cols-12">
        <Tile tint="sand" className="p-6 lg:col-span-7 md:p-8">
          <div className="flex items-start gap-4">
            <span
              aria-hidden
              className="flex h-16 w-16 shrink-0 items-center justify-center rounded-tile-md bg-card font-display text-xl font-bold text-ink"
            >
              {(pubg?.name ?? "PU").slice(0, 2).toUpperCase()}
            </span>
            <div className="min-w-0">
              <Badge tone="accent">
                <User className="size-3.5" aria-hidden /> Direct top-up · instant
              </Badge>
              <h2 className="mt-2 font-display text-xl font-bold text-ink">{pubg?.name ?? "PUBG Mobile"}</h2>
              <p className="text-sm text-ink-soft">
                {item?.label} · SKU {item?.sku ?? "UC060"} · saved player ID 528199437
              </p>
              <PriceTag cents={priceCents} size="lg" className="mt-3 block" />
            </div>
          </div>

          <ul className="mt-6 grid gap-2 sm:grid-cols-3">
            {[
              { icon: <User className="size-4 text-accent" />, t: "Player ID reused" },
              { icon: <ShieldCheck className="size-4 text-ok" />, t: "Fee shown up-front" },
              { icon: <Clock className="size-4 text-warn" />, t: "Zero wizard steps" },
            ].map((c) => (
              <li
                key={c.t}
                className="flex items-center gap-2 rounded-tile-md bg-card-muted px-3 py-2.5 text-2xs font-semibold text-ink-soft"
              >
                {c.icon}
                {c.t}
              </li>
            ))}
          </ul>

          <div className="tnum mt-6 flex items-center justify-between border-t border-line pt-4 text-sm">
            <span className="text-ink-soft">You pay</span>
            <span className="font-display text-xl font-bold text-ink">
              {formatUSD(priceCents, { compact: true })}
            </span>
          </div>

          <ButtonLink href="/checkout/processing" size="lg" className="mt-4 w-full">
            <Zap className="size-4" aria-hidden />
            1-click pay {formatUSD(priceCents, { compact: true })}
          </ButtonLink>
          <p className="mt-2 flex items-center justify-center gap-1.5 text-center text-2xs text-ink-faint">
            <Gamepad className="size-3.5" aria-hidden />
            Demo — this hands off to the 3D Secure / processing interstitial.
          </p>
        </Tile>

        <div className="space-y-3 lg:col-span-5">
          <Tile tint="card" className="p-5">
            <h2 className="mb-1 font-display text-lg font-bold text-ink">Prefer more steps?</h2>
            <p className="text-sm text-ink-soft">
              Multiple items, gift notes and crypto gateways belong in the standard checkout.
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              <ButtonLink href="/checkout" variant="secondary" size="md">
                Standard checkout
              </ButtonLink>
              <ButtonLink href="/cart" variant="secondary" size="md">
                Full cart
              </ButtonLink>
            </div>
          </Tile>

          <Tile tint="sage" className="p-5">
            <p className="text-sm font-semibold text-ink">Who this is for</p>
            <p className="mt-1 text-sm text-ink-soft">
              Repeat straight-to-lobby top-ups where the player ID is already verified and the
              60-second clock matters. Vouchers still vault-unlock in the secure chamber.
            </p>
          </Tile>

          <Tile tint="butter" className="p-5">
            <p className="text-sm font-semibold text-ink">Total charged</p>
            <dl className="tnum mt-2 space-y-1.5 text-sm">
              <div className="flex justify-between">
                <dt className="text-ink-soft">Item</dt>
                <dd className="font-medium text-ink">{formatUSD(priceCents, { compact: true })}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-ink-soft">Gateway surcharge (est.)</dt>
                <dd className="font-medium text-ink">$0.30</dd>
              </div>
              <div className="flex justify-between border-t border-line pt-1.5 text-base">
                <dt className="font-semibold text-ink">Total</dt>
                <dd className="font-display font-bold text-ink">
                  {formatUSD(priceCents + 30, { compact: true })}
                </dd>
              </div>
            </dl>
          </Tile>
        </div>
      </div>
    </div>
  );
}
