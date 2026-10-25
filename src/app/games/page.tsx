/* PAGE-002 done — /games master game catalog & directory */

import { Suspense } from "react";
import Link from "next/link";
import { SfPageHero } from "@/components/storefront/SfPageHero";
import { SfProductCard } from "@/components/storefront/SfProductCard";
import { SfGridSkeleton } from "@/components/storefront/SfGridSkeleton";
import { SectionHeader } from "@/components/ui/section";
import { Tile } from "@/components/ui/tile";
import { EmptyState } from "@/components/ui/empty-state";
import { ButtonLink } from "@/components/ui/button";
import {
  getGames,
  getPublishers,
  platformOf,
  type ProductSummary,
} from "@/lib/storefront-cache";

export const metadata = { title: "All games" };

type SP = Record<string, string | string[] | undefined>;

const s = (v: string | string[] | undefined): string => (typeof v === "string" ? v : "");

const LETTERS = "CDEFGHIJKLMNOPQRSTUVWXYZ";

function applyFilters(list: ProductSummary[], f: { platform: string; publisher: string; letter: string; sort: string }): ProductSummary[] {
  let out = list;
  if (f.platform === "mobile" || f.platform === "pc" || f.platform === "console" || f.platform === "app") {
    out = out.filter((p) => platformOf(p.item.slug) === f.platform);
  }
  if (f.publisher) out = out.filter((p) => p.item.publisher === f.publisher);
  if (f.letter && f.letter !== "#") {
    out = out.filter((p) => p.item.name[0].toUpperCase() === f.letter);
  }
  if (f.sort === "az") out = [...out].sort((a, b) => a.item.name.localeCompare(b.item.name));
  else if (f.sort === "price") out = [...out].sort((a, b) => a.fromCents - b.fromCents);
  else out = [...out].sort((a, b) => b.item.rating - a.item.rating);
  return out;
}

function letterIndex(list: ProductSummary[]) {
  const letters = new Set(list.map((p) => p.item.name[0].toUpperCase()));
  return ["#", ...LETTERS.split("")].filter((l) => l === "#" || letters.has(l));
}

function platformLabel(list: ProductSummary[]) {
  const counts: Record<string, number> = {};
  for (const p of list) {
    const k = platformOf(p.item.slug);
    counts[k] = (counts[k] ?? 0) + 1;
  }
  return [
    { value: "", label: `All platforms (${list.length})` },
    { value: "mobile", label: `Mobile (${counts["mobile"] ?? 0})` },
    { value: "pc", label: `PC & console-ready (${counts["pc"] ?? 0})` },
    { value: "app", label: `Social apps (${counts["app"] ?? 0})` },
  ];
}
async function CatalogBody({ searchParams }: { searchParams: Promise<SP> }) {
  const sp = await searchParams;
  const all = await getGames();
  const publishers = await getPublishers();
  const f = {
    platform: s(sp.platform),
    publisher: s(sp.publisher),
    letter: s(sp.letter),
    sort: s(sp.sort) || "popular",
  };
  const list = applyFilters(all, f);
  const platformOpts = platformLabel(all);

  return (
    <>
      {/* Filter sidebar + grid: bento two-col on desktop */}
      <div className="grid gap-3 lg:grid-cols-[260px_1fr]">
        <Tile tint="card" className="h-fit p-5">
          <form method="GET" action="/games" aria-label="Filter the game catalog">
            <input type="hidden" name="letter" value={f.letter} />
            <p className="mb-2 text-2xs font-semibold tracking-widest text-ink-faint uppercase">
              Filter
            </p>
            <label htmlFor="platform" className="mb-1 block text-xs font-medium text-ink-soft">
              Platform
            </label>
            <select
              id="platform"
              name="platform"
              defaultValue={f.platform}
              className="h-11 w-full cursor-pointer rounded-tile-md border border-line bg-card px-3 text-sm text-ink focus-visible:border-accent focus-visible:outline-hidden"
            >
              {platformOpts.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </select>

            <label htmlFor="publisher" className="mb-1 mt-4 block text-xs font-medium text-ink-soft">
              Publisher
            </label>
            <select
              id="publisher"
              name="publisher"
              defaultValue={f.publisher}
              className="h-11 w-full cursor-pointer rounded-tile-md border border-line bg-card px-3 text-sm text-ink focus-visible:border-accent focus-visible:outline-hidden"
            >
              <option value="">All publishers</option>
              {publishers.map((p) => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
            </select>

            <label htmlFor="sort" className="mb-1 mt-4 block text-xs font-medium text-ink-soft">
              Sort
            </label>
            <select
              id="sort"
              name="sort"
              defaultValue={f.sort}
              className="h-11 w-full cursor-pointer rounded-tile-md border border-line bg-card px-3 text-sm text-ink focus-visible:border-accent focus-visible:outline-hidden"
            >
              <option value="popular">Most popular</option>
              <option value="az">A → Z</option>
              <option value="price">Lowest from-price</option>
            </select>

            <button
              type="submit"
              className="mt-4 h-11 w-full cursor-pointer rounded-pill bg-ink px-4 text-sm font-medium text-canvas transition-all duration-150 hover:bg-ink/85 active:scale-[0.98]"
            >
              Apply filters
            </button>
          </form>

          <p className="mt-5 text-2xs leading-relaxed text-ink-faint">
            Delivery type is decided by the title: game currencies are direct top-up by player ID;
            gift-card style voucher PINs live under{" "}
            <Link href="/gift-cards" className="font-medium text-accent underline-offset-2 hover:underline">
              gift cards
            </Link>
            .
          </p>
        </Tile>

        <div>
          {/* Alphabetical index — URL state reflection: /games?letter=P */}
          <nav aria-label="Alphabetical index" className="mb-4 flex flex-wrap gap-1.5">
            {letterIndex(all).map((l) => {
              const active = (f.letter || "#") === l;
              const params = new URLSearchParams();
              if (f.platform) params.set("platform", f.platform);
              if (f.publisher) params.set("publisher", f.publisher);
              if (f.sort && f.sort !== "popular") params.set("sort", f.sort);
              if (l !== "#") params.set("letter", l);
              const qs = params.toString();
              return (
                <a
                  key={l}
                  href={`/games${qs ? `?${qs}` : ""}`}
                  aria-current={active ? "true" : undefined}
                  className={`tnum flex h-9 min-w-11 cursor-pointer items-center justify-center rounded-pill border text-xs font-semibold transition-colors ${
                    active
                      ? "border-ink bg-ink text-canvas"
                      : "border-line bg-card text-ink-soft hover:bg-card-muted hover:text-ink"
                  }`}
                >
                  {l}
                </a>
              );
            })}
          </nav>

          {list.length === 0 ? (
            <EmptyState
              title="No games match those filters"
              body="Try clearing the publisher or platform filter — every supported title stays listed here."
            />
          ) : (
            <>
              <p className="tnum mb-3 text-xs text-ink-faint" aria-live="polite">
                Showing {list.length} of {all.length} supported games
              </p>
              <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-6">
                {list.map((p) => (
                  <li key={p.item.slug}>
                    <SfProductCard
                      summary={p}
                      href={`/game/${p.item.slug}`}
                      kind="game"
                      note={p.item.monthlyPlayers}
                    />
                  </li>
                ))}
              </ul>
            </>
          )}

          {/* Other shelves */}
          <div className="mt-10 grid gap-3 sm:grid-cols-2">
            <Tile tint="sage" className="flex flex-col gap-2 p-6">
              <SectionHeader as="h3" eyebrow="Also" title="Gift cards & vouchers" />
              <p className="text-sm text-ink-soft">
                Steam, Apple, Google Play, Xbox and PlayStation wallet codes with USA-store
                guarantee and instant reveal.
              </p>
              <ButtonLink href="/gift-cards" variant="secondary" size="sm" className="self-start">
                Browse gift cards
              </ButtonLink>
            </Tile>
            <Tile tint="blush" className="flex flex-col gap-2 p-6">
              <SectionHeader as="h3" eyebrow="Also" title="Streaming & social apps" />
              <p className="text-sm text-ink-soft">
                TikTok coins, Bigo diamonds, Netflix, Spotify and Discord Nitro — username-only
                delivery, no logins.
              </p>
              <ButtonLink href="/streaming-apps" variant="secondary" size="sm" className="self-start">
                Browse streaming
              </ButtonLink>
            </Tile>
          </div>
        </div>
      </div>
    </>
  );
}

export default function GamesPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  return (
    <div className="w-full px-4 sm:px-6 lg:px-8 xl:px-12 2xl:px-16 pb-4 pt-6 md:pt-10">
      <SfPageHero
        eyebrow="Catalog"
        badge={{ tone: "ok", label: "All titles official-source" }}
        title="Every game currency we deliver"
        intro="Direct top-up by player ID for battle royale, MOBA, RPG and sandbox games. Prices are per-denomination, receipts are escrow-protected, and median delivery sits under 60 seconds everywhere."
      />

      <div className="mt-6">
        <Suspense fallback={<SfGridSkeleton count={9} cardClass="h-52" />}>
          <CatalogBody searchParams={searchParams} />
        </Suspense>
      </div>
    </div>
  );
}
