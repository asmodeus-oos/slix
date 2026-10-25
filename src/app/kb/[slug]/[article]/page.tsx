/* PAGE-080 done — /kb/[slug]/[article] (article detail with TOC + poll) */

import Link from "next/link";
import { notFound } from "next/navigation";
import { Clock, Check, Star, ArrowRight, Book } from "@/components/icon";
import { Tile } from "@/components/ui/tile";
import { Badge } from "@/components/ui/badge";
import { PriceTag } from "@/components/ui/price";
import { SpHelpfulPoll } from "@/components/support/helpful-poll";
import type { KbSection } from "@/components/support/kb-data";
import { KB_COLLECTIONS, getArticle } from "@/components/support/kb-data";
import { featuredGames } from "@/lib/catalog";

export const metadata = {
  title: "Guide",
  description: "Step-by-step Slix knowledge base guide.",
};

export async function generateStaticParams() {
  return KB_COLLECTIONS.flatMap((c) => c.articles.map((a) => ({ slug: c.slug, article: a.slug })));
}

export default async function KbArticlePage(props: PageProps<"/kb/[slug]/[article]">) {
  const { slug, article: articleSlug } = await props.params;
  const hit = getArticle(slug, articleSlug);
  if (!hit) notFound();
  const { collection, article } = hit;
  const related = collection.articles.filter((a) => a.slug !== article.slug).slice(0, 2);
  const games = featuredGames().slice(0, 2);

  return (
    <div className="w-full px-4 sm:px-6 lg:px-8 xl:px-12 2xl:px-16 pb-4 pt-6 md:pt-10">
      <div className="grid gap-3 md:grid-cols-12 md:gap-4">
        {/* Article body */}
        <Tile tint="card" as="article" className="bento-in p-7 md:col-span-8 md:p-9" style={{ "--i": 0 } as React.CSSProperties}>
          <nav aria-label="Breadcrumb" className="mb-5 flex flex-wrap items-center gap-1.5 text-2xs text-ink-faint">
            <Link href="/support" className="cursor-pointer font-semibold text-accent hover:underline">
              Help center
            </Link>
            <span aria-hidden>/</span>
            <Link href={`/kb/${collection.slug}`} className="cursor-pointer font-semibold text-accent hover:underline">
              {collection.title}
            </Link>
            <span aria-hidden>/</span>
            <span>{article.title}</span>
          </nav>
          <Badge tone="accent" className="mb-4">
            <Book className="size-3.5" aria-hidden />
            {collection.title}
          </Badge>
          <h1 className="font-display text-3xl font-bold tracking-tight text-ink md:text-4xl">
            {article.title}
          </h1>
          <p className="mt-3 max-w-xl text-sm text-ink-soft">{article.summary}</p>
          <p className="tnum mt-3 flex items-center gap-4 text-2xs text-ink-faint">
            <span className="flex items-center gap-1.5">
              <Clock className="size-3.5" aria-hidden />
              {article.minutes} min read
            </span>
            <span>{article.updated}</span>
          </p>

          <div className="mt-8 flex flex-col gap-9">
            {article.sections.map((s, i) => (
              <ArticleSection key={s.id} section={s} index={i} />
            ))}
          </div>

          <div className="mt-10">
            <SpHelpfulPoll articleSlug={article.slug} />
          </div>
        </Tile>

        {/* Rail: TOC + related + product widget */}
        <div className="flex flex-col gap-3 md:col-span-4">
          <Tile tint="card-muted" className="bento-in p-6 md:sticky md:top-24" style={{ "--i": 1 } as React.CSSProperties}>
            <p className="mb-3 font-display text-base font-bold text-ink">On this page</p>
            <ol aria-label="Table of contents" className="flex flex-col">
              {article.sections.map((s, i) => (
                <li key={s.id}>
                  <a
                    href={`#${s.id}`}
                    className="flex min-h-11 cursor-pointer items-center gap-2 rounded-tile-md px-2 py-2 text-sm font-medium text-ink-soft transition-colors hover:bg-card hover:text-ink"
                  >
                    <span aria-hidden className="tnum font-mono text-2xs text-ink-faint">{i + 1}.</span>
                    {s.heading}
                  </a>
                </li>
              ))}
            </ol>
          </Tile>

          {related.length > 0 && (
            <Tile tint="card" className="bento-in p-6" style={{ "--i": 2 } as React.CSSProperties}>
              <p className="mb-3 font-display text-base font-bold text-ink">Related guides</p>
              <ul className="flex flex-col gap-2">
                {related.map((a) => (
                  <li key={a.slug}>
                    <Link
                      href={`/kb/${collection.slug}/${a.slug}`}
                      className="group flex items-start justify-between gap-3 rounded-tile-md bg-card-muted p-3.5 transition-shadow hover:shadow-tile"
                    >
                      <span>
                        <span className="block text-sm font-semibold text-ink">{a.title}</span>
                        <span className="tnum text-2xs text-ink-faint">{a.minutes} min</span>
                      </span>
                      <ArrowRight className="mt-0.5 size-4 shrink-0 text-accent transition-transform duration-150 ease-expo group-hover:translate-x-0.5" aria-hidden />
                    </Link>
                  </li>
                ))}
              </ul>
            </Tile>
          )}

          {/* Related top-up product widget (plan PAGE-080 requirement) */}
          <Tile tint="sage" className="bento-in p-6" style={{ "--i": 3 } as React.CSSProperties}>
            <p className="mb-1 font-display text-base font-bold text-ink">Top up while you&apos;re here</p>
            <p className="mb-4 text-xs text-ink-soft">Official sources only · under-60s delivery</p>
            <ul className="flex flex-col gap-2">
              {games.map((g) => (
                <li key={g.slug}>
                  <Link
                    href={`/topup/${g.slug}`}
                    className="flex items-center justify-between gap-3 rounded-tile-md bg-card p-3.5 transition-shadow hover:shadow-tile"
                  >
                    <span>
                      <span className="block text-sm font-semibold text-ink">{g.name}</span>
                      <span className="tnum flex items-center gap-1 text-2xs text-ink-faint">
                        <Star className="size-3 text-warn" aria-hidden />
                        {g.rating} · {g.deliverySeconds}s
                      </span>
                    </span>
                    <PriceTag cents={Math.min(...g.denominations.map((dn) => dn.priceCents))} size="sm" />
                  </Link>
                </li>
              ))}
            </ul>
          </Tile>
        </div>
      </div>
    </div>
  );
}

/* Local section renderer for article bodies (server). */
function ArticleSection({ section, index }: { section: KbSection; index: number }) {
  const { id, heading, intro, steps, note } = section;
  return (
    <section id={id} aria-labelledby={`${id}-h`} className="scroll-mt-28">
      <p className="tnum mb-1 font-mono text-2xs font-semibold text-ink-faint">
        Part {index + 1}
      </p>
      <h2 id={`${id}-h`} className="font-display text-xl font-bold text-ink md:text-2xl">
        {heading}
      </h2>
      {intro && <p className="mt-2 max-w-2xl text-sm leading-relaxed text-ink-soft">{intro}</p>}
      {steps && (
        <ol className="mt-4 flex flex-col gap-3">
          {steps.map((step, si) => (
            <li key={si} className="flex gap-3">
              <span aria-hidden className="tnum flex size-7 shrink-0 items-center justify-center rounded-pill bg-accent-soft font-mono text-2xs font-bold text-accent">
                {si + 1}
              </span>
              <p className="pt-0.5 text-sm leading-relaxed text-ink">{step}</p>
            </li>
          ))}
        </ol>
      )}
      {note && (
        <aside className="mt-4 flex items-start gap-3 rounded-tile-md bg-warn-soft p-4 text-sm text-ink-soft">
          <Check className="mt-0.5 size-4 shrink-0 text-warn" aria-hidden />
          <p>{note}</p>
        </aside>
      )}
    </section>
  );
}
