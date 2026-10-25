"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { Search, Book } from "@/components/icon";
import { KB_INDEX } from "@/components/support/kb-data";

/* Support hero search with an explicit cancel affordance (PAGE-073). */

export function SpSearchBar() {
  const [query, setQuery] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  const q = query.trim().toLowerCase();
  const results = q
    ? KB_INDEX.filter(
        (e) => e.title.toLowerCase().includes(q) || e.summary.toLowerCase().includes(q)
      ).slice(0, 6)
    : [];

  const clear = () => {
    setQuery("");
    inputRef.current?.focus();
  };

  return (
    <div>
      <div className="relative flex h-14 items-center rounded-tile-md border border-line bg-card px-4 shadow-tile md:h-16">
        <Search className="pointer-events-none size-5 shrink-0 text-ink-faint" aria-hidden />
        <label htmlFor="sp-search" className="sr-only">
          Search the help center
        </label>
        <input
          ref={inputRef}
          id="sp-search"
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search orders, refunds, codes, UC…"
          className="h-full w-full cursor-text bg-transparent px-3 text-base text-ink outline-hidden placeholder:text-ink-faint md:text-lg [&::-webkit-search-cancel-button]:sr-only"
        />
        {query !== "" && (
          <button
            type="button"
            onClick={clear}
            className="shrink-0 cursor-pointer rounded-pill px-3 py-2 text-xs font-semibold text-accent transition-colors hover:bg-accent-soft"
          >
            Cancel
          </button>
        )}
      </div>

      {q !== "" && (
        <ul
          id="sp-search-results"
          className="mt-3 grid gap-2"
          aria-live="polite"
          aria-label="Search results"
        >
          {results.length === 0 ? (
            <li className="flex flex-col items-start gap-3 rounded-tile-md bg-card-muted px-5 py-6 sm:flex-row sm:items-center sm:justify-between">
              <p className="max-w-sm text-sm text-ink-soft">
                Nothing matches “{query}”. A ticket gets a human answer in minutes.
              </p>
              <Link
                href="/support/new-ticket"
                className="cursor-pointer rounded-pill bg-accent px-4 py-2.5 text-xs font-semibold text-accent-foreground whitespace-nowrap transition-all duration-150 ease-expo hover:brightness-110"
              >
                Open a ticket
              </Link>
            </li>
          ) : (
            results.map((e) => (
              <li key={e.href}>
                <Link
                  href={e.href}
                  className="flex min-h-11 cursor-pointer items-start gap-3 rounded-tile-md bg-card px-4 py-3 transition-shadow hover:shadow-tile"
                >
                  <Book className="mt-0.5 size-4 shrink-0 text-accent" aria-hidden />
                  <span>
                    <span className="block text-sm font-semibold text-ink">{e.title}</span>
                    <span className="block text-xs text-ink-soft">{e.summary}</span>
                  </span>
                </Link>
              </li>
            ))
          )}
        </ul>
      )}
    </div>
  );
}
