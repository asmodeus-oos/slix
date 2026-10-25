/* PAGE-079 done — /kb/[slug] (KB collection index) */

import Link from "next/link";
import { notFound } from "next/navigation";
import { Book, Clock, ArrowRight } from "@/components/icon";
import { Tile } from "@/components/ui/tile";
import { Badge } from "@/components/ui/badge";
import { KB_COLLECTIONS, getCollection } from "@/components/support/kb-data";

export const metadata = {
  title: "Knowledge base",
  description: "Curated Slix guides — top-ups, payments, codes, account security and fraud safety.",
};

export async function generateStaticParams() {
  return KB_COLLECTIONS.map((c) => ({ slug: c.slug }));
}

export default async function KbCollectionPage(props: PageProps<"/kb/[slug]">) {
  const { slug } = await props.params;
  const collection = getCollection(slug);
  if (!collection) notFound();

  return (
    <div className="w-full px-4 sm:px-6 lg:px-8 xl:px-12 2xl:px-16 pb-4 pt-6 md:pt-10">
      {/* Collection header + article list */}
      <Tile tint={collection.tint} className="bento-in p-7 md:p-10" style={{ "--i": 0 } as React.CSSProperties}>
        <nav aria-label="Breadcrumb" className="mb-5 flex flex-wrap items-center gap-1.5 text-2xs text-ink-faint">
          <Link href="/support" className="cursor-pointer font-semibold text-accent hover:underline">
            Help center
          </Link>
          <span aria-hidden>/</span>
          <span>Knowledge base</span>
          <span aria-hidden>/</span>
          <span>{collection.title}</span>
        </nav>
        <h1 className="font-display text-3xl font-bold tracking-tight text-ink md:text-5xl">
          {collection.title}
        </h1>
        <p className="mt-3 max-w-xl text-sm text-ink-soft">{collection.blurb}</p>

        <ul className="mt-7 grid gap-2 sm:grid-cols-2">
          {collection.articles.map((a) => (
            <li key={a.slug}>
              <Link
                href={`/kb/${collection.slug}/${a.slug}`}
                className="group flex h-full min-h-11 cursor-pointer flex-col justify-between gap-3 rounded-tile-md bg-card p-5 transition-all duration-200 ease-expo hover:-translate-y-0.5 hover:shadow-tile"
              >
                <span>
                  <span className="block text-sm font-semibold text-ink sm:text-base">{a.title}</span>
                  <span className="mt-1 block text-xs text-ink-soft">{a.summary}</span>
                </span>
                <span className="flex items-center justify-between">
                  <span className="tnum flex items-center gap-1.5 text-2xs text-ink-faint">
                    <Clock className="size-3" aria-hidden />
                    {a.minutes} min read · {a.updated}
                  </span>
                  <ArrowRight
                    className="size-4 text-accent transition-transform duration-150 ease-expo group-hover:translate-x-0.5"
                    aria-hidden
                  />
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </Tile>

      {/* Other collections */}
      <section aria-label="Other guide collections" className="mt-10 border-t border-line pt-6">
        <p className="mb-3 flex items-center gap-2 text-sm font-semibold text-ink-soft">
          <Book className="size-4" aria-hidden />
          Other collections
        </p>
        <ul className="flex flex-wrap gap-2">
          {KB_COLLECTIONS.filter((c) => c.slug !== collection.slug).map((c) => (
            <li key={c.slug}>
              <Link
                href={`/kb/${c.slug}`}
                className="flex min-h-11 cursor-pointer items-center gap-2 rounded-pill bg-card px-4 py-2 text-xs font-semibold text-ink-soft transition-all duration-150 ease-expo hover:shadow-tile hover:text-ink"
              >
                {c.title}
                <Badge tone="neutral" dot={false}>{c.articles.length}</Badge>
              </Link>
            </li>
          ))}
          <li>
            <Link
              href="/support"
              className="flex min-h-11 cursor-pointer items-center rounded-pill bg-accent-soft px-4 py-2 text-xs font-semibold text-accent hover:bg-card"
            >
              Back to help center
            </Link>
          </li>
        </ul>
      </section>
    </div>
  );
}
