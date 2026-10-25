/* PAGE-012 done — /how-it-works how it works & redemption tutorials hub */

import { Suspense } from "react";
import Link from "next/link";
import { SfPageHero } from "@/components/storefront/SfPageHero";
import { SfSteps } from "@/components/storefront/SfSteps";
import { SfGridSkeleton } from "@/components/storefront/SfGridSkeleton";
import { SfFaq } from "@/components/storefront/SfFaq";
import { Tile } from "@/components/ui/tile";
import { getGames, getGiftCards, type ProductSummary } from "@/lib/storefront-cache";
import { Gamepad, Gift, Book, ShieldCheck, Zap } from "@/components/icon";

export const metadata = { title: "How it works" };

/* Two delivery shapes, two guides, plus per-game "where is my ID" hints
   — this page front-loads everything support used to get asked by mail. */

async function IdGuides() {
  const [games, cards]: [ProductSummary[], ProductSummary[]] = await Promise.all([
    getGames(),
    getGiftCards(),
  ]);

  return (
    <>
      <div
        tabIndex={0}
        role="region"
        aria-label="Where to find each game's player ID"
        className="overflow-x-auto rounded-tile bg-card p-5 shadow-tile md:p-6"
      >
        <table className="w-full min-w-md border-collapse text-sm">
          <caption className="mb-3 text-start font-display text-lg font-bold text-ink">
            Finding your in-game ID — every supported title
          </caption>
          <thead>
            <tr className="text-2xs uppercase tracking-wider text-ink-faint">
              <th scope="col" className="pb-2 text-start font-semibold">Title</th>
              <th scope="col" className="pb-2 text-start font-semibold">What we ask for</th>
              <th scope="col" className="pb-2 text-end font-semibold">Detail page</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {games.map((g) => (
              <tr key={g.item.slug} className="text-ink">
                <td className="py-2.5 font-medium">{g.item.name}</td>
                <td className="py-2.5 text-ink-soft">{g.item.idPattern ?? "Account username"}</td>
                <td className="py-2.5 text-end">
                  <Link
                    href={`/game/${g.item.slug}#buy`}
                    className="inline-flex h-9 min-w-11 items-center justify-center rounded-pill border border-line bg-card-muted px-3 text-2xs font-semibold text-ink-soft hover:bg-sand hover:text-ink"
                  >
                    See guide
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <Tile tint="sand" className="p-6">
          <Gamepad className="size-5 text-accent mb-2" aria-hidden />
          <h3 className="font-display text-lg font-bold text-ink">Direct top-up (games)</h3>
          <div className="mt-4">
            <SfSteps
              items={[
                { title: "Type your player ID", body: "Copied from the in-game profile screen — never from a friend's screenshot." },
                { title: "Slix verifies the nickname", body: "We resolve the ID server-side and show you the confirmed nickname before charging anything." },
                { title: "Pay with zero account access", body: "No logins, no 2FA codes. Payment completes to the distributor channel by ID." },
                { title: "Watch credits arrive", body: "The order stepper runs live (~15–40s median). A receipt with exact credited amounts lands in your inbox." },
              ]}
            />
          </div>
        </Tile>
        <Tile tint="sage" className="p-6" id="gift-cards">
          <Gift className="size-5 text-ok mb-2" aria-hidden />
          <h3 className="font-display text-lg font-bold text-ink">Scanned codes (gift cards)</h3>
          <div className="mt-4">
            <SfSteps
              items={[
                { title: "Check store country", body: `Every code names its store region — currently USA-store nationwide on the ${cards.length} brands we stock.` },
                { title: "Pick a value and pay", body: "Wallet tiers are pulled from the vault at purchase — you reserve a scanned, verified code instantly." },
                { title: "Reveal with one click", body: "The code shows on your order page with a copy button — no photos, no PDFs, no OCR traps." },
                { title: "Redeem on the account", body: "Redeeming is yours to do on the matching store account. Gifting claim links can wait in an email indefinitely." },
              ]}
            />
          </div>
        </Tile>
      </div>

      <div>
        <h2 className="mb-3 font-display text-xl font-bold text-ink md:text-2xl">Straight answers</h2>
        <div className="rounded-tile bg-card p-5 shadow-tile md:p-6">
          <SfFaq
            items={[
              { q: "Why do you need my player ID but never my password?", a: "Direct top-up works through official distributor channels that credit by numeric ID. A password would be useless to them and dangerous to you — accounts that demand logins are accounts that get stripped of purchases." },
              { q: "What if I typed the wrong ID?", a: "The nickname verification exists for exactly this. Check the confirmed name before paying; if you already paid, open a ticket within 24 hours — uncredited orders are recoverable, credited ones are not (see the refund policy)." },
              { q: "How fast is delivery, really?", a: "The median order sits between 12 and 40 seconds depending on the title's gateway, and the p95 stays under two minutes. Live status per gateway is on the status page." },
              { q: "Do codes expire?", a: "The supplier lots we stock are active cards; publisher terms govern expiry after redemption, not before. Buy a code, redeem it on your schedule — an unopened code does not decay." },
              { q: "Can I buy for a friend?", a: "Yes — enter their player ID or username, confirm the nickname shows them, and the credits land on their account. For gift cards, the claim link is made for exactly this." },
            ]}
          />
        </div>
      </div>
    </>
  );
}

export default function HowItWorksPage() {
  return (
    <div className="w-full px-4 sm:px-6 lg:px-8 xl:px-12 2xl:px-16 pb-4 pt-6 md:pt-10">
      <SfPageHero
        eyebrow="Tutorials"
        badge={{ tone: "ok", label: "Read in 3 minutes" }}
        title="How a Slix order works"
        intro="Two delivery shapes: direct top-up by player ID for games, and scanned vault codes for gift cards. Here's the full path from the in-game profile screen to credits landing — plus every FAQ that used to be a support ticket."
      >
        <div className="mt-5 flex flex-wrap gap-2">
          <a
            href="#gift-cards"
            className="inline-flex h-11 items-center gap-2 rounded-pill border border-ink/15 px-5 text-sm font-medium text-ink transition-colors hover:bg-canvas/30"
          >
            Gift-card section
          </a>
          <Link
            href="/game/pubg-mobile"
            className="inline-flex h-11 items-center gap-2 rounded-pill bg-ink px-5 text-sm font-medium text-canvas transition-all duration-150 hover:bg-ink/85 active:scale-[0.98]"
          >
            <Zap className="size-4" aria-hidden />
            Try it on a 15-second top-up
          </Link>
        </div>
      </SfPageHero>

      <div className="mt-6">
        <Suspense fallback={<SfGridSkeleton count={4} cols="grid-cols-1 sm:grid-cols-2" cardClass="h-72" />}>
          <IdGuides />
        </Suspense>
      </div>

      <ul className="mt-10 grid gap-3 sm:grid-cols-3">
        <Tile tint="sky" className="flex items-start gap-3 p-5">
          <Book className="mt-0.5 size-5 shrink-0 text-accent" aria-hidden />
          <div>
            <h2 className="font-semibold text-ink">Guides instead of tickets</h2>
            <p className="text-sm text-ink-soft">Every ID hint lives on the title&apos;s own detail page too.</p>
          </div>
        </Tile>
        <Tile tint="blush" className="flex items-start gap-3 p-5">
          <ShieldCheck className="mt-0.5 size-5 shrink-0 text-ok" aria-hidden />
          <div>
            <h2 className="font-semibold text-ink">Verification before charge</h2>
            <p className="text-sm text-ink-soft">Nicknames are confirmed server-side so typos burn nothing.</p>
          </div>
        </Tile>
        <Tile tint="butter" className="flex items-start gap-3 p-5">
          <Gift className="mt-0.5 size-5 shrink-0 text-warn" aria-hidden />
          <div>
            <h2 className="font-semibold text-ink">Escrow end-to-end</h2>
            <p className="text-sm text-ink-soft">Funds release only after your order confirms on the channel.</p>
          </div>
        </Tile>
      </ul>
    </div>
  );
}
