/* PAGE-059 done — /account/wallet (balance hub + spend dial + quick actions) */

import Link from "next/link";
import { ArrowRight, Globe, Refresh, Wallet as WalletIcon, Zap } from "@/components/icon";
import { Tile } from "@/components/ui/tile";
import { ButtonLink } from "@/components/ui/button";
import { formatUSD } from "@/components/ui/price";
import { AcPageTitle } from "@/components/account/kit";
import { AC_WALLET, acLedgerRows, acFmtDate } from "@/components/account/demo-data";

export const metadata = { title: "Wallet" };

export default function WalletPage() {
  const pct = Math.min(100, Math.round((AC_WALLET.monthSpentCents / AC_WALLET.monthBudgetCents) * 100));
  const radius = 44;
  const circumference = 2 * Math.PI * radius;
  const rows = acLedgerRows().slice(-4).reverse();

  return (
    <div className="grid gap-3 md:grid-cols-12 md:gap-4">
      <div className="md:col-span-12">
        <AcPageTitle
          eyebrow="Wallet"
          title="Balance hub"
          intro="Stored value for zero-fee, one-second top-ups — no third-party gateway between you and the lobby."
        />
      </div>

      {/* Primary balance card */}
      <Tile tint="butter" className="p-6 md:col-span-7">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-2xs font-semibold tracking-widest text-ink-faint uppercase">Available balance</p>
            <p className="tnum mt-1 font-display text-5xl font-bold text-ink">
              {formatUSD(AC_WALLET.availableCents, { compact: true })}
            </p>
            <p className="mt-2 text-sm text-ink-soft">
              Pending: <span className="tnum font-semibold text-ink">{formatUSD(AC_WALLET.pendingCents, { compact: true })}</span> — clears in ~1 day
            </p>
          </div>
          <span aria-hidden className="flex size-12 shrink-0 items-center justify-center rounded-tile-md bg-card">
            <WalletIcon className="size-6 text-ink" />
          </span>
        </div>
        <div className="mt-6 flex flex-wrap gap-2">
          <ButtonLink href="/account/wallet/deposit">+ Top up wallet</ButtonLink>
          <ButtonLink href="/account/notifications" variant="secondary">Auto-reload settings</ButtonLink>
          <ButtonLink href="/support" variant="secondary">Transfer to friend (P2P)</ButtonLink>
        </div>
        <p className="mt-4 text-xs text-ink-faint">
          Every cent is double-entry audited:{" "}
          <Link href="/account/wallet/transactions" className="font-semibold text-accent underline-offset-2 hover:underline">
            see the ledger
          </Link>
        </p>
      </Tile>

      {/* Spend dial (inline SVG, tnum everywhere numbers change) */}
      <Tile tint="card" className="flex items-center p-6 md:col-span-5">
        <div className="flex items-center gap-5">
          <svg
            viewBox="0 0 120 120"
            role="img"
            aria-label={`Spend this month: $${(AC_WALLET.monthSpentCents / 100).toFixed(2)} of a $${(AC_WALLET.monthBudgetCents / 100).toFixed(0)} budget, ${pct} percent used`}
            className="size-28 shrink-0 -rotate-90"
          >
            <circle cx="60" cy="60" r={radius} fill="none" strokeWidth="10" className="stroke-line" />
            <circle
              cx="60" cy="60" r={radius} fill="none" strokeWidth="10" strokeLinecap="round"
              className="stroke-accent"
              strokeDasharray={`${(pct / 100) * circumference} ${circumference}`}
            />
          </svg>
          <div className="min-w-0">
            <p className="text-2xs font-semibold tracking-widest text-ink-faint uppercase">Spent this month</p>
            <p className="tnum font-display text-2xl font-bold text-ink">
              {formatUSD(AC_WALLET.monthSpentCents, { compact: true })}
              <span className="font-medium text-ink-faint"> / {formatUSD(AC_WALLET.monthBudgetCents, { compact: true })}</span>
            </p>
            <p className="tnum mt-2 flex flex-wrap items-center gap-x-1.5 text-xs text-ink-soft">
              <Zap aria-hidden className="size-3.5 text-warn" />
              {AC_WALLET.lifetimeTopups} lifetime top-ups · {formatUSD(AC_WALLET.lifetimeTopupsCents, { compact: true })}
            </p>
          </div>
        </div>
      </Tile>

      {/* Recent wallet activity */}
      <Tile tint="card-muted" className="p-6 md:col-span-12">
        <div className="mb-4 flex items-end justify-between gap-4">
          <h2 className="font-display text-xl font-bold text-ink">Recent wallet activity</h2>
          <Link href="/account/wallet/transactions" className="group inline-flex min-h-11 items-center gap-1 text-sm font-semibold text-accent">
            Full ledger
            <ArrowRight className="size-4 transition-transform duration-150 ease-expo group-hover:translate-x-0.5" aria-hidden />
          </Link>
        </div>
        <ul className="divide-y divide-line">
          {rows.map((r) => (
            <li key={r.id} className="flex flex-wrap items-center gap-x-4 gap-y-1 py-3">
              <span className="min-w-0 flex-1 truncate text-sm font-medium text-ink">{r.description}</span>
              {r.ref && (
                <Link href={`/account/orders/${r.ref}`} className="tnum text-xs font-semibold text-accent underline-offset-2 hover:underline">
                  {r.ref}
                </Link>
              )}
              <span className="tnum text-xs text-ink-soft">{acFmtDate(r.date)}</span>
              <span className={`tnum w-20 text-end text-sm font-semibold ${r.kind === "credit" ? "text-ok" : "text-danger"}`}>
                {r.kind === "credit" ? "+" : "−"}{formatUSD(r.amountCents, { compact: true })}
              </span>
            </li>
          ))}
        </ul>
      </Tile>

      {/* Quick-action promos */}
      <div className="grid gap-3 md:col-span-12 md:grid-cols-2">
        <Tile tint="sage" className="flex items-center gap-4 p-5">
          <span aria-hidden className="flex size-11 shrink-0 items-center justify-center rounded-tile-md bg-card">
            <Refresh className="size-5 text-accent" />
          </span>
          <p className="min-w-0 flex-1 text-sm text-ink-soft">
            <span className="font-display font-bold text-ink">Auto-reload</span> tops you back to a set amount the moment you dip below it.
          </p>
          <ButtonLink href="/account/notifications" variant="secondary" size="sm">Configure</ButtonLink>
        </Tile>
        <Tile tint="sky" className="flex items-center gap-4 p-5">
          <span aria-hidden className="flex size-11 shrink-0 items-center justify-center rounded-tile-md bg-card">
            <Globe className="size-5 text-accent" />
          </span>
          <p className="min-w-0 flex-1 text-sm text-ink-soft">
            <span className="font-display font-bold text-ink">P2P transfers</span> send wallet credit to another Slix account, fee-free.
          </p>
          <ButtonLink href="/support" variant="secondary" size="sm">Try it</ButtonLink>
        </Tile>
      </div>
    </div>
  );
}
