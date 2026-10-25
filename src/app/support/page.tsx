/* PAGE-073 done — /support (help center hub) */

import Link from "next/link";
import {
  Truck, Wallet, GiftCard, Shield, ShieldCheck, Ticket, Chat, Clock, ArrowRight,
} from "@/components/icon";
import { Tile } from "@/components/ui/tile";
import { Badge } from "@/components/ui/badge";
import { ButtonLink } from "@/components/ui/button";
import { SectionHeader } from "@/components/ui/section";
import { StatusPill } from "@/components/ui/status-pill";
import { SpSearchBar } from "@/components/support/search-bar";
import { KB_POPULAR, KB_COLLECTIONS } from "@/components/support/kb-data";
import { SP_SERVICES } from "@/components/support/data";

export const metadata = {
  title: "Help center",
  description: "Search orders, tickets, disputes and the Slix knowledge base — plus live chat 24/7.",
};

export default function SupportHubPage() {
  return (
    <div className="w-full px-4 sm:px-6 lg:px-8 xl:px-12 2xl:px-16 pb-4 pt-6 md:pt-10">
      {/* Search hero */}
      <Tile tint="sand" className="bento-in p-7 md:p-10" style={{ "--i": 0 } as React.CSSProperties}>
        <h1 className="max-w-2xl font-display text-3xl font-bold leading-[1.15] tracking-tight text-ink md:text-5xl">
          How can we help you <em className="not-italic text-accent">today</em>?
        </h1>
        <p className="mt-3 max-w-lg text-sm text-ink-soft">
          Search the knowledge base, track a guest order, or open a ticket — first agent reply
          averages 14 minutes, 24/7.
        </p>
        <div className="mt-6 max-w-2xl">
          <SpSearchBar />
        </div>
      </Tile>

      {/* Quick triage */}
      <SectionHeader className="mt-10" eyebrow="Quick triage" title="Common fixes in one click" />
      <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { href: "/support/order-lookup", icon: <Truck className="size-5 text-accent" />, t: "Where is my top-up?", x: "Track any SLX- order without signing in." },
          { href: "/kb/delivery-codes/verify-a-gift-code", icon: <GiftCard className="size-5 text-warn" />, t: "Verify a digital code", x: "Safe single-view codes + official redeem pages." },
          { href: "/kb/payments/paid-but-no-order", icon: <Wallet className="size-5 text-danger" />, t: "Payment, no order showing", x: "Deduction but no order? Recover it here." },
          { href: "/support/new-ticket", icon: <Shield className="size-5 text-ok" />, t: "Change wrong Player ID", x: "Catch it under 60s — we reach the distributor." },
        ].map((c, i) => (
          <li key={c.t} className="bento-in" style={{ "--i": i + 1 } as React.CSSProperties}>
            <Link
              href={c.href}
              className="flex h-full cursor-pointer flex-col justify-between gap-4 rounded-tile bg-card p-5 shadow-tile transition-all duration-200 ease-expo hover:-translate-y-0.5 hover:shadow-lift"
            >
              <span aria-hidden className="flex size-10 items-center justify-center rounded-tile-md bg-card-muted">
                {c.icon}
              </span>
              <span>
                <span className="block font-display font-bold text-ink">{c.t}</span>
                <span className="mt-1 block text-sm text-ink-soft">{c.x}</span>
              </span>
            </Link>
          </li>
        ))}
      </ul>

      {/* Category bento */}
      <SectionHeader className="mt-10" eyebrow="Browse by topic" title="Category directory" />
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { slug: "delivery-codes", icon: <Truck className="size-5" />, t: "Orders & delivery", x: "Mailboxes, recharge history, status pills.", tint: "sage" },
          { slug: "payments", icon: <Wallet className="size-5" />, t: "Payment", x: "Charges, 3DS, refunds and timelines.", tint: "sky" },
          { slug: "delivery-codes", icon: <GiftCard className="size-5" />, t: "Codes & vouchers", x: "Verified redeem flows and code safety.", tint: "butter" },
          { slug: "account-security", icon: <ShieldCheck className="size-5" />, t: "Account & security", x: "Recovery, devices and sign-in audit.", tint: "blush" },
        ].map((c, i) => (
          <Tile key={c.t} tint={c.tint as "sage"} className="bento-in p-5" style={{ "--i": i + 5 } as React.CSSProperties}>
            <span aria-hidden className="mb-3 flex size-10 items-center justify-center rounded-tile-md bg-card">
              {c.icon}
            </span>
            <p className="font-display font-bold text-ink">{c.t}</p>
            <p className="mt-1 text-sm text-ink-soft">{c.x}</p>
            <Link
              href={`/kb/${c.slug}`}
              className="group mt-4 inline-flex cursor-pointer items-center gap-1 text-sm font-semibold text-accent"
            >
              Open guides
              <ArrowRight className="size-4 transition-transform duration-150 ease-expo group-hover:translate-x-0.5" aria-hidden />
            </Link>
          </Tile>
        ))}
      </div>

      {/* Popular articles + escalator */}
      <div className="mt-10 grid gap-3 md:grid-cols-12">
        <Tile tint="card" className="bento-in p-6 md:col-span-7 md:p-8" style={{ "--i": 0 } as React.CSSProperties}>
          <SectionHeader eyebrow="Most answered" title="Popular articles" />
          <ol className="grid gap-2 sm:grid-cols-2">
            {KB_POPULAR.map((a) => (
              <li key={a.href}>
                <Link
                  href={a.href}
                  className="flex min-h-11 cursor-pointer flex-col justify-center gap-1 rounded-tile-md bg-card-muted px-4 py-3 transition-shadow hover:shadow-tile"
                >
                  <span className="text-sm font-semibold text-ink">{a.title}</span>
                  <span className="text-2xs text-ink-faint">{a.collectionTitle}</span>
                </Link>
              </li>
            ))}
          </ol>
          <div className="mt-5 flex flex-wrap gap-1.5">
            {KB_COLLECTIONS.map((c) => (
              <Link
                key={c.slug}
                href={`/kb/${c.slug}`}
                className="flex min-h-11 cursor-pointer items-center rounded-pill bg-accent-soft px-3.5 py-2 text-xs font-semibold text-accent transition-colors hover:bg-card"
              >
                {c.title}
              </Link>
            ))}
          </div>
        </Tile>

        <Tile tint="blush" className="bento-in p-6 md:col-span-5 md:p-8" style={{ "--i": 1 } as React.CSSProperties}>
          <span aria-hidden className="mb-4 flex size-12 items-center justify-center rounded-tile-md bg-card">
            <Ticket className="size-6 text-warn" aria-hidden />
          </span>
          <p className="font-display text-xl font-bold text-ink">Still stuck? Escalate.</p>
          <p className="mt-2 text-sm leading-relaxed text-ink-soft">
            Guided ticket wizard collects order number, UID and screenshots upfront — or hop on
            live chat and SlixBot pulls your order in seconds.
          </p>
          <div className="mt-5 flex flex-wrap gap-2">
            <ButtonLink href="/support/new-ticket" variant="primary" size="md">
              Open a ticket
            </ButtonLink>
            <ButtonLink href="/support/live-chat" variant="secondary" size="md">
              <Chat className="size-4" aria-hidden />
              Live chat
            </ButtonLink>
          </div>
          <p className="mt-4 flex items-center gap-1.5 text-2xs text-ink-soft">
            <Clock className="size-3.5" aria-hidden />
            Agents staffed 24/7 · chat median wait 90s
          </p>
        </Tile>
      </div>

      {/* Status strip */}
      <section aria-label="Service status" className="mt-10 border-t border-line pt-6">
        <SectionHeader eyebrow="Live status" title="Service board" as="h2" />
        <ul className="grid gap-2 sm:grid-cols-2 lg:grid-cols-5">
          {SP_SERVICES.map((s) => (
            <li key={s.id} className="flex items-center justify-between gap-2 rounded-tile-md bg-card px-4 py-3">
              <div>
                <p className="text-sm font-medium text-ink">{s.name}</p>
                <p className="text-2xs text-ink-faint">{s.note}</p>
              </div>
              <StatusPill status={s.status} />
            </li>
          ))}
        </ul>
        <p className="mt-4 flex items-center gap-3 rounded-tile bg-card-muted px-5 py-3 text-sm text-ink-soft">
          <Ticket className="size-4 shrink-0 text-accent" aria-hidden />
          <span>
            Signed in? Your ticket <Link href="/support/tickets/SP-1042" className="font-semibold text-accent underline decoration-from-font">SP-1042</Link>{" "}
            has activity — agent replied{" "}
            <span className="tnum">14:21</span>.
          </span>
          <Badge tone="warn" className="ml-auto hidden sm:inline-flex">1 open ticket</Badge>
        </p>
      </section>
    </div>
  );
}
