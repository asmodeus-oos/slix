"use client";

import { useEffect, useRef, useState } from "react";
import { Chat } from "@/components/icon";

/* AuSocialProviders — OAuth entry cluster. Wordmark-strength labels;
   glyphs are deliberately brand-neutral monochrome shapes so they hold up
   in both themes (no invented brand colors).                              */

type Provider = "google" | "apple" | "x" | "discord" | "steam";

const LABELS: Record<Provider, string> = {
  google: "Google",
  apple: "Apple",
  x: "X",
  discord: "Discord",
  steam: "Steam",
};

function Glyph({ p }: { p: Provider }) {
  switch (p) {
    case "google":
      return (
        <svg viewBox="0 0 24 24" className="size-4.5" fill="none" stroke="currentColor" strokeWidth={2} aria-hidden>
          <circle cx="12" cy="12" r="9" />
          <path d="M21 12h-9" strokeLinecap="round" />
        </svg>
      );
    case "apple":
      return (
        <svg viewBox="0 0 24 24" className="size-4.5" fill="none" stroke="currentColor" strokeWidth={2} aria-hidden>
          <rect x="4" y="4" width="16" height="16" rx="5" />
          <path d="M13.5 6.5c2-1.5 3.8-1.2 3.8-1.2" strokeLinecap="round" />
        </svg>
      );
    case "x":
      return (
        <svg viewBox="0 0 24 24" className="size-4.5" fill="none" stroke="currentColor" strokeWidth={2.5} aria-hidden>
          <path d="M5 4l14 16M19 4L5 20" strokeLinecap="round" />
        </svg>
      );
    case "discord":
      return <Chat className="size-4.5" />;
    case "steam":
      return (
        <svg viewBox="0 0 24 24" className="size-4.5" fill="none" stroke="currentColor" strokeWidth={2} aria-hidden>
          <circle cx="12" cy="9" r="5" />
          <circle cx="12" cy="9" r="1.5" />
          <path d="M4.5 15.5c2 3 5.5 4.5 8.5 4" strokeLinecap="round" />
        </svg>
      );
  }
}

const PROVIDER_BUTTON =
  "inline-flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-pill border border-line bg-card px-4 text-sm font-medium text-ink transition-all duration-150 ease-expo hover:shadow-tile active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-45";

const MAIN: Provider[] = ["google", "apple", "x", "discord"];

export function AuSocialProviders() {
  const [pending, setPending] = useState<Provider | null>(null);
  const [note, setNote] = useState<string | null>(null);
  const timer = useRef<number | undefined>(undefined);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  function go(p: Provider) {
    if (pending) return;
    setPending(p);
    setNote(`Opening ${LABELS[p]} sign-in — demo build, so no redirect happens.`);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => {
      setPending(null);
      setNote(null);
    }, 2600);
  }

  return (
    <div>
      <ul className="grid grid-cols-2 gap-2">
        {MAIN.map((p) => (
          <li key={p}>
            <button
              type="button"
              onClick={() => go(p)}
              disabled={pending !== null}
              aria-busy={pending === p || undefined}
              className={`${PROVIDER_BUTTON} disabled:cursor-not-allowed`}
            >
              {pending === p && (
                <span
                  aria-hidden
                  className="size-4 animate-spin rounded-pill border-2 border-current border-t-transparent"
                />
              )}
              {pending === p ? "Opening…" : LABELS[p]}
            </button>
          </li>
        ))}
      </ul>
      <button
        type="button"
        onClick={() => go("steam")}
        disabled={pending !== null}
        aria-busy={pending === "steam" || undefined}
        className={`${PROVIDER_BUTTON} mt-2`}
      >
        {pending === "steam" ? (
          <span
            aria-hidden
            className="size-4 animate-spin rounded-pill border-2 border-current border-t-transparent"
          />
        ) : (
          <Glyph p="steam" />
        )}
        {pending === "steam" ? "Opening Steam…" : "Continue with Steam"}
      </button>
      <p id="au-social-note" role="status" className="sr-only">
        {pending && LABELS[pending] ? `${LABELS[pending]} sign-in requested` : ""}
      </p>
      {note && (
        <p aria-live="polite" className="mt-2 text-2xs text-ink-faint">
          {note}
        </p>
      )}
    </div>
  );
}
