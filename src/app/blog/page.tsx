/* PAGE-016 done — /blog blog & gaming news hub */

import { Suspense } from "react";
import Link from "next/link";
import { SfPageHero } from "@/components/storefront/SfPageHero";
import { SfGridSkeleton } from "@/components/storefront/SfGridSkeleton";
import { Tile } from "@/components/ui/tile";
import { EmptyState } from "@/components/ui/empty-state";
import { Badge } from "@/components/ui/badge";
import { getBlogPosts } from "@/lib/storefront-cache";
import { ArrowRight } from "@/components/icon";

export const metadata = { title: "Blog" };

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

function PostCard({ post, featured = false }: { post: Awaited<ReturnType<typeof getBlogPosts>>[number]; featured?: boolean }) {
  return (
    <li>
      <Tile
        tint="card"
        className={`group flex h-full flex-col gap-3 p-6 transition-all duration-200 ease-expo hover:-translate-y-0.5 hover:shadow-lift ${
          featured ? "md:col-span-2" : ""
        }`}
      >
        <div className="flex flex-wrap items-center gap-2">
          <Badge tone={CAT_TONE[post.category]} dot={false}>
            {post.category}
          </Badge>
          <p className="tnum text-2xs text-ink-faint">
            {post.date} · {post.minutes} min read
          </p>
        </div>
        <h2 className="max-w-xl font-display text-lg font-bold leading-snug text-ink md:text-xl">
          {post.title}
        </h2>
        <p className="text-sm leading-relaxed text-ink-soft">{post.excerpt}</p>
        <div
          aria-hidden
          className={`mt-1 h-1.5 w-14 rounded-pill ${tintBg[post.tint]}`}
        />
        <Link
          href={`/blog/${post.slug}`}
          className="mt-auto inline-flex h-11 items-center gap-1.5 self-start text-sm font-semibold text-accent"
        >
          Read article
          <ArrowRight
            className="size-4 transition-transform duration-150 ease-expo group-hover:translate-x-0.5"
            aria-hidden
          />
        </Link>
      </Tile>
    </li>
  );
}

async function PostsBody() {
  const posts = await getBlogPosts();

  if (posts.length === 0) {
    return (
      <EmptyState
        title="No articles yet"
        body="Guides and patch notes land weekly — check back or browse the catalog meanwhile."
      />
    );
  }

  const [first, ...rest] = posts;

  return (
    <>
      <p className="tnum mb-3 text-xs text-ink-faint" aria-live="polite">
        {posts.length} articles · guides, patch notes &amp; deal breakdowns
      </p>
      <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {/* Featured: newest guide gets a double-wide tile */}
        <PostCard post={first} featured />
        {rest.map((p) => (
          <PostCard key={p.slug} post={p} />
        ))}
      </ul>
    </>
  );
}

export default function BlogPage() {
  return (
    <div className="w-full px-4 sm:px-6 lg:px-8 xl:px-12 2xl:px-16 pb-4 pt-6 md:pt-10">
      <SfPageHero
        eyebrow="News & guides"
        badge={{ tone: "neutral", label: "Written by the delivery team" }}
        tint="sage"
        title="Blog &amp; gaming news"
        intro="Top-up guides, patch note money math and deal breakdowns — fact-checked against our own gateways and vault stock, with the math shown."
      >
        <div className="mt-5 flex flex-wrap gap-2">
          <a
            href="/games"
            className="inline-flex h-11 items-center rounded-pill border border-ink/15 px-5 text-sm font-medium text-ink transition-colors hover:bg-canvas/30"
          >
            Browse games
          </a>
          <a
            href="/deals"
            className="inline-flex h-11 items-center rounded-pill bg-ink px-5 text-sm font-medium text-canvas transition-all duration-150 hover:bg-ink/85 active:scale-[0.98]"
          >
            Today&apos;s flash deals
          </a>
        </div>
      </SfPageHero>

      <div className="mt-6">
        <Suspense fallback={<SfGridSkeleton count={6} cardClass="h-52" />}>
          <PostsBody />
        </Suspense>
      </div>
    </div>
  );
}
