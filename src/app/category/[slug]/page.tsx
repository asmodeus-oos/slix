/* PAGE-003 done — /category/[slug] category detail hub */

import { Suspense } from "react";
import { notFound } from "next/navigation";
import { SfPageHero } from "@/components/storefront/SfPageHero";
import { SfCrumb } from "@/components/storefront/SfCrumb";
import { SfProductCard } from "@/components/storefront/SfProductCard";
import { SfGridSkeleton } from "@/components/storefront/SfGridSkeleton";
import { SectionHeader } from "@/components/ui/section";
import { Tile } from "@/components/ui/tile";
import { EmptyState } from "@/components/ui/empty-state";
import { ArrowRight, Gamepad } from "@/components/icon";
import Link from "next/link";
import { CATEGORIES, GIFT_CARDS, type Category } from "@/lib/catalog";
import { getGamesByCategory, type ProductSummary } from "@/lib/storefront-cache";

export const metadata = { title: "Category" };

/* Catalog seed is static → full ISR route set (await params outside
   Suspense is fine when generateStaticParams covers every path).        */
export function generateStaticParams() {
  return CATEGORIES.map((c) => ({ slug: c.slug }));
}

const CATEGORY_COPY: Record<Category, { h1: string; intro: string; tips: string[] }> = {
  "battle-royale": {
    h1: "Battle royale top-ups",
    intro:
      "PUBG Mobile, Free Fire and COD Mobile — the fastest-moving currency shelves on Slix. Player-ID direct credit, no logins, median delivery under 30 seconds.",
    tips: [
      "Have your numeric player ID open before paying.",
      "Value denominations carry the published bonus tiers.",
      "Weekend events spike traffic — order 10 minutes early.",
    ],
  },
  moba: {
    h1: "MOBA diamonds & credits",
    intro:
      "Mobile Legends: Bang Bang diamonds plus MOBA-style season packs. User ID + Zone ID is verified before any money moves.",
    tips: [
      "Zone ID is the bracketed number next to your User ID.",
      "Best-value tiers cover a full pass plus change.",
      "Nicknames are resolved server-side for confirmation.",
    ],
  },
  rpg: {
    h1: "RPG & shooter top-ups",
    intro:
      "Genshin Impact genesis crystals and Valorant VP — UID + server verified, bonus tiers decoded on every tile.",
    tips: [
      "Genshin buyers: match your UID server region first.",
      "Valorant needs Riot ID #tagline — brackets included.",
      "First-time doubles stack only on fresh UIDs.",
    ],
  },
  sandbox: {
    h1: "Sandbox currencies",
    intro:
      "Robux for Roblox delivered by exact username — the fastest lane in the catalog at ~15 second median.",
    tips: [
      "Usernames are case-exact; we show the resolved tag before paying.",
      "Value tiers carry lowest per-Robux rates.",
      "Group funds require the username, never your password.",
    ],
  },
  social: {
    h1: "Social & streaming coins",
    intro:
      "TikTok coins and Bigo Live diamonds, username-only delivery to keep mid-stream top-ups under 15 seconds.",
    tips: [
      "Username-only delivery: no password is ever asked.",
      "Biggest tier = lowest per-coin rate.",
      "Coins and diamonds land separately in your order history.",
    ],
  },
  "gift-card": {
    h1: "Gift cards & vouchers",
    intro:
      "USA-store wallet codes for Steam, Apple, Google Play, Xbox and PlayStation plus eGifts for Netflix, Spotify, Hulu and Discord Nitro.",
    tips: [
      "Check your store country before paying — codes are region-bound at redemption.",
      "Gift links let you hold the purchase; codes arrive ready to redeem.",
      "Vault stocks are live per tier on every card page.",
    ],
  },
};

const HREF_BY_CATEGORY: Record<Category, { href: string; kind: "game" | "card" | "streaming" }> = {
  "battle-royale": { href: "/game/{slug}", kind: "game" },
  moba: { href: "/game/{slug}", kind: "game" },
  rpg: { href: "/game/{slug}", kind: "game" },
  sandbox: { href: "/game/{slug}", kind: "game" },
  social: { href: "/game/{slug}", kind: "game" },
  "gift-card": { href: "/gift-cards/{slug}", kind: "card" },
};

/** gift-card shelf mixes wallet codes + streaming apps: streaming has no
    detail route this phase → falls back to its hub. */
function hrefFor(slug: Category, itemSlug: string): string {
  if (slug === "gift-card") {
    if (GIFT_CARDS.some((g) => g.slug === itemSlug)) return `/gift-cards/${itemSlug}`;
    return "/streaming-apps";
  }
  return `/game/${itemSlug}`;
}

async function CategoryBody({ slug }: { slug: string }) {
  const cat = CATEGORIES.find((c) => c.slug === slug);
  if (!cat) return null;
  const byCat = await getGamesByCategory();
  const items: ProductSummary[] = byCat[cat.slug] ?? [];
  const copy = CATEGORY_COPY[cat.slug];
  const meta = HREF_BY_CATEGORY[cat.slug];
  const top = [...items].sort((a, b) => b.item.rating - a.item.rating).slice(0, 4);

  return (
    <div className="mt-6 space-y-10">
      {items.length === 0 ? (
        <EmptyState
          icon={<Gamepad className="size-8" aria-hidden />}
          title="This shelf is being restocked"
          body="Slix catalogues more games every week. Check the full catalog while this category is filled in."
        />
      ) : (
        <>
          {/* Curated top-most-popular row */}
          <section aria-labelledby="top-ten">
            <SectionHeader eyebrow="Most popular" title="Top titles on this shelf" />
            <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-6">
              {top.map((p) => (
                <li key={p.item.slug}>
                  <SfProductCard
                    summary={p}
                    href={hrefFor(cat.slug, p.item.slug)}
                    kind={meta.kind}
                    note={`${p.item.monthlyPlayers} · ${p.item.currency}`}
                  />
                </li>
              ))}
            </ul>
          </section>

          {/* Full taxonomy grid */}
          <section aria-labelledby="all-items">
            <SectionHeader eyebrow={`${items.length} items`} title={`All ${cat.label.toLowerCase()} listings`} />
            <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-6">
              {items.map((p) => (
                <li key={p.item.slug}>
                  <SfProductCard
                    summary={p}
                    href={hrefFor(cat.slug, p.item.slug)}
                    kind={meta.kind}
                    note={`From ${p.item.currency}`}
                  />
                </li>
              ))}
            </ul>
          </section>

          {/* Category guide bento */}
          <Tile tint={cat.tint === "sand" ? "sand" : cat.tint === "sage" ? "sage" : cat.tint === "sky" ? "sky" : cat.tint === "butter" ? "butter" : "blush"} className="p-6 md:p-8">
            <SectionHeader eyebrow="Category guide" title="Buying well on this shelf" />
            <ul className="grid gap-3 text-sm text-ink-soft md:grid-cols-3">
              {copy.tips.map((t) => (
                <li key={t.slice(0, 24)} className="rounded-tile-md bg-card p-4 leading-relaxed text-ink">
                  {t}
                </li>
              ))}
            </ul>
            <div className="mt-5 flex items-center gap-3">
              <Link
                href="/how-it-works"
                className="inline-flex h-11 cursor-pointer items-center gap-2 rounded-pill bg-card px-5 text-sm font-semibold text-ink shadow-tile transition-shadow hover:shadow-lift"
              >
                See the full buying guide <ArrowRight className="size-4" aria-hidden />
              </Link>
              <Link href="/reviews" className="text-sm font-medium text-ink-soft hover:text-ink">
                What buyers say →
              </Link>
            </div>
          </Tile>

          {/* SEO cross-links */}
          <nav aria-label="Other categories" className="border-t border-line pt-6">
            <p className="mb-3 text-2xs font-semibold tracking-widest text-ink-faint uppercase">
              Other categories
            </p>
            <ul className="flex flex-wrap gap-2">
              {CATEGORIES.filter((c) => c.slug !== slug).map((c) => (
                <li key={c.slug}>
                  <Link
                    href={`/category/${c.slug}`}
                    className={`cursor-pointer rounded-pill px-4 py-2.5 text-xs font-medium text-ink transition-shadow hover:shadow-tile ${
                      c.tint === "sand" ? "bg-sand" : c.tint === "sage" ? "bg-sage" : c.tint === "sky" ? "bg-sky" : c.tint === "butter" ? "bg-butter" : "bg-blush"
                    }`}
                  >
                    {c.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </>
      )}
    </div>
  );
}

export default async function CategoryPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const cat = CATEGORIES.find((c) => c.slug === slug);
  const copy = cat ? CATEGORY_COPY[cat.slug] : undefined;
  if (!cat || !copy) notFound();

  return (
    <div className="w-full px-4 sm:px-6 lg:px-8 xl:px-12 2xl:px-16 pb-4 pt-6 md:pt-10">
      <SfCrumb items={[{ label: "Home", href: "/" }, { label: "Categories", href: "/games" }, { label: cat.label }]} />
      <div className="mt-3">
        <SfPageHero
          eyebrow="Category"
          badge={{ tone: "accent", label: `${CATEGORIES.length} shelves curated` }}
          title={copy.h1}
          intro={copy.intro}
        />
      </div>
      <Suspense fallback={<SfGridSkeleton count={4} cols="grid-cols-2 sm:grid-cols-4" cardClass="h-48" />}>
        <CategoryBody slug={slug} />
      </Suspense>
    </div>
  );
}
