/* PAGE-017 done — /blog/[slug] blog article & SEO content template */

import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { SfCrumb } from "@/components/storefront/SfCrumb";
import { SfGridSkeleton } from "@/components/storefront/SfGridSkeleton";
import { Tile } from "@/components/ui/tile";
import { Badge } from "@/components/ui/badge";
import { ArrowRight, Gamepad } from "@/components/icon";
import { getBlogPosts, getBlogPost } from "@/lib/storefront-cache";

export const metadata = { title: "Article" };

export async function generateStaticParams() {
  const posts = await getBlogPosts();
  return posts.map((p) => ({ slug: p.slug }));
}

const CAT_TONE = {
  Guides: "ok",
  "Patch notes": "accent",
  "Deals explained": "warn",
} as const;

const tintBg: Record<string, string> = {
  sand: "bg-sand",
  sage: "bg-sage",
  sky: "bg-sky",
  blush: "bg-blush",
  butter: "bg-butter",
};

/* Article body blocks — p / list / cta widgets per BlogBlock union. */

function Blocks({ blocks }: { blocks: NonNullable<Awaited<ReturnType<typeof getBlogPost>>>["sections"][number]["blocks"] }) {
  return (
    <div className="flex flex-col gap-4">
      {blocks.map((b, i) => {
        if (b.t === "p") {
          return (
            <p key={i} className="max-w-3xl text-base leading-relaxed text-ink-soft">
              {b.text}
            </p>
          );
        }
        if (b.t === "list") {
          return (
            <ul key={i} className="max-w-3xl flex flex-col gap-2 text-sm leading-relaxed text-ink-soft">
              {b.items.map((item) => (
                <li key={item.slice(0, 30)} className="flex gap-2.5">
                  <span className="mt-1.5 size-1.5 shrink-0 rounded-pill bg-accent" aria-hidden />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          );
        }
        // cta widget — the instant purchase tile the spec wants embedded
        return (
          <Tile key={i} tint="butter" className="max-w-2xl p-5">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-3">
                <span className="flex size-10 shrink-0 items-center justify-center rounded-tile-md bg-warn-soft text-warn">
                  <Gamepad className="size-5" aria-hidden />
                </span>
                <p className="text-sm font-semibold text-ink">Ready to top up while it&apos;s fresh?</p>
              </div>
              <Link
                href={b.href}
                className="inline-flex h-11 shrink-0 items-center gap-2 rounded-pill bg-accent px-5 text-sm font-semibold text-accent-foreground transition-all duration-150 hover:brightness-110 active:scale-[0.98]"
              >
                {b.label}
                <ArrowRight className="size-4" aria-hidden />
              </Link>
            </div>
          </Tile>
        );
      })}
    </div>
  );
}

async function ArticleBody({ slug }: { slug: string }) {
  const post = await getBlogPost(slug);
  if (!post) return null;

  return (
    <article className="space-y-8">
      <Tile tint="card" className="p-6 md:p-8">
        <p className="text-base leading-relaxed text-ink-soft">{post.lead}</p>
      </Tile>

      {post.sections.map((sec) => (
        <section key={sec.heading} aria-label={sec.heading}>
          <h2 className="mb-3 max-w-3xl font-display text-xl font-bold leading-snug text-ink md:text-2xl">
          {sec.heading}
          </h2>
          <Blocks blocks={sec.blocks} />
        </section>
      ))}

      <div className="flex flex-wrap items-center gap-3 rounded-tile bg-card-muted p-5">
        <Badge tone={CAT_TONE[post.category]} dot={false}>
          {post.category}
        </Badge>
        <p className="tnum text-2xs text-ink-faint">
          {post.date} · {post.minutes} min · {post.author}
        </p>
      </div>
    </article>
  );
}

export default async function BlogArticlePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const post = await getBlogPost(slug);
  if (!post) notFound();

  const more = (await getBlogPosts()).filter((p) => p.slug !== slug).slice(0, 2);

  return (
    <div className="w-full px-4 sm:px-6 lg:px-8 xl:px-12 2xl:px-16 pb-4 pt-6 md:pt-10">
      <SfCrumb
        items={[
          { label: "Home", href: "/" },
          { label: "Blog", href: "/blog" },
          { label: post.title },
        ]}
      />

      <div className="mt-4" role="region" aria-label="Article header">
        <div className="flex flex-wrap items-center gap-2">
          <Badge tone={CAT_TONE[post.category]} dot={false}>
            {post.category}
          </Badge>
          <p className="tnum text-2xs text-ink-faint">
            {post.date} · {post.minutes} min read · {post.author}
          </p>
        </div>
        <h1 className="mt-3 max-w-3xl font-display text-3xl font-bold leading-[1.15] tracking-tight text-ink md:text-4xl">
          {post.title}
        </h1>
        <div aria-hidden className={`mt-4 h-2 w-20 rounded-pill ${tintBg[post.tint]}`} />
      </div>

      <div className="mt-8">
        <Suspense fallback={<SfGridSkeleton count={2} cols="grid-cols-1" cardClass="h-64" />}>
          <ArticleBody slug={slug} />
        </Suspense>
      </div>

      {/*相关 — next articles */}
      <nav aria-label="More articles" className="mt-12">
        <h2 className="mb-3 font-display text-xl font-bold text-ink md:text-2xl">Keep reading</h2>
        <ul className="grid gap-3 sm:grid-cols-2">
          {more.map((p) => (
            <li key={p.slug}>
              <Link
                href={`/blog/${p.slug}`}
                className="group flex h-full cursor-pointer flex-col gap-2 rounded-tile bg-card p-5 shadow-tile transition-all duration-200 ease-expo hover:-translate-y-0.5 hover:shadow-lift"
              >
                <div className="flex items-center gap-2">
                  <Badge tone={CAT_TONE[p.category]} dot={false}>
                    {p.category}
                  </Badge>
                  <p className="tnum text-2xs text-ink-faint">{p.date}</p>
                </div>
                <p className="font-display text-base font-bold leading-snug text-ink">{p.title}</p>
                <p className="mt-auto inline-flex items-center gap-1.5 text-sm font-semibold text-accent">
                  Read article
                  <ArrowRight
                    className="size-4 transition-transform duration-150 ease-expo group-hover:translate-x-0.5"
                    aria-hidden
                  />
                </p>
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </div>
  );
}
