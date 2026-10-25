"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Zap } from "@/components/icon";
import {
  GAMES,
  GIFT_CARDS,
  STREAMING_APPS,
} from "@/lib/catalog";
import { formatUSD } from "@/components/ui/price";

/* Quick top-up bar — hero form. Select → player ID → cheapest price snippet.
   Navigates to the Top-Up Studio / gift-card page with prefilled query.     */

type Option = {
  slug: string;
  label: string;
  kind: "topup" | "card";
  from: number;
  currency: string;
};

const OPTIONS: Option[] = [...GAMES, ...GIFT_CARDS, ...STREAMING_APPS].map((g) => ({
  slug: g.slug,
  label: g.name,
  kind: g.category === "gift-card" ? "card" : "topup",
  from: Math.min(...g.denominations.map((dn) => dn.priceCents)),
  currency: g.currency,
}));

export function QuickTopUp() {
  const router = useRouter();
  const [slug, setSlug] = useState(OPTIONS[0].slug);
  const [playerId, setPlayerId] = useState("");
  const [touched, setTouched] = useState(false);

  const selected: Option = OPTIONS.find((o) => o.slug === slug) ?? OPTIONS[0];
  const needsId = selected.kind === "topup" && selected.slug !== "roblox" && selected.slug !== "tiktok";
  const idLabel = selected.currency === "UC" ? "PUBG player ID" : "Player ID / username";

  function submit(e: React.FormEvent) {
    e.preventDefault();
    setTouched(true);
    const params = new URLSearchParams();
    if (playerId.trim()) params.set("id", playerId.trim());
    const qs = params.toString();
    const href =
      selected.kind === "card"
        ? `/gift-cards/${selected.slug}${qs ? `?${qs}` : ""}`
        : `/topup/${selected.slug}${qs ? `?${qs}` : ""}`;
    router.push(href);
  }

  return (
    <form
      onSubmit={submit}
      aria-label="Quick top-up"
      className="flex flex-col gap-2 rounded-tile-md bg-card p-2 shadow-tile sm:flex-row sm:items-end"
    >
      <div className="flex-1">
        <label htmlFor="qtu-title" className="ms-2 mb-1 block text-2xs font-semibold text-ink-faint">
          1 · Choose your title
        </label>
        <div className="relative">
          <Zap
            className="pointer-events-none absolute start-3 top-1/2 size-4 -translate-y-1/2 text-ink-faint"
            aria-hidden
          />
          <select
            id="qtu-title"
            value={slug}
            onChange={(e) => setSlug(e.target.value)}
            className="h-12 w-full cursor-pointer appearance-none rounded-tile-md border border-line bg-card ps-9 pe-8 text-sm font-medium text-ink focus-visible:border-accent focus-visible:outline-hidden"
          >
            <optgroup label="Games">
              {OPTIONS.filter((o) => o.kind === "topup").map((o) => (
                <option key={o.slug} value={o.slug}>
                  {o.label} — from {formatUSD(o.from, { compact: true })}
                </option>
              ))}
            </optgroup>
            <optgroup label="Gift cards & apps">
              {OPTIONS.filter((o) => o.kind === "card").map((o) => (
                <option key={o.slug} value={o.slug}>
                  {o.label} — from {formatUSD(o.from, { compact: true })}
                </option>
              ))}
            </optgroup>
          </select>
          <svg
            viewBox="0 0 24 24"
            className="pointer-events-none absolute end-3 top-1/2 size-4 -translate-y-1/2 text-ink-faint"
            fill="none"
            stroke="currentColor"
            strokeWidth={2}
            aria-hidden
          >
            <path d="m6 9 6 6 6-6" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </div>
      </div>

      {needsId && (
        <div className="grow sm:grow-0 sm:w-44">
          <label htmlFor="qtu-id" className="ms-2 mb-1 block text-2xs font-semibold text-ink-faint">
            2 · {idLabel}
          </label>
          <input
            id="qtu-id"
            name="playerId"
            inputMode="numeric"
            autoComplete="off"
            value={playerId}
            onChange={(e) => setPlayerId(e.target.value)}
            onBlur={() => setTouched(true)}
            aria-invalid={touched && playerId.trim() === "" ? true : undefined}
            aria-describedby={touched && playerId.trim() === "" ? "qtu-id-error" : undefined}
            placeholder="e.g. 5123456789"
            className={`h-12 w-full cursor-text rounded-tile-md border px-4 text-sm tnum text-ink placeholder:text-ink-faint focus-visible:border-accent focus-visible:outline-hidden ${
              touched && playerId.trim() === "" ? "border-danger" : "border-line bg-card"
            }`}
          />
          <p id="qtu-id-error" aria-live="polite" className="ms-2 mt-1 text-2xs text-ink-faint">
            {touched && playerId.trim() === ""
              ? "Enter your ID before continuing — we look up your nickname safely."
              : "Nickname lookup happens on the next step."}
          </p>
        </div>
      )}

      <button
        type="submit"
        className="h-12 cursor-pointer rounded-tile-md bg-accent px-6 text-sm font-semibold text-accent-foreground transition-all duration-150 hover:brightness-110 active:scale-[0.98]"
      >
        Top up now
      </button>

      {/* kind used to route; kept for a11y (status summary) */}
      <p className="sr-only">
        {selected.label} selected · starting at {formatUSD(selected.from, { compact: true })}
      </p>
    </form>
  );
}
