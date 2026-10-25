import Link from "next/link";
import { Zap } from "@/components/icon";
import { ThemeToggle } from "@/components/theme";
import { CartBadge } from "./cart-badge";

const NAV = [
  { href: "/shop", label: "Shop" },
  { href: "/games", label: "Games" },
  { href: "/gift-cards", label: "Gift cards" },
  { href: "/streaming-apps", label: "Streaming & apps" },
  { href: "/deals", label: "Deals" },
  { href: "/how-it-works", label: "How it works" },
];

export function StoreHeader() {
  return (
    <header className="sticky top-0 z-40 w-full px-3 pt-3 sm:px-6 lg:px-8 xl:px-10">
      {/* Full-screen floating pill navbar */}
      <div className="flex h-16 w-full items-center justify-between rounded-full border border-line/60 bg-card/85 px-4 shadow-tile backdrop-blur-lg sm:px-6">
        {/* Brand Monogram */}
        <Link
          href="/"
          className="inline-flex cursor-pointer items-center gap-2 font-display text-[20px] font-bold tracking-tight text-ink transition-transform hover:scale-[1.02] active:scale-[0.98]"
          aria-label="Slix home"
        >
          <span className="grid size-8 place-items-center rounded-full bg-ink text-canvas shadow-inner">
            <Zap className="size-4" aria-hidden />
          </span>
          <span className="hidden sm:inline">Slix</span>
        </Link>

        {/* Center Navigation Pills */}
        <nav aria-label="Primary" className="ml-2 hidden items-center gap-1 lg:flex">
          {NAV.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="relative isolate block rounded-full px-4 py-2 text-[14px] font-medium text-ink-soft transition-colors hover:bg-ink/[0.05] hover:text-ink"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        {/* Search bar pill */}
        <form action="/search" role="search" className="hidden md:block">
          <label htmlFor="q-desktop" className="sr-only">
            Search games, gift cards and apps
          </label>
          <input
            id="q-desktop"
            name="q"
            type="search"
            placeholder="Search game or card…"
            className="h-10 w-44 cursor-text rounded-full border border-line/70 bg-canvas/70 px-4 text-[13px] text-ink placeholder:text-ink-faint transition-all duration-200 ease-expo focus:w-60 focus:bg-card focus:outline-none focus:ring-2 focus:ring-ink"
          />
        </form>

        {/* Action controls */}
        <div className="flex items-center gap-2">
          <ThemeToggle />
          <CartBadge />
          <Link
            href="/account"
            className="hidden h-11 cursor-pointer items-center justify-center rounded-full bg-card px-4 text-[14px] font-medium text-ink border border-line/80 shadow-tile transition-all duration-150 hover:bg-canvas hover:text-ink active:scale-[0.98] sm:inline-flex"
          >
            Account
          </Link>

          {/* Mobile menu disclosure via details */}
          <details className="group relative lg:hidden">
            <summary
              className="grid size-11 cursor-pointer list-none place-items-center rounded-full border border-line bg-card text-ink-soft transition-colors hover:text-ink [&::-webkit-details-marker]:hidden"
              aria-label="Open menu"
            >
              <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth={2} aria-hidden>
                <path d="M4 7h16M4 12h16M4 17h16" strokeLinecap="round" />
              </svg>
            </summary>
            <div className="absolute end-0 top-14 z-50 w-72 rounded-[28px] border border-line bg-card p-3 shadow-lift">
              <div className="space-y-1">
                {NAV.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    className="block cursor-pointer rounded-2xl px-4 py-2.5 font-display text-[16px] font-semibold text-ink transition-colors hover:bg-canvas"
                  >
                    {item.label}
                  </Link>
                ))}
              </div>
              <form action="/search" role="search" className="mt-2 border-t border-line/60 pt-3">
                <input
                  id="q-mobile"
                  name="q"
                  type="search"
                  placeholder="Search games, cards…"
                  className="h-10 w-full rounded-full border border-line bg-canvas px-4 text-sm text-ink placeholder:text-ink-faint focus:outline-none focus:ring-2 focus:ring-ink"
                />
              </form>
            </div>
          </details>
        </div>
      </div>
    </header>
  );
}
