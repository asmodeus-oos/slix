/* PAGE-023–PAGE-030 done — /topup/[slug] studio engine for the 8 parametric
   studios (pubg-mobile, free-fire, call-of-duty-mobile, mobile-legends,
   genshin-impact, roblox, tiktok, bigo-live) */

import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { ShieldCheck, Star, Zap, Clock, ArrowRight, Gamepad } from "@/components/icon";
import { Badge } from "@/components/ui/badge";
import { Tile } from "@/components/ui/tile";
import { formatUSD } from "@/components/ui/price";
import { SectionHeader } from "@/components/ui/section";
import { Skeleton, SkeletonText } from "@/components/ui/skeleton";
import { TopUpStudioEngine } from "@/components/studio/usi-studio-engine";
import { getStudio } from "@/lib/studio";
import { STUDIO_SLUGS } from "@/lib/studio-config";

/* Cache Components: the 8 studio paths are prerendered; unknown slugs call
   notFound() at request time (dynamicParams is not settable under the flag). */
export function generateStaticParams() {
  return STUDIO_SLUGS.map((slug) => ({ slug }));
}

export async function generateMetadata({
  params,
}: PageProps<"/topup/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const studio = await getStudio(slug);
  if (!studio) return {};
  const { game } = studio;
  const from = Math.min(
    ...game.denominations.filter((d) => d.stock !== "restocking").map((d) => d.priceCents)
  );
  return {
    title: `${game.name} Top-Up`,
    description: `Official ${game.name} ${game.currency} top-ups verified against ${game.idPattern ?? "your account"} — delivered in ~${game.deliverySeconds}s from ${formatUSD(from)}. No logins, escrow-protected.`,
  };
}

/* searchParams is request-only data: consumed inside this Suspense island so
   the studio tiles above and trust tiles below stay prerenderable.         */
async function StudioSection({
  searchParams,
  slug,
}: {
  searchParams: Promise<{ id?: string; zone?: string }>;
  slug: string;
}) {
  const studio = await getStudio(slug);
  if (!studio) notFound();
  const sp = await searchParams;
  const prefill = {
    id: typeof sp.id === "string" ? sp.id : undefined,
    zone: typeof sp.zone === "string" ? sp.zone : undefined,
  };
  return <TopUpStudioEngine game={studio.game} config={studio.config} prefill={prefill} />;
}

function EngineSkeleton() {
  return (
    <div aria-hidden>
      <div className="grid gap-3 md:grid-cols-12 md:gap-4">
        <Tile tint="card-muted" className="p-5 md:col-span-5 md:p-6">
          <SkeletonText lines={2} />
          <Skeleton className="mt-4 h-12" />
          <Skeleton className="mt-2 h-12" />
          <Skeleton className="mt-4 h-20" />
        </Tile>
        <div className="grid gap-3 md:col-span-7 md:gap-4">
          <Tile className="p-5 md:p-6">
            <SkeletonText lines={2} />
            <Skeleton className="mt-4 h-36" />
          </Tile>
          <Tile className="p-5 md:p-6">
            <Skeleton className="h-20" />
          </Tile>
        </div>
      </div>
      <Skeleton className="mt-3 h-[72px] rounded-tile md:mt-4" />
    </div>
  );
}

export default async function StudioPage({
  params,
  searchParams,
}: PageProps<"/topup/[slug]">) {
  const { slug } = await params;
  const isStudio = STUDIO_SLUGS.includes(slug);
  const studio = isStudio ? await getStudio(slug) : undefined;
  if (!studio) notFound();
  const { game } = studio;

  const pickable = game.denominations.filter((d) => d.stock !== "restocking");
  const cheapest = Math.min(...pickable.map((d) => d.priceCents));
  const others = STUDIO_SLUGS.filter((s) => s !== slug);

  return (
    <div className="w-full px-4 sm:px-6 lg:px-8 xl:px-12 2xl:px-16 pb-16 pt-6 md:pt-10">
      {/* Studio hero — one h1 per page */}
      <Tile tint={game.tint} className="p-6 md:p-9">
        <div className="mb-4 flex flex-wrap items-center gap-2">
          {game.badge && <Badge tone={game.badge === "Hot" ? "danger" : "accent"}>{game.badge}</Badge>}
          <Badge tone="neutral" dot={false}>
            <Star className="size-3" aria-hidden /> {game.rating} reviewer score
          </Badge>
          <Badge tone="neutral" dot={false}>
            <Zap className="size-3" aria-hidden /> ~{game.deliverySeconds}s delivery
          </Badge>
          <Badge tone="neutral" dot={false}>
            <Gamepad className="size-3" aria-hidden /> {game.monthlyPlayers} players
          </Badge>
        </div>
        <h1 className="max-w-2xl font-display text-3xl font-bold leading-[1.1] tracking-tight text-ink md:text-5xl">
          {game.name} top-up studio
        </h1>
        <p className="mt-3 max-w-xl text-base leading-relaxed text-ink-soft">
          Official-source {game.currency} delivered to{" "}
          <span className="font-medium text-ink">{(game.idPattern ?? "your account").toLowerCase()}</span> —
          from {formatUSD(cheapest)} a pack, verified with the {game.publisher} delivery gateway
          before you pay.
        </p>
      </Tile>

      {/* Engine (step 1–3 + sticky checkout) */}
      <div className="mt-3 md:mt-4">
        <Suspense fallback={<EngineSkeleton />}>
          <StudioSection searchParams={searchParams} slug={slug} />
        </Suspense>
      </div>

      {/* Static trust + cross-sell bento */}
      <div className="mt-3 grid gap-3 md:grid-cols-12 md:mt-4">
        <Tile tint="card" className="p-6 md:col-span-7 md:p-8">
          <SectionHeader eyebrow="Three steps" title={`How your ${game.currency} land`} />
          <ol className="space-y-4">
            {[
              {
                t: "Confirm your account",
                x: `We look up ${(game.idPattern ?? "your ID").toLowerCase()} through the official distributor gateway before any payment.`,
              },
              { t: "Pay your way", x: "Card, PayPal, Apple Pay, USDT or your Slix wallet — escrow-protected." },
              {
                t: "Watch it land live",
                x: `The order tracker steps through every stage until your ${game.currency} arrive (~${game.deliverySeconds}s median).`,
              },
            ].map((s, i) => (
              <li key={s.t} className="flex gap-4">
                <span
                  aria-hidden
                  className="tnum flex size-9 shrink-0 items-center justify-center rounded-pill bg-ink font-mono text-sm font-bold text-canvas"
                >
                  {i + 1}
                </span>
                <div>
                  <p className="font-semibold text-ink">{s.t}</p>
                  <p className="text-sm text-ink-soft">{s.x}</p>
                </div>
              </li>
            ))}
          </ol>
        </Tile>

        <Tile tint="butter" className="p-6 md:col-span-5">
          <span aria-hidden className="mb-3 flex size-10 items-center justify-center rounded-tile-md bg-card">
            <ShieldCheck className="size-5 text-ok" />
          </span>
          <p className="font-display font-bold text-ink">No account sharing, ever</p>
          <p className="mt-1 text-sm leading-relaxed text-ink-soft">
            Delivery is done through the {game.publisher} fulfillment ledger with your {game.idPattern ?? "ID"}
            only. If a pack sells through mid-checkout we substitute the closest tier at the same
            price, or refund automatically within 24 hours.
          </p>
          <Link
            href="/refund-policy"
            className="mt-3 inline-flex items-center gap-1 text-sm font-semibold text-accent"
          >
            Read the refund policy
            <ArrowRight className="size-4" aria-hidden />
          </Link>
        </Tile>

        <div className="md:col-span-12">
          <nav aria-label="Other top-up studios">
            <p className="mb-3 flex items-center gap-2 text-sm font-semibold text-ink-soft">
              <Clock className="size-4 text-ink-faint" aria-hidden /> Top up another title in the same
              flow
            </p>
            <ul className="flex flex-wrap gap-2">
              {others.map((s) => (
                <li key={s}>
                  <Link
                    href={`/topup/${s}`}
                    className="cursor-pointer rounded-pill bg-card-muted px-3.5 py-2 text-xs font-medium text-ink-soft transition-colors hover:bg-card hover:text-ink"
                  >
                    {s
                      .split("-")
                      .map((w) => w[0].toUpperCase() + w.slice(1))
                      .join(" ")}
                  </Link>
                </li>
              ))}
              <li>
                <Link
                  href="/topup/custom-amount"
                  className="cursor-pointer rounded-pill bg-accent-soft px-3.5 py-2 text-xs font-medium text-accent transition-colors hover:brightness-105"
                >
                  Custom amount
                </Link>
              </li>
              <li>
                <Link
                  href="/topup/bulk-order"
                  className="cursor-pointer rounded-pill bg-accent-soft px-3.5 py-2 text-xs font-medium text-accent transition-colors hover:brightness-105"
                >
                  Bulk order
                </Link>
              </li>
            </ul>
          </nav>
        </div>
      </div>

      <p className="mt-6 flex items-center justify-center gap-2 text-2xs text-ink-faint">
        Fastest packs start at {formatUSD(cheapest)}.
      </p>
    </div>
  );
}
