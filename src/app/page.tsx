/* PAGE-001 done — bento home (docs/PHASES.md Phase 0 / huge_plan PAGE-001) */

import { Suspense } from "react";
import Link from "next/link";
import { Zap, Shield, ShieldCheck, Chat, Star, Flame, GiftCard, Coins } from "@/components/icon";
import { Badge } from "@/components/ui/badge";
import { Tile } from "@/components/ui/tile";
import { PriceTag } from "@/components/ui/price";
import { SectionHeader } from "@/components/ui/section";
import { SkeletonText } from "@/components/ui/skeleton";
import { ButtonLink } from "@/components/ui/button";
import { featuredGames, detailHrefOf } from "@/lib/catalog";
import { getFlashDeals } from "@/lib/flash-deals";
import { QuickTopUp } from "@/components/home/quick-topup";
import { Countdown } from "@/components/home/countdown";
import { PurchaseTicker } from "@/components/home/ticker";

export const metadata = { title: "Home" };

/* Countdown target is a fixed demo instant (next UTC midnight after the
   demo NOW, 2026-10-25T12:00Z) — wall-clock reads at prerender block the
   build under Cache Components, and the display would depend on build time. */
const DEAL_ENDS = "2026-10-26T00:00:00Z";

async function FlashDeals() {
  const deals = await getFlashDeals();
  return (
    <div className="flex h-full flex-col gap-3">
      <div className="flex items-center justify-between">
        <p className="flex items-center gap-2 text-sm font-semibold text-ink">
          <Flame className="size-4 text-danger" aria-hidden />
          Flash deals · refresh hourly
        </p>
        <Countdown endsAt={DEAL_ENDS} />
      </div>
      <ul className="grid flex-1 gap-2 sm:grid-cols-2">
        {deals.slice(0, 4).map(({ item, deno }) => (
          <li key={item.slug + deno.sku}>
            <Link
              href={detailHrefOf(item)}
              className="group flex h-full cursor-pointer flex-col justify-between gap-1 rounded-tile-md bg-card-muted p-3.5 transition-shadow duration-200 ease-expo hover:shadow-tile"
            >
              <div>
                <p className="truncate text-2xs text-ink-faint">{item.name}</p>
                <p className="text-sm font-semibold text-ink">
                  {deno.label} <span className="text-2xs font-normal text-ink-faint">({item.currency})</span>
                </p>
              </div>
              <PriceTag cents={deno.priceCents} size="sm" />
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

function FlashDealsSkeleton() {
  return (
    <div className="flex h-full flex-col gap-3">
      <SkeletonText lines={1} />
      <div className="grid flex-1 gap-2 sm:grid-cols-2">
        {Array.from({ length: 4 }).map((_, i) => (
          <Skeleton key={i} className="h-[70px]" />
        ))}
      </div>
    </div>
  );
}

function Skeleton({ className = "" }: { className?: string }) {
  return <div aria-hidden className={`animate-pulse rounded-tile-md bg-card-muted ${className}`} />;
}

export default function HomePage() {
  const featured = featuredGames();
  const tintBg: Record<string, string> = { sand: "bg-sand", sage: "bg-sage", sky: "bg-sky", blush: "bg-blush", butter: "bg-butter" };
  const stat = [
    { k: "2.9M+", v: "top-ups delivered" },
    { k: "< 60s", v: "median delivery" },
    { k: "40+", v: "payment methods" },
    { k: "4.9/5", v: "reviewer score" },
  ];

  return (
    <div className="w-full px-3 sm:px-6 lg:px-8 xl:px-10 2xl:px-12 pb-8 pt-4 md:pt-6">
      <h1 className="sr-only">Slix — instant game top-ups, gift cards and credits</h1>

      <div className="grid gap-3 md:grid-cols-12 md:gap-4">
        {/* Hero tile */}
        <Tile tint="sand" className="bento-in col-span-12 p-7 md:col-span-8 md:p-10" style={{ "--i": 0 } as React.CSSProperties}>
          <Badge tone="ok" className="mb-5">All systems delivering</Badge>
          <p className="max-w-xl font-display text-3xl font-bold leading-[1.15] tracking-tight text-ink md:text-5xl">
            Game currency, delivered <em className="not-italic text-accent">before</em> the lobby
            starts.
          </p>
          <p className="mt-4 max-w-lg text-base leading-relaxed text-ink-soft">
            Official-source top-ups for PUBG, Free Fire, COD, Genshin, Roblox and more — plus gift
            cards for Steam, Apple, Google Play and Netflix. Paid now, loaded in seconds.
          </p>
          <ul className="mt-6 flex flex-wrap gap-2 text-2xs">
            {["Official sources only", "Escrow-protected orders", "No logins required"].map((f) => (
              <li
                key={f}
                className="flex items-center gap-1.5 rounded-pill bg-card px-3 py-2 font-medium text-ink-soft"
              >
                <Shield className="size-3.5 text-ok" aria-hidden /> {f}
              </li>
            ))}
          </ul>
        </Tile>

        {/* Stat tiles */}
        <div className="col-span-12 grid gap-3 md:col-span-4 md:grid-cols-2">
          {stat.map((s, i) => (
            <Tile
              key={s.v}
              tint={(["sky", "butter", "sage", "blush"] as const)[i % 4]}
              className="bento-in flex flex-col justify-between p-5 rounded-[28px] border border-line/60 transition-all hover:shadow-lift"
              style={{ "--i": i + 1 } as React.CSSProperties}
            >
              <p className="tnum font-display text-3xl font-bold tracking-tight text-ink">{s.k}</p>
              <p className="text-[13px] font-medium text-ink-soft leading-snug mt-2">{s.v}</p>
            </Tile>
          ))}
        </div>

        {/* Quick top-up bar */}
        <Tile tint="card" className="bento-in col-span-12 p-4 md:p-5" style={{ "--i": 4 } as React.CSSProperties}>
          <QuickTopUp />
        </Tile>

        {/* Flash deals + stats */}
        <Tile tint="sky" className="bento-in col-span-12 p-5 md:col-span-8 md:p-6" style={{ "--i": 5 } as React.CSSProperties}>
          <Suspense fallback={<FlashDealsSkeleton />}>
            <FlashDeals />
          </Suspense>
        </Tile>

        <Tile tint="butter" className="bento-in col-span-12 flex items-center gap-4 p-5 md:col-span-4" style={{ "--i": 6 } as React.CSSProperties}>
          <span className="flex size-12 shrink-0 items-center justify-center rounded-tile-md bg-card">
            <Coins className="size-6 text-warn" aria-hidden />
          </span>
          <div>
            <p className="font-display font-bold text-ink">Deal of the day</p>
            <p className="text-sm text-ink-soft">
              Genshin 3,280 crystals with a +600 bonus — cheapest anywhere right now.
            </p>
            <ButtonLink href="/topup/genshin-impact" variant="secondary" size="sm" className="mt-3">
              Claim the bonus
            </ButtonLink>
          </div>
        </Tile>

        {/* Featured games mosaic */}
        <div className="col-span-12">
          <SectionHeader eyebrow="Most topped-up" title="Top games right now" action="All 21 titles" actionHref="/games" />
          <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
            {featured.map((g, i) => (
              <li key={g.slug} className="bento-in" style={{ "--i": i + 2 } as React.CSSProperties}>
                <Link
                  href={`/topup/${g.slug}`}
                  className="group flex h-full cursor-pointer flex-col justify-between gap-4 rounded-tile bg-card p-4 shadow-tile transition-all duration-200 ease-expo hover:-translate-y-0.5 hover:shadow-lift"
                >
                  <div>
                    <span
                      aria-hidden
                      className={`mb-3 flex size-11 items-center justify-center rounded-tile-md text-lg font-bold text-ink ${tintBg[g.tint]}`}
                    >
                      {g.name.slice(0, 2).toUpperCase()}
                    </span>
                    <p className="text-sm font-semibold leading-snug text-ink">{g.name}</p>
                    <p className="tnum mt-1 flex items-center gap-1 text-2xs text-ink-faint">
                      <Star className="size-3 text-butter" aria-hidden />
                      {g.rating} · {g.deliverySeconds}s delivery
                    </p>
                  </div>
                  <PriceTag cents={Math.min(...g.denominations.map((dn) => dn.priceCents))} size="sm" />
                </Link>
              </li>
            ))}
          </ul>
        </div>

        {/* Trust bento */}
        <div className="col-span-12 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { icon: <ShieldCheck className="size-5 text-ok" />, t: "Official-source guarantee", x: "Every code is scanned-and-verified before it hits your inbox.", tint: "sand" },
            { icon: <Zap className="size-5 text-accent" />, t: "Under-60-second supply", x: "Median fulfillment 25s — some stores hold your code hostage; we don't.", tint: "sage" },
            { icon: <Chat className="size-5 text-warn" />, t: "Humans, 24/7", x: "Real support agents on chat, every hour, every timezone.", tint: "blush" },
            { icon: <GiftCard className="size-5 text-ink" />, t: "Gift every card", x: "Send any top-up as a claimable gift link with a note.", tint: "butter" },
          ].map((c, i) => (
            <Tile key={c.t} tint={c.tint as "sand"} className="bento-in p-5" style={{ "--i": i } as React.CSSProperties}>
              <span aria-hidden className="mb-3 flex size-10 items-center justify-center rounded-tile-md bg-card">
                {c.icon}
              </span>
              <p className="font-display font-bold text-ink">{c.t}</p>
              <p className="mt-1 text-sm leading-relaxed text-ink-soft">{c.x}</p>
            </Tile>
          ))}
        </div>

        {/* How it works teaser */}
        <Tile tint="card" className="bento-in col-span-12 p-6 md:col-span-7 md:p-8" style={{ "--i": 0 } as React.CSSProperties}>
          <SectionHeader eyebrow="Three steps" title="How a Slix order works" />
          <ol className="space-y-4">
            {[
              { n: "1", t: "Enter your player ID", x: "We look up your in-game nickname to confirm the account." },
              { n: "2", t: "Pay your way", x: "40+ methods — card, wallet, crypto, or your Slix balance." },
              { n: "3", t: "Track it live", x: "A live stepper shows every stage until your credits land." },
            ].map((s) => (
              <li key={s.n} className="flex gap-4">
                <span aria-hidden className="tnum flex size-9 shrink-0 items-center justify-center rounded-pill bg-ink font-mono text-sm font-bold text-canvas">
                  {s.n}
                </span>
                <div>
                  <p className="font-semibold text-ink">{s.t}</p>
                  <p className="text-sm text-ink-soft">{s.x}</p>
                </div>
              </li>
            ))}
          </ol>
          <ButtonLink href="/how-it-works" variant="secondary" size="sm" className="mt-6">
            See the full flow
          </ButtonLink>
        </Tile>

        {/* Gift cards teaser */}
        <Tile tint="sage" className="bento-in col-span-12 p-6 md:col-span-5 md:items-center md:flex md:flex-col md:justify-center md:p-8" style={{ "--i": 1 } as React.CSSProperties}>
          <div className="flex items-center gap-3">
            <span aria-hidden className="flex size-12 items-center justify-center rounded-tile-md bg-card">
              <GiftCard className="size-6" />
            </span>
            <div>
              <p className="font-display text-xl font-bold text-ink">Gift cards & apps</p>
              <p className="text-sm text-ink-soft">Steam · Apple · Google Play · Netflix · Discord Nitro…</p>
            </div>
          </div>
          <ul className="mt-5 grid grid-cols-2 gap-2 text-sm">
            {[
              { href: "/gift-cards/steam-wallet", label: "Steam" },
              { href: "/gift-cards/apple-itunes", label: "Apple / iTunes" },
              { href: "/streaming-apps", label: "Netflix & more" },
              { href: "/streaming-apps", label: "Discord Nitro" },
            ].map((l) => (
              <li key={l.label}>
                <Link
                  href={l.href}
                  className="flex cursor-pointer items-center justify-between rounded-tile-md bg-card px-4 py-3 font-medium text-ink transition-shadow hover:shadow-tile"
                >
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
          <ButtonLink href="/gift-cards" variant="secondary" size="sm" className="mt-5 self-start">
            Browse all cards
          </ButtonLink>
        </Tile>
      </div>

      {/* Live ticker */}
      <div className="mt-8">
        <p className="mb-2 text-2xs font-semibold tracking-widest text-ink-faint uppercase">
          Live purchases
        </p>
        <PurchaseTicker />
      </div>

      {/* SEO-friendly category chips */}
      <nav aria-label="All categories" className="mt-10 border-t border-line pt-6">
        <p className="mb-3 text-sm font-semibold text-ink-soft">Popular searches</p>
        <ul className="flex flex-wrap gap-2">
          {["buy pubg uc", "free fire diamonds", "cod points topup", "genshin crystals", "roblox robux", "tiktok coins", "bigo diamonds", "steam wallet code", "google play gift card", "apple itunes card"].map((q) => (
            <li key={q}>
              <Link
                href={`/search?q=${encodeURIComponent(q)}`}
                className="tnum cursor-pointer rounded-pill bg-card-muted px-3.5 py-2 text-xs font-medium text-ink-soft transition-colors hover:bg-card hover:text-ink"
              >
                {q}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </div>
  );
}
