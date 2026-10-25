/* PAGE-010 done — /search global search & faceted results */

import { Suspense } from "react";
import Link from "next/link";
import { SfPageHero } from "@/components/storefront/SfPageHero";
import { SfGridSkeleton } from "@/components/storefront/SfGridSkeleton";
import { EmptyState } from "@/components/ui/empty-state";
import { Badge } from "@/components/ui/badge";
import { PriceTag } from "@/components/ui/price";
import { searchCatalog, type SearchHit } from "@/lib/storefront-cache";
import { Search, Star, Clock } from "@/components/icon";

export const metadata = { title: "Search" };

type SP = Record<string, string | string[] | undefined>;

const s = (v: string | string[] | undefined): string => (typeof v === "string" ? v : "");

const KIND_LABEL: Record<string, string> = {
  game: "Game top-up",
  card: "Gift card",
  streaming: "Streaming / app",
};

function kindOf(slug: string): keyof typeof KIND_LABEL {
  if (slug === "netflix" || slug === "spotify" || slug === "discord" || slug === "hulu") return "streaming";
  return "game";
}

function ResultRow({ hit }: { hit: SearchHit }) {
  const kind = kindOf(hit.item.slug);
  const href =
    kind === "streaming"
      ? "/streaming-apps"
      : kind === "game"
        ? `/game/${hit.item.slug}`
        : `/gift-cards/${hit.item.slug}`;
  return (
    <li className="rounded-tile bg-card shadow-tile">
      <Link
        href={href}
        className="flex cursor-pointer flex-col gap-3 rounded-tile p-4 transition-shadow hover:shadow-lift sm:flex-row sm:items-center sm:justify-between sm:p-5"
      >
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <p className="font-display text-base font-bold text-ink">{hit.item.name}</p>
            <Badge tone="neutral" dot={false}>
              {KIND_LABEL[kind]}
            </Badge>
          </div>
          <p className="mt-0.5 truncate text-2xs text-ink-faint">
            {hit.item.publisher} · {hit.item.currency} · {hit.denoCount} packs ·{" "}
            {hit.item.idPattern ?? "username delivery"}
          </p>
        </div>
        <div className="flex shrink-0 items-center gap-4">
          <p className="tnum flex items-center gap-1.5 text-2xs text-ink-faint">
            <span className="flex items-center gap-1">
              <Star className="size-3 text-butter" aria-hidden />
              {hit.item.rating}
            </span>
            <span className="flex items-center gap-1">
              <Clock className="size-3 text-ok" aria-hidden />~{hit.item.deliverySeconds}s
            </span>
          </p>
          <div className="text-end">
            <p className="text-2xs font-medium text-ink-faint">From</p>
            <PriceTag cents={hit.fromCents} size="sm" />
          </div>
        </div>
      </Link>
    </li>
  );
}

/* searchParams are awaited inside the Suspense boundary so the shell
   (h1 + search box) prerenders immediately (Cache Components rule).    */

async function ResultsBody({ searchParams }: { searchParams: Promise<SP> }) {
  const sp = await searchParams;
  const q = s(sp.q).trim();
  const type = s(sp.type);

  if (!q) {
    return (
      <EmptyState
        icon={<Search className="size-8" aria-hidden />}
        title="Type something to search"
        body="Search games by name, publisher or currency — “PUBG”, “genshin”, “UC”, “Tencent” — or gift cards by brand."
      />
    );
  }

  let hits: SearchHit[] = await searchCatalog(q);
  if (type === "games") hits = hits.filter((h) => kindOf(h.item.slug) === "game");
  else if (type === "cards") hits = hits.filter((h) => kindOf(h.item.slug) !== "game");

  return (
    <>
      <p className="tnum mb-3 text-xs text-ink-faint" aria-live="polite">
        {hits.length} result{hits.length === 1 ? "" : "s"} for “{q}”
      </p>

      {/* Facets preserve the current q */}
      <nav aria-label="Result filters" className="mb-4 flex flex-wrap gap-1.5">
        {[
          { value: "", label: "All results" },
          { value: "games", label: "Games only" },
          { value: "cards", label: "Cards & apps only" },
        ].map((f) => {
          const params = new URLSearchParams({ q });
          if (f.value) params.set("type", f.value);
          return (
            <a
              key={f.value}
              href={`/search?${params.toString()}`}
              aria-current={type === f.value ? "true" : undefined}
              className={`inline-flex h-9 cursor-pointer items-center rounded-pill border px-4 text-xs font-semibold transition-colors ${
                type === f.value
                  ? "border-ink bg-ink text-canvas"
                  : "border-line bg-card text-ink-soft hover:bg-card-muted hover:text-ink"
              }`}
            >
              {f.label}
            </a>
          );
        })}
      </nav>

      {hits.length === 0 ? (
        <EmptyState
          icon={<Search className="size-8" aria-hidden />}
          title={`No matches for “${q}”`}
          body="Check the spelling, or browse the full catalog — every supported title stays discoverable."
        />
      ) : (
        <ul className="flex flex-col gap-3">
          {hits.map((h) => (
            <ResultRow key={h.item.slug} hit={h} />
          ))}
        </ul>
      )}
    </>
  );
}

export default function SearchPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  return (
    <div className="w-full px-4 sm:px-6 lg:px-8 xl:px-12 2xl:px-16 pb-4 pt-6 md:pt-10">
      <SfPageHero
        eyebrow="Search"
        badge={{ tone: "neutral", label: "Across all shelves" }}
        title="Search the catalog"
        intro="One box across games, gift cards and streaming apps — matched on titles, publishers and currency names."
      >
        <form method="GET" action="/search" className="mt-6 flex max-w-xl gap-2" role="search">
          <label htmlFor="q" className="sr-only">
            Search games, gift cards and currencies
          </label>
          <input
            id="q"
            name="q"
            type="search"
            placeholder="Try “genshin”, “UC”, “Steam”…"
            className="h-11 w-full rounded-pill border border-line bg-card px-4 text-sm text-ink placeholder:text-ink-faint focus-visible:border-accent focus-visible:outline-hidden"
          />
          <button
            type="submit"
            className="inline-flex h-11 shrink-0 cursor-pointer items-center gap-2 rounded-pill bg-ink px-5 text-sm font-medium text-canvas transition-all duration-150 hover:bg-ink/85 active:scale-[0.98]"
          >
            <Search className="size-4" aria-hidden />
            Search
          </button>
        </form>
      </SfPageHero>

      <div className="mt-3">
        <Suspense fallback={<SfGridSkeleton count={5} cols="grid-cols-1" cardClass="h-24" />}>
          <ResultsBody searchParams={searchParams} />
        </Suspense>
      </div>
    </div>
  );
}
