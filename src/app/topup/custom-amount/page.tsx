/* PAGE-031 done — /topup/custom-amount */

import type { Metadata } from "next";
import Link from "next/link";

import { ArrowRight, Clock, Coins, Layout, Refresh, ShieldCheck } from "@/components/icon";
import { Badge } from "@/components/ui/badge";
import { Tile } from "@/components/ui/tile";
import { SectionHeader } from "@/components/ui/section";
import { CustomAmountCalculator } from "@/components/studio/usi-custom-amount";
import { STUDIO_SLUGS } from "@/lib/studio-config";

export const metadata: Metadata = {
  title: "Custom Amount Top-Up Calculator",
  description:
    "Slide to any non-standard amount across 8 supported titles — Slix computes the cheapest combination of stock denominations that covers it, with no broken bundles and escrow protection.",
};

const TITLES = STUDIO_SLUGS.length;

const EXPLAINERS = [
  {
    icon: Layout,
    tint: "sky",
    title: "Bundling, not guesswork",
    body: "A bounded pack-solver runs under the slider and picks the cheapest set of live SKU tiers that lands at or above your target. You always see every pack, its price, and its coverage before you commit.",
  },
  {
    icon: Clock,
    tint: "butter",
    title: "Same-time delivery",
    body: "Every pack in a custom bundle carries the same ~10s median delivery as its standard tier — the solver only combines denominations that are in stock right now, so nothing waits on restock.",
  },
  {
    icon: Refresh,
    tint: "sage",
    title: "Built for repeat runs",
    body: "Nudged past the last pack? Drag to your exact target and the mix re-computes instantly. Guild masters who need odd sizes per member should jump to the bulk order matrix instead.",
  },
] as const;

export default function CustomAmountPage() {
  return (
    <div className="w-full px-4 sm:px-6 lg:px-8 xl:px-12 2xl:px-16 pb-16 pt-6 md:pt-10">
      {/* Tool hero — one h1 per page */}
      <Tile tint="sand" className="p-6 md:p-9">
        <div className="mb-4 flex flex-wrap items-center gap-2">
          <Badge tone="accent" dot={false}>
            <Coins className="size-3" aria-hidden /> {TITLES} titles supported
          </Badge>
          <Badge tone="neutral" dot={false}>
            <ShieldCheck className="size-3" aria-hidden /> Escrow-protected
          </Badge>
        </div>
        <h1 className="max-w-2xl font-display text-3xl font-bold leading-[1.1] tracking-tight text-ink md:text-5xl">
          Custom amount calculator
        </h1>
        <p className="mt-3 max-w-xl text-base leading-relaxed text-ink-soft">
          Pick a title, drag to any target — the studio solves the cheapest live SKU combo
          that covers it and shows the full breakdown before you add anything to your cart.
        </p>
      </Tile>

      {/* Calculator */}
      <Tile tint="card" className="mt-3 p-5 md:mt-4 md:p-7">
        <SectionHeader eyebrow="Interactive tool" title="Slide to your exact target" />
        <CustomAmountCalculator />
      </Tile>

      {/* Explainer bento */}
      <div className="mt-3 grid gap-3 md:grid-cols-12 md:mt-4">
        {EXPLAINERS.map((e) => (
          <Tile key={e.title} tint={e.tint} className="p-6 md:col-span-4">
            <span aria-hidden className="mb-3 flex size-10 items-center justify-center rounded-tile-md bg-card">
              <e.icon className="size-5 text-ink-soft" />
            </span>
            <p className="font-display font-bold text-ink">{e.title}</p>
            <p className="mt-1.5 text-sm leading-relaxed text-ink-soft">{e.body}</p>
          </Tile>
        ))}

        <Tile tint="blush" className="p-6 md:col-span-8 md:p-8">
          <SectionHeader eyebrow="Good to know" title="When a slider isn't the right tool" />
          <ul className="space-y-3 text-sm leading-relaxed text-ink-soft">
            <li className="flex gap-3">
              <span aria-hidden className="mt-1.5 size-2 shrink-0 rounded-pill bg-ink-faint" />
              Buying a standard tier? Use the studio page directly — same price, one less step.
            </li>
            <li className="flex gap-3">
              <span aria-hidden className="mt-1.5 size-2 shrink-0 rounded-pill bg-ink-faint" />
              Paying for many players at once? The bulk order matrix takes a CSV of IDs and
              per-row packs in a single checkout.
            </li>
            <li className="flex gap-3">
              <span aria-hidden className="mt-1.5 size-2 shrink-0 rounded-pill bg-ink-faint" />
              The bundle solver never inflates beyond the smallest cover — the overshoot
              amount shown in the breakdown is exact, down to the last unit of your currency.
            </li>
          </ul>
          <Link
            href="/topup/bulk-order"
            className="mt-5 inline-flex items-center gap-1 text-sm font-semibold text-accent"
          >
            Try the bulk order matrix
            <ArrowRight className="size-4" aria-hidden />
          </Link>
        </Tile>
      </div>

      <p className="mt-6 text-center text-2xs text-ink-faint">
        Bundle mixes refresh with live stock — a sold-through tier is swapped automatically at the same price.
      </p>
    </div>
  );
}
