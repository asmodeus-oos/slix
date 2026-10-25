/* PAGE-055 done — /account (overview bento dashboard) */

import Link from "next/link";
import { Book, Coins, Gamepad, Heart, Shield, Ticket, Wallet as WalletIcon, Zap } from "@/components/icon";
import { Badge } from "@/components/ui/badge";
import { Tile } from "@/components/ui/tile";
import { ButtonLink } from "@/components/ui/button";
import { StatusPill } from "@/components/ui/status-pill";
import { formatUSD } from "@/components/ui/price";
import { getCatalogItem } from "@/lib/catalog";
import { AcPageTitle, AcMeter, AcStat } from "@/components/account/kit";
import {
  AC_PLAYER_SEED, AC_SECURITY_SCORE, AC_TIER, AC_WALLET, AC_POINTS, AC_NEXT_TIER, AC_NEXT_TIER_AT,
  acFmtShortDate, acOrderProgress, acRecentOrders,
} from "@/components/account/demo-data";

export const metadata = { title: "Account overview" };

/* The account section's one h1 per page lives here via AcPageTitle.     */
function ProgressDots({ done }: { done: number }) {
  return (
    <span aria-label={`Delivery progress: ${done} of 5 steps`} className="flex items-center gap-1">
      {Array.from({ length: 5 }).map((_, i) => (
        <span key={i} aria-hidden className={`size-1.5 rounded-pill ${i < done ? "bg-accent" : "bg-line"}`} />
      ))}
    </span>
  );
}

export default function AccountOverviewPage() {
  const recent = acRecentOrders(5);

  return (
    <>
      <AcPageTitle
        eyebrow="Account"
        title="Your Slix dashboard"
        intro="Wallet, orders, loyalty and security — everything in one warm place."
        action={{ label: "Open wallet", href: "/account/wallet" }}
      />
      <div className="grid gap-3 md:grid-cols-12 md:gap-4">
      {/* Wallet balance tile */}
      <Tile tint="sand" className="p-6 md:col-span-5">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-2xs font-semibold tracking-widest text-ink-faint uppercase">Wallet balance</p>
            <p className="tnum mt-1 font-display text-4xl font-bold text-ink">
              {formatUSD(AC_WALLET.availableCents, { compact: true })}
            </p>
            <p className="mt-1 text-xs text-ink-soft">
              <span className="tnum">{formatUSD(AC_WALLET.pendingCents, { compact: true })}</span> pending
              (bank transfer, clears in ~1 day)
            </p>
          </div>
          <span aria-hidden className="flex size-11 shrink-0 items-center justify-center rounded-tile-md bg-card">
            <WalletIcon className="size-5 text-ink" />
          </span>
        </div>
        <div className="mt-5 flex flex-wrap gap-2">
          <ButtonLink href="/account/wallet/deposit" size="sm">Deposit funds</ButtonLink>
          <ButtonLink href="/account/wallet" variant="secondary" size="sm">Open wallet</ButtonLink>
        </div>
      </Tile>

      {/* Loyalty tile */}
      <Tile tint="butter" className="p-6 md:col-span-4">
        <AcStat label="Loyalty points" value={AC_POINTS.toLocaleString("en-US")} hint={`${AC_TIER} tier — keep earning`} />
        <div className="mt-4">
          <AcMeter value={AC_POINTS} max={AC_NEXT_TIER_AT} label={`Progress to ${AC_NEXT_TIER} tier`} track="bg-card" />
          <p className="tnum mt-2 text-xs text-ink-soft">
            {(AC_NEXT_TIER_AT - AC_POINTS).toLocaleString("en-US")} points to {AC_NEXT_TIER}
          </p>
        </div>
        <ButtonLink href="/account/rewards" variant="secondary" size="sm" className="mt-5">
          Reward center
        </ButtonLink>
      </Tile>

      {/* Support tile */}
      <Tile tint="sky" className="flex flex-col justify-between p-6 md:col-span-3">
        <span aria-hidden className="flex size-11 items-center justify-center rounded-tile-md bg-card">
          <Ticket className="size-5 text-accent" />
        </span>
        <div className="mt-4">
          <AcStat label="Support" value="1" hint="Active ticket — reply within 4h" />
          <ButtonLink href="/support" variant="secondary" size="sm" className="mt-4">
            Open tickets
          </ButtonLink>
        </div>
      </Tile>

      {/* Recent orders */}
      <Tile tint="card" className="p-6 md:col-span-7">
        <div className="mb-4 flex items-end justify-between gap-4">
          <h2 className="font-display text-xl font-bold text-ink">Recent orders</h2>
          <Link href="/account/orders" className="min-h-11 text-sm font-semibold text-accent">
            All orders
          </Link>
        </div>
        <ul className="divide-y divide-line">
          {recent.map((o) => (
            <li key={o.number} className="flex flex-wrap items-center gap-x-4 gap-y-1 py-3">
              <Link href={`/account/orders/${o.number}`} className="min-w-0 flex-1 cursor-pointer">
                <span className="tnum block text-sm font-semibold text-ink">{o.number}</span>
                <span className="block text-xs text-ink-soft">
                  {o.items.map((it) => it.gameName).join(" · ")} · {acFmtShortDate(o.placedAt)}
                </span>
              </Link>
              <ProgressDots done={acOrderProgress(o)} />
              <StatusPill status={o.status} />
              <span className="tnum w-16 text-right text-sm font-semibold text-ink">
                {formatUSD(o.totalCents, { compact: true })}
              </span>
              <Link
                href={`/topup/${o.items[0].gameSlug}`}
                className="min-h-11 rounded-pill text-xs font-semibold text-accent underline-offset-2 hover:underline"
              >
                Re-order
              </Link>
            </li>
          ))}
        </ul>
      </Tile>

      {/* Saved player cards */}
      <Tile tint="sage" className="p-6 md:col-span-5">
        <div className="mb-4 flex items-end justify-between gap-4">
          <h2 className="font-display text-xl font-bold text-ink">Saved players</h2>
          <Link href="/account/player-book" className="min-h-11 text-sm font-semibold text-accent">
            Player book
          </Link>
        </div>
        <ul className="flex flex-col gap-2">
          {AC_PLAYER_SEED.map((p) => (
            <li key={p.id} className="flex items-center justify-between gap-3 rounded-tile-md bg-card px-4 py-3">
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-ink">
                  {getCatalogItem(p.gameSlug)?.name ?? p.gameSlug}
                  {p.favorite && <Badge tone="warn" dot={false} className="ms-2">Fav</Badge>}
                </p>
                <p className="tnum truncate text-xs text-ink-soft">{p.gameId}</p>
              </div>
              <Link
                href={`/topup/${p.gameSlug}`}
                className="min-h-11 shrink-0 rounded-pill px-2 text-xs font-semibold text-accent underline-offset-2 hover:underline"
              >
                Top up
              </Link>
            </li>
          ))}
        </ul>
      </Tile>

      {/* Security score */}
      <Tile tint="card-muted" className="flex items-center gap-4 p-6 md:col-span-4">
        <div
          role="img"
          aria-label={`Security health score ${AC_SECURITY_SCORE} out of 100`}
          className="relative shrink-0"
        >
          <svg viewBox="0 0 72 72" className="size-20 -rotate-90">
            <circle cx="36" cy="36" r="30" fill="none" strokeWidth="8" className="stroke-line" />
            <circle
              cx="36" cy="36" r="30" fill="none" strokeWidth="8" strokeLinecap="round"
              className="stroke-ok"
              strokeDasharray={`${(AC_SECURITY_SCORE / 100) * 188.5} 188.5`}
            />
          </svg>
          <p className="tnum absolute inset-0 flex rotate-90 items-center justify-center font-display text-lg font-bold text-ink">
            {AC_SECURITY_SCORE}
          </p>
        </div>
        <div>
          <p className="flex items-center gap-2 font-display font-bold text-ink">
            <Shield className="size-4 text-ok" aria-hidden /> Security health
          </p>
          <p className="mt-1 text-sm leading-snug text-ink-soft">
            Good. Turn on 2FA to reach <span className="tnum font-semibold text-ink">100</span>.
          </p>
          <ButtonLink href="/account/security" variant="secondary" size="sm" className="mt-3">
            Security center
          </ButtonLink>
        </div>
      </Tile>

      {/* Quick actions */}
      <div className="grid grid-cols-2 gap-3 md:col-span-8 md:grid-cols-4">
        {[
          { href: "/account/player-book", icon: <Book className="size-5 text-accent" />, t: "Player book", x: "IDs & servers" },
          { href: "/account/wishlist", icon: <Heart className="size-5 text-danger" />, t: "Wishlist", x: "Price-drop alerts" },
          { href: "/account/referrals", icon: <Zap className="size-5 text-warn" />, t: "Referrals", x: "Earn commission" },
          { href: "/account/cashback", icon: <Coins className="size-5 text-ok" />, t: "Cashback", x: "Campaign rewards" },
        ].map((a) => (
          <Link
            key={a.href}
            href={a.href}
            className="group flex cursor-pointer flex-col gap-2 rounded-tile bg-card p-4 shadow-tile transition-all duration-200 ease-expo hover:-translate-y-0.5 hover:shadow-lift"
          >
            <span aria-hidden className="flex size-10 items-center justify-center rounded-tile-md bg-card-muted">
              {a.icon}
            </span>
            <p className="text-sm font-semibold text-ink">{a.t}</p>
            <p className="text-xs text-ink-soft">{a.x}</p>
          </Link>
        ))}
      </div>

      {/* Gift shortcut strip */}
      <Tile tint="blush" className="flex items-center gap-4 p-5 md:col-span-12">
        <span aria-hidden className="flex size-11 shrink-0 items-center justify-center rounded-tile-md bg-card">
          <Gamepad className="size-5 text-ink" />
        </span>
        <p className="flex-1 text-sm text-ink-soft">
          Send any top-up as a gift — claim links with a note, delivery confirmed in your
          <Link href="/account/gifts" className="mx-1 font-semibold text-accent underline-offset-2 hover:underline">gift history</Link>.
        </p>
        <ButtonLink href="/games" variant="secondary" size="sm">
          Browse catalog
        </ButtonLink>
      </Tile>
      </div>
    </>
  );
}
