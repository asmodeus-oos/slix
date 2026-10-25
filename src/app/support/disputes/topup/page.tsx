/* PAGE-076 done — /support/disputes/topup (delivery dispute wizard) */

import Link from "next/link";
import { Tile } from "@/components/ui/tile";
import { buttonClass } from "@/components/ui/button";
import { SectionHeader } from "@/components/ui/section";
import { StatusPill } from "@/components/ui/status-pill";
import { SpDisputeWizard } from "@/components/support/dispute-wizard";
import { SP_DISPUTES } from "@/components/support/data";
import { Zap, Book, Check } from "@/components/icon";

export const metadata = {
  title: "Top-up delivery dispute",
  description: "Automated investigation for orders where coins or UC never arrived.",
};

export default function TopupDisputePage() {
  return (
    <div className="w-full px-4 sm:px-6 lg:px-8 xl:px-12 2xl:px-16 pb-4 pt-6 md:pt-10">
      <div className="grid gap-3 md:grid-cols-12 md:gap-4">
        {/* Wizard */}
        <Tile tint="card" className="bento-in p-7 md:col-span-8 md:p-9" style={{ "--i": 0 } as React.CSSProperties}>
          <nav aria-label="Breadcrumb" className="mb-5 flex items-center gap-1.5 text-2xs text-ink-faint">
            <Link href="/support" className="cursor-pointer font-semibold text-accent hover:underline">
              Help center
            </Link>
            <span aria-hidden>/</span>
            <span>Disputes</span>
            <span aria-hidden>/</span>
            <span>Top-up delivery</span>
          </nav>
          <h1 className="font-display text-3xl font-bold tracking-tight text-ink md:text-4xl">
            Coins not delivered? Open an investigation.
          </h1>
          <p className="mt-3 max-w-xl text-sm text-ink-soft">
            Four short steps. On submit we ping the game distributor&apos;s ledger, match your in-game
            recharge history, and a human closes the loop if the data disagrees.
          </p>
          <div className="mt-7">
            <SpDisputeWizard kind="topup" />
          </div>
        </Tile>

        {/* Rail */}
        <div className="flex flex-col gap-3 md:col-span-4">
          <Tile tint="sky" className="bento-in p-6" style={{ "--i": 1 } as React.CSSProperties}>
            <p className="mb-2 flex items-center gap-2 font-display text-base font-bold text-ink">
              <Zap className="size-4 text-accent" aria-hidden />
              Upstream check — automatic
            </p>
            <p className="text-sm text-ink-soft">
              When your case opens, Slix queries the distributor relay for your player ID: balance
              deltas, pending reservations and mailbox receipts are matched against your order.
            </p>
            <ul className="mt-4 flex flex-col gap-2">
              {[
                "Last relay ping: 2 min ago",
                "Account history verified against order SLX- data",
                "Median investigation close: 6h 40m",
              ].map((l) => (
                <li key={l} className="flex items-center gap-2 rounded-tile-md bg-card px-3.5 py-2.5 text-xs font-medium text-ink-soft">
                  <Check className="size-3.5 shrink-0 text-ok" aria-hidden />
                  <span className="tnum">{l}</span>
                </li>
              ))}
            </ul>
          </Tile>

          <Tile tint="card" className="bento-in p-6" style={{ "--i": 2 } as React.CSSProperties}>
            <SectionHeader eyebrow="Existing disputes" title="Your case board" />
            <ul className="flex flex-col gap-2">
              {SP_DISPUTES.map((d) => (
                <li key={d.id} className="flex items-center justify-between gap-2 rounded-tile-md bg-card-muted px-4 py-3">
                  <div>
                    <p className="tnum text-sm font-semibold text-ink">{d.id}</p>
                    <p className="text-2xs text-ink-soft">{d.subject} · opened {d.opened}</p>
                  </div>
                  <StatusPill status={d.status} />
                </li>
              ))}
            </ul>
          </Tile>

          <Tile tint="butter" className="bento-in p-6" style={{ "--i": 3 } as React.CSSProperties}>
            <p className="mb-2 flex items-center gap-2 text-sm font-semibold text-ink">
              <Book className="size-4 text-warn" aria-hidden />
              Before you file
            </p>
            <p className="text-sm text-ink-soft">Most “missing” packs live in the in-game mailbox.</p>
            <Link
              href="/kb/delivery-codes/check-your-in-game-mailbox"
              className={buttonClass("secondary", "md", "mt-3 w-full")}
            >
              Read the 4-minute guide
            </Link>
          </Tile>
        </div>
      </div>
    </div>
  );
}
