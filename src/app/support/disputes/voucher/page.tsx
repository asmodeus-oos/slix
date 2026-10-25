/* PAGE-077 done — /support/disputes/voucher (invalid voucher report) */

import Link from "next/link";
import { Tile } from "@/components/ui/tile";
import { buttonClass } from "@/components/ui/button";
import { SectionHeader } from "@/components/ui/section";
import { StatusPill } from "@/components/ui/status-pill";
import { SpDisputeWizard } from "@/components/support/dispute-wizard";
import { SP_DISPUTES } from "@/components/support/data";
import { GiftCard, Clock, ShieldCheck } from "@/components/icon";

export const metadata = {
  title: "Report a voucher code",
  description: "Invalid or already-redeemed voucher intake with supplier batch cross-reference.",
};

export default function VoucherDisputePage() {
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
            <span>Voucher code</span>
          </nav>
          <h1 className="font-display text-3xl font-bold tracking-tight text-ink md:text-4xl">
            Report a missing or invalid voucher code
          </h1>
          <p className="mt-3 max-w-xl text-sm text-ink-soft">
            Invalid code at the official redeem page? File it here — the report is timestamped and
            cross-referenced against the supplier&apos;s batch activation records. Only the last 4
            characters ever leave this form.
          </p>
          <div className="mt-7">
            <SpDisputeWizard kind="voucher" />
          </div>
        </Tile>

        {/* Rail */}
        <div className="flex flex-col gap-3 md:col-span-4">
          <Tile tint="sage" className="bento-in p-6" style={{ "--i": 1 } as React.CSSProperties}>
            <p className="mb-2 flex items-center gap-2 font-display text-base font-bold text-ink">
              <GiftCard className="size-4 text-ok" aria-hidden />
              Batch cross-reference
            </p>
            <p className="text-sm text-ink-soft">
              Every voucher ships in a supplier batch. On submit we log your redeem timestamp and
              check the batch ledger: if the code never activated, replacement or refund is
              automatic.
            </p>
            <ul className="mt-4 flex flex-col gap-2">
              {[
                "Timestamps logged in UTC to the batch record",
                "Single retry policy — repeated guesses can lock codes",
                "Median close: under 1 business day",
              ].map((l) => (
                <li
                  key={l}
                  className="flex items-start gap-2 rounded-tile-md bg-card px-3.5 py-2.5 text-xs font-medium text-ink-soft"
                >
                  <ShieldCheck className="mt-0.5 size-3.5 shrink-0 text-ok" aria-hidden />
                  {l}
                </li>
              ))}
            </ul>
          </Tile>

          <Tile tint="card" className="bento-in p-6" style={{ "--i": 2 } as React.CSSProperties}>
            <SectionHeader eyebrow="Existing disputes" title="Your case board" />
            <ul className="flex flex-col gap-2">
              {SP_DISPUTES.filter((d) => d.subject.toLowerCase().includes("code") || d.status === "refunded").map((d) => (
                <li key={d.id} className="flex items-center justify-between gap-2 rounded-tile-md bg-card-muted px-4 py-3">
                  <div>
                    <p className="tnum text-sm font-semibold text-ink">{d.id}</p>
                    <p className="text-2xs text-ink-soft">{d.subject} · opened {d.opened}</p>
                  </div>
                  <StatusPill status={d.status} />
                </li>
              ))}
            </ul>
            <p className="mt-3 text-2xs text-ink-faint">
              Showing the voucher-related cases from the demo board.
            </p>
          </Tile>

          <Tile tint="blush" className="bento-in p-6" style={{ "--i": 3 } as React.CSSProperties}>
            <p className="mb-2 flex items-center gap-2 text-sm font-semibold text-ink">
              <Clock className="size-4 text-danger" aria-hidden />
              Ever meet a “code checker” site?
            </p>
            <p className="text-sm text-ink-soft">
              They redeem before you do. Never paste a live code outside the publisher&apos;s official
              redeem page.
            </p>
            <Link
              href="/kb/fraud-safety/checker-sites"
              className={buttonClass("secondary", "md", "mt-3 w-full")}
            >
              Read the warning guide
            </Link>
          </Tile>
        </div>
      </div>
    </div>
  );
}
