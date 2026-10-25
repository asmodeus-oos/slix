/* PAGE-004 done — /game/[slug] game detail & denomination selection hub */

import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { SfPageHero } from "@/components/storefront/SfPageHero";
import { SfCrumb } from "@/components/storefront/SfCrumb";
import { SfBuyFlow } from "@/components/storefront/SfBuyFlow";
import { SfIdVerify } from "@/components/storefront/SfIdVerify";
import { SfSteps } from "@/components/storefront/SfSteps";
import { SfGridSkeleton } from "@/components/storefront/SfGridSkeleton";
import { Tile } from "@/components/ui/tile";
import { Badge } from "@/components/ui/badge";
import { GAMES } from "@/lib/catalog";
import { getCatalogDetail, getGames, type ProductSummary } from "@/lib/storefront-cache";
import { Star, Clock, ShieldCheck, Chat } from "@/components/icon";

export const metadata = { title: "Game top-up" };

export function generateStaticParams() {
  return GAMES.map((g) => ({ slug: g.slug }));
}

/* Catalog read happens inside the Suspense-wrapped detail so the shell
   (h1/breadcrumbs) prerenders and the matrix streams in.               */
async function GameBody({ slug }: { slug: string }) {
  const detail: ProductSummary | undefined = await getCatalogDetail(slug);
  if (!detail) return null;
  const item = detail.item;

  return (
    <div className="mt-6 space-y-6">
      {/* Section 1 — user identity (PAGE-004 spec) */}
      <Tile tint="card" className="p-6 md:p-8">
        <div className="mb-1 flex flex-wrap items-center gap-2">
          <h2 className="font-display text-xl font-bold text-ink md:text-2xl">Who receives this?</h2>
          <Badge tone="ok">No logins, ever</Badge>
        </div>
        <p className="max-w-2xl text-sm leading-relaxed text-ink-soft">
          Enter the numeric ID your game shows on the profile screen. Slix resolves the nickname
          server-side and shows it for confirmation before any payment — lookups are capped at
          10 per minute per IP so nobody can enumerate players.
        </p>
        <div className="mt-4 grid gap-4 lg:grid-cols-[300px_1fr]">
          <SfIdVerify
            field={item.slug === "roblox" || item.slug === "tiktok" ? "username" : "playerId"}
            patternHint={item.idPattern ?? "Numeric ID"}
            serverLabel={item.name}
          />
          {/* "Where do I find my ID?" modal trigger → no-JS disclosure */}
          <details className="self-start rounded-tile-md bg-card-muted p-5">
            <summary className="cursor-pointer list-none text-sm font-semibold text-accent [&::-webkit-details-marker]:hidden">
              Where do I find my ID?
            </summary>
            <div className="mt-3">
              <SfSteps
                items={[
                  { title: `Open ${item.name}`, body: "Log in on your device — purchases happen with the app you normally play." },
                  { title: "Go to your profile screen", body: `Your player identifier (${item.idPattern ?? "numeric ID"}) is printed under the avatar and next to the server label.` },
                  { title: "Copy the numbers exactly", body: "Every digit matters: paste — or type — the full string without spaces, then hit Verify ID." },
                ]}
              />
            </div>
          </details>
        </div>
      </Tile>

      {/* Sections 2–4 — denominations, payment, sticky summary */}
      <Tile tint="butter" id="buy" className="p-6 md:p-8 scroll-mt-24">
        <SfBuyFlow item={item} />
      </Tile>

      {/* Assurance strip */}
      <ul className="grid gap-3 sm:grid-cols-3">
        <Tile tint="sage" className="flex items-start gap-3 p-5">
          <ShieldCheck className="mt-0.5 size-5 shrink-0 text-ok" aria-hidden />
          <div>
            <p className="font-semibold text-ink">Official-source credit</p>
            <p className="text-sm text-ink-soft">Filled through licensed distributor channels only.</p>
          </div>
        </Tile>
        <Tile tint="sky" className="flex items-start gap-3 p-5">
          <Clock className="mt-0.5 size-5 shrink-0 text-accent" aria-hidden />
          <div>
            <p className="font-semibold text-ink">~{item.deliverySeconds}s median delivery</p>
            <p className="text-sm text-ink-soft">Live stepper on your order page until credits land.</p>
          </div>
        </Tile>
        <Tile tint="blush" className="flex items-start gap-3 p-5">
          <Chat className="mt-0.5 size-5 shrink-0 text-warn" aria-hidden />
          <div>
            <p className="font-semibold text-ink">Humans 24/7</p>
            <p className="text-sm text-ink-soft">Chat support answers within a minute, every timezone.</p>
          </div>
        </Tile>
      </ul>

      {/* Other denominations of the same title (receipt/share friendly table) */}
      <div tabIndex={0} role="region" aria-label={`${item.name} full price list`} className="overflow-x-auto rounded-tile bg-card-muted p-5 md:p-6">
        <table className="w-full min-w-md border-collapse text-sm">
          <caption className="mb-3 text-start font-display text-lg font-bold text-ink">
            Full {item.currency} price list
          </caption>
          <thead>
            <tr className="text-start text-2xs uppercase tracking-wider text-ink-faint">
              <th scope="col" className="pb-2 text-start font-semibold">Pack</th>
              <th scope="col" className="pb-2 text-start font-semibold">Bonus</th>
              <th scope="col" className="pb-2 text-start font-semibold">Stock</th>
              <th scope="col" className="pb-2 text-end font-semibold">Price</th>
            </tr>
          </thead>
          <tbody className="tnum divide-y divide-line">
            {item.denominations.map((d) => (
              <tr key={d.sku} className="text-ink">
                <td className="py-2.5 font-medium">{d.label}</td>
                <td className="py-2.5 text-ink-soft">{d.bonus ?? "—"}</td>
                <td className="py-2.5 text-ink-soft">
                  {d.stock === "in-stock" ? "In stock" : d.stock === "low" ? "Low" : "Restocking"}
                </td>
                <td className="py-2.5 text-end font-semibold">${(d.priceCents / 100).toFixed(2)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default async function GamePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const known = GAMES.find((g) => g.slug === slug);
  if (!known) notFound();

  const siblings = (await getGames()).filter((p) => p.item.slug !== slug).slice(0, 4);

  return (
    <div className="w-full px-4 sm:px-6 lg:px-8 xl:px-12 2xl:px-16 pb-4 pt-6 md:pt-10">
      <SfCrumb
        items={[
          { label: "Home", href: "/" },
          { label: "Games", href: "/games" },
          { label: known.category === "gift-card" ? "Gift cards" : known.category.replace("battle-royale", "battle royale").replace("-", " "), href: `/category/${known.category}` },
          { label: known.name },
        ]}
      />

      <div className="mt-3">
        <SfPageHero
          eyebrow={`${known.publisher} · ${known.currency}`}
          badge={{ tone: known.badge === "Flash deal" ? "danger" : "ok", label: known.badge ?? "Instant delivery" }}
          title={<>Top up {known.name} {known.currency === "USD gift card" ? "" : known.currency}</>}
          intro={
            <>
              <p className="tnum flex flex-wrap items-center gap-4 text-sm text-ink-soft">
                <span className="flex items-center gap-1.5"><Star className="size-4 text-warn" aria-hidden />{known.rating} from verified buyers</span>
                <span className="flex items-center gap-1.5"><Clock className="size-4 text-ok" aria-hidden />~{known.deliverySeconds}s median delivery</span>
                <span>{known.monthlyPlayers} players</span>
              </p>
              <div className="mt-4 flex flex-wrap gap-2">
                <a href="#buy" className="h-11 cursor-pointer rounded-pill bg-ink px-5 text-sm font-medium leading-[2.75rem] text-canvas transition-all duration-150 hover:bg-ink/85 active:scale-[0.98]">
                  Jump to the packs
                </a>
                <Link href="/how-it-works" className="inline-flex h-11 items-center rounded-pill border border-ink/15 px-5 text-sm font-medium leading-none text-ink transition-colors hover:bg-canvas/30">
                  How delivery works
                </Link>
              </div>
            </>
          }
        />
      </div>

      <Suspense fallback={<div className="mt-6 grid gap-6"><SfGridSkeleton count={6} cols="grid-cols-2 sm:grid-cols-3" cardClass="h-36" /></div>}>
        <GameBody slug={slug} />
      </Suspense>

      {/* Related title cards streamed with cached reader */}
      <Suspense fallback={<SfGridSkeleton count={4} cols="grid-cols-2 sm:grid-cols-4" cardClass="h-48" />}>
        <div className="mt-10">
          <section aria-labelledby="related">
            <h2 id="related" className="mb-4 font-display text-xl font-bold text-ink md:text-2xl">
              Players also top up
            </h2>
            <ul className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {siblings.map((p) => (
                <li key={p.item.slug}>
                  <Link
                    href={`/game/${p.item.slug}`}
                    className="group flex h-full cursor-pointer flex-col justify-between gap-3 rounded-tile bg-card p-4 shadow-tile transition-all duration-200 ease-expo hover:-translate-y-0.5 hover:shadow-lift"
                  >
                    <p className="text-sm font-semibold leading-snug text-ink">{p.item.name}</p>
                    <p className="tnum text-2xs text-ink-faint">~{p.item.deliverySeconds}s · from ${(p.fromCents / 100).toFixed(2)}</p>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        </div>
      </Suspense>
    </div>
  );
}
