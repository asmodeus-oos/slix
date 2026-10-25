import Link from "next/link";
import { Zap } from "@/components/icon";
import { ThemeToggle } from "@/components/theme";
import { CartBadge } from "./cart-badge";

/* StoreHeader — sticky blurred bar (docs/PHASES.md Phase 0).
   Search posts to /search (server-rendered results page, Phase 2).        */

const NAV = [
  { href: "/games", label: "Games" },
  { href: "/gift-cards", label: "Gift cards" },
  { href: "/streaming-apps", label: "Streaming & apps" },
  { href: "/deals", label: "Deals" },
  { href: "/how-it-works", label: "How it works" },
];

export function StoreHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-line/60 bg-canvas/80 backdrop-blur-md">
      {/* Trust micro-strip */}
      <div className="border-b border-line/60">
        <div className="mx-auto flex h-8 max-w-6xl items-center justify-center gap-2 px-4 text-2xs text-ink-faint sm:justify-between">
          <span className="tnum hidden sm:inline">⚡ Instant delivery in under 60 seconds</span>
          <p className="tnum">
            24/7 support · <span className="text-ok">99.7%</span> same-minute fulfillment
          </p>
        </div>
      </div>

      <div className="mx-auto flex h-16 max-w-6xl items-center gap-3 px-4">
        <Link
          href="/"
          className="flex shrink-0 cursor-pointer items-center gap-2 rounded-tile-md p-1"
          aria-label="Slix home"
        >
          <span className="flex size-8 items-center justify-center rounded-tile-md bg-ink text-canvas">
            <Zap className="size-4" aria-hidden />
          </span>
          <span className="font-display text-lg font-bold tracking-tight text-ink">Slix</span>
        </Link>

        <nav aria-label="Primary" className="ml-2 hidden items-center gap-1 lg:flex">
          {NAV.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="rounded-pill px-3 py-2 text-sm font-medium text-ink-soft transition-colors duration-150 hover:bg-card hover:text-ink"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <form action="/search" role="search" className="ms-auto hidden md:block">
          <label htmlFor="q-desktop" className="sr-only">
            Search games, gift cards and apps
          </label>
          <input
            id="q-desktop"
            name="q"
            type="search"
            placeholder="Search a game or card…"
            className="h-11 w-52 cursor-text rounded-pill border border-line bg-card px-4 text-sm text-ink transition-[width] duration-200 ease-expo placeholder:text-ink-faint focus:w-64 xl:w-64"
          />
        </form>

        <div className="ms-auto flex items-center gap-2 md:ms-0">
          <ThemeToggle />
          <CartBadge />
          <Link
            href="/account"
            className="h-11 cursor-pointer rounded-pill bg-ink px-4 text-sm font-medium text-canvas transition-all duration-150 hover:bg-ink/85 active:scale-[0.98]"
          >
            Sign in
          </Link>
        </div>

        {/* Mobile menu: no-JS disclosure via <details> */}
        <details className="group relative lg:hidden">
          <summary
            className="flex h-11 w-11 cursor-pointer list-none items-center justify-center rounded-pill border border-line bg-card text-ink-soft [&::-webkit-details-marker]:hidden"
            aria-label="Open menu"
          >
            <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth={2} aria-hidden>
              <path d="M4 7h16M4 12h16M4 17h16" strokeLinecap="round" />
            </svg>
          </summary>
          <div className="absolute end-0 top-13 z-50 w-64 rounded-tile bg-card p-2 shadow-lift">
            {NAV.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="block cursor-pointer rounded-tile-md px-3 py-2.5 text-sm font-medium text-ink hover:bg-card-muted"
              >
                {item.label}
              </Link>
            ))}
            <form action="/search" role="search" className="border-t border-line p-2 md:hidden">
              <label htmlFor="q-mobile" className="sr-only">
                Search games, gift cards and apps
              </label>
              <input
                id="q-mobile"
                name="q"
                type="search"
                placeholder="Search…"
                className="h-11 w-full rounded-tile-md border border-line bg-card px-3 text-sm text-ink"
              />
            </form>
          </div>
        </details>
      </div>
    </header>
  );
}
