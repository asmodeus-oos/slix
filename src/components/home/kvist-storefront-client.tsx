"use client";

import { useState } from "react";
import Link from "next/link";
import { Star, ArrowRight, Check } from "@/components/icon";
import { PriceTag } from "@/components/ui/price";

interface ProductPreview {
  id: string;
  name: string;
  category: string;
  currency: string;
  priceCents: number;
  rating: number;
  deliverySeconds: number;
  tint: "sand" | "sage" | "sky" | "blush" | "butter";
  href: string;
}

const TABS = [
  { id: "all", name: "All" },
  { id: "battle-royale", name: "Battle Royale" },
  { id: "gift-card", name: "Gift Cards" },
  { id: "rpg", name: "RPGs" },
  { id: "social", name: "Streaming" },
];

export function KvistFavourites({ products }: { products: ProductPreview[] }) {
  const [tab, setTab] = useState("all");

  const filtered = (tab === "all" ? products : products.filter((p) => p.category === tab)).slice(0, 8);

  const tintClasses = {
    sand: "bg-[#F7F6F2] dark:bg-[#1A1A18] border-[#E8E6DF] dark:border-[#2C2A24]",
    sage: "bg-[#E6F3E6] dark:bg-[#152718] border-[#B9E0BA]/60 dark:border-[#244228]/60",
    sky: "bg-[#E3EFFB] dark:bg-[#142334] border-[#B2D3F5]/60 dark:border-[#1F3954]/60",
    blush: "bg-[#FBE8E5] dark:bg-[#2C1816] border-[#F2C5BD]/60 dark:border-[#4A2622]/60",
    butter: "bg-[#FEF5D9] dark:bg-[#2C2410] border-[#FBE599]/60 dark:border-[#483B18]/60",
  };

  return (
    <div className="w-full">
      {/* Category filter tabs matching KVIST pill design */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div className="overflow-x-auto pb-1 [scrollbar-width:none]">
          <div role="tablist" aria-label="Filter favourites" className="flex w-max gap-1.5 rounded-full bg-card p-1.5 shadow-tile border border-line/60">
            {TABS.map((t) => {
              const active = tab === t.id;
              return (
                <button
                  key={t.id}
                  role="tab"
                  aria-selected={active}
                  onClick={() => setTab(t.id)}
                  className={`relative isolate rounded-full px-4 py-2 text-[14px] font-medium transition-all duration-300 ${
                    active ? "bg-ink text-canvas shadow-sm" : "text-ink-soft hover:text-ink hover:bg-canvas"
                  }`}
                >
                  {t.name}
                </button>
              );
            })}
          </div>
        </div>

        <Link
          href="/games"
          className="group inline-flex items-center gap-2 text-[14px] font-medium text-ink transition-colors hover:text-accent"
        >
          <span>All 30+ titles</span>
          <span className="grid size-8 place-items-center rounded-full bg-card shadow-tile border border-line/60 transition-transform duration-300 group-hover:translate-x-1">
            <ArrowRight className="size-3.5" aria-hidden />
          </span>
        </Link>
      </div>

      {/* Product Grid */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
        {filtered.map((p) => (
          <Link
            key={p.id}
            href={p.href}
            className="group flex flex-col justify-between overflow-hidden rounded-[24px] border border-line/70 bg-card p-4 shadow-tile transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] hover:-translate-y-1 hover:shadow-lift"
          >
            {/* Visual Canvas box */}
            <div className={`relative flex aspect-[4/3] w-full items-center justify-center rounded-[20px] border transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.02] ${tintClasses[p.tint]}`}>
              <span className="font-display text-4xl font-black tracking-tight text-ink/20 uppercase select-none">
                {p.name.slice(0, 2)}
              </span>
              <div className="absolute top-2.5 right-2.5 rounded-full bg-card/90 px-2 py-0.5 text-[11px] font-mono font-semibold text-ink shadow-xs backdrop-blur-xs">
                {p.deliverySeconds}s SLA
              </div>
            </div>

            {/* Info */}
            <div className="mt-4 flex flex-1 flex-col justify-between">
              <div>
                <p className="truncate font-display text-[16px] font-semibold tracking-tight text-ink sm:text-[17px]">
                  {p.name}
                </p>
                <p className="mt-0.5 flex items-center gap-1 text-[12px] text-ink-soft">
                  <Star className="size-3 text-butter fill-butter" aria-hidden />
                  <span className="font-medium text-ink">{p.rating}</span>
                  <span>· {p.currency}</span>
                </p>
              </div>

              <div className="mt-4 flex items-center justify-between border-t border-line/50 pt-3">
                <div>
                  <span className="text-[11px] font-mono text-ink-soft uppercase tracking-wider block">from</span>
                  <PriceTag cents={p.priceCents} size="sm" />
                </div>
                <span className="inline-flex h-8 items-center rounded-full bg-ink px-3 text-[12px] font-semibold text-canvas transition-colors group-hover:bg-ink/80">
                  Top up
                </span>
              </div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}

export function KvistNewsletter() {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "done">("idle");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setStatus("loading");
    setTimeout(() => {
      setStatus("done");
      setEmail("");
    }, 700);
  };

  return (
    <div className="mt-6 max-w-md">
      {status === "done" ? (
        <div className="inline-flex items-center gap-2 rounded-full bg-canvas/15 px-4 py-2 text-[14px] text-canvas">
          <Check className="size-4 text-ok" aria-hidden />
          <span>You&apos;re on the early dispatch list.</span>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="relative flex items-center">
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Enter your email"
            required
            className="h-12 w-full rounded-full bg-canvas/15 px-5 text-[14px] text-canvas placeholder:text-canvas/50 border border-canvas/20 focus:border-canvas/60 focus:outline-none"
          />
          <button
            type="submit"
            disabled={status === "loading"}
            className="absolute right-1.5 inline-flex h-9 items-center justify-center rounded-full bg-canvas px-4 text-[13px] font-semibold text-ink transition-transform hover:scale-[1.02] active:scale-[0.98]"
          >
            {status === "loading" ? "Subscribing…" : "Join"}
          </button>
        </form>
      )}
    </div>
  );
}
