"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams, useRouter } from "next/navigation";
import { Search, Star, Close, ArrowRight } from "@/components/icon";
import { PriceTag } from "@/components/ui/price";

export interface ShopProduct {
  id: string;
  name: string;
  category: string;
  publisher: string;
  currency: string;
  priceCents: number;
  rating: number;
  deliverySeconds: number;
  monthlyPlayers: string;
  tint: "sand" | "sage" | "sky" | "blush" | "butter";
  href: string;
}

export interface ShopCategory {
  id: string;
  name: string;
}

const SORT_OPTIONS: { id: string; label: string }[] = [
  { id: "featured", label: "Featured" },
  { id: "price-asc", label: "Price: Low to High" },
  { id: "price-desc", label: "Price: High to Low" },
  { id: "rating", label: "Highest rated" },
];

export function KvistShopClient({
  products,
  categories,
}: {
  products: ShopProduct[];
  categories: ShopCategory[];
}) {
  const router = useRouter();
  const searchParams = useSearchParams();

  const selectedCategory = searchParams.get("c") || "all";
  const selectedSort = searchParams.get("sort") || "featured";
  const query = searchParams.get("q") || "";

  const [searchInput, setSearchInput] = useState(query);

  const updateParam = (key: string, val: string) => {
    const params = new URLSearchParams(searchParams.toString());
    if (!val || val === "all" || val === "featured") {
      params.delete(key);
    } else {
      params.set(key, val);
    }
    router.replace(`/shop?${params.toString()}`, { scroll: false });
  };

  const filtered = useMemo(() => {
    let list = [...products];

    if (selectedCategory !== "all") {
      list = list.filter((p) => p.category === selectedCategory);
    }

    if (query.trim()) {
      const q = query.toLowerCase().trim();
      list = list.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.publisher.toLowerCase().includes(q) ||
          p.currency.toLowerCase().includes(q)
      );
    }

    if (selectedSort === "price-asc") {
      list.sort((a, b) => a.priceCents - b.priceCents);
    } else if (selectedSort === "price-desc") {
      list.sort((a, b) => b.priceCents - a.priceCents);
    } else if (selectedSort === "rating") {
      list.sort((a, b) => b.rating - a.rating);
    }

    return list;
  }, [products, selectedCategory, selectedSort, query]);

  const currentCategoryName =
    selectedCategory === "all"
      ? "Shop all"
      : categories.find((c) => c.id === selectedCategory)?.name || "Shop";

  const tintClasses = {
    sand: "bg-[#F7F6F2] dark:bg-[#1A1A18] border-[#E8E6DF] dark:border-[#2C2A24]",
    sage: "bg-[#E6F3E6] dark:bg-[#152718] border-[#B9E0BA]/60 dark:border-[#244228]/60",
    sky: "bg-[#E3EFFB] dark:bg-[#142334] border-[#B2D3F5]/60 dark:border-[#1F3954]/60",
    blush: "bg-[#FBE8E5] dark:bg-[#2C1816] border-[#F2C5BD]/60 dark:border-[#4A2622]/60",
    butter: "bg-[#FEF5D9] dark:bg-[#2C2410] border-[#FBE599]/60 dark:border-[#483B18]/60",
  };

  return (
    <div className="w-full">
      {/* ── Top Bento Banner (Matching KVIST Shop Header) ──────────────────── */}
      <div className="tile flex flex-col gap-5 p-6 sm:gap-6 sm:p-10 lg:flex-row lg:items-end lg:justify-between rounded-[28px] border border-line/70 bg-card shadow-tile">
        <div>
          <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-ink-soft">
            {filtered.length} {filtered.length === 1 ? "title" : "titles"}
          </p>
          <h1 className="font-display text-[clamp(2.5rem,5.5vw,5rem)] font-bold tracking-tight text-ink mt-2">
            {currentCategoryName}
          </h1>
        </div>

        {/* Search & Sort Controls */}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          {/* Search bar pill */}
          <div className="relative">
            <Search className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-ink-soft" aria-hidden />
            <input
              type="search"
              value={searchInput}
              onChange={(e) => {
                setSearchInput(e.target.value);
                updateParam("q", e.target.value);
              }}
              placeholder="Search game, UC, coins…"
              className="h-11 w-full rounded-full border border-line/70 bg-canvas pl-10 pr-10 text-[14px] text-ink outline-none transition-shadow focus:border-ink focus:ring-2 focus:ring-ink sm:w-64"
            />
            {searchInput && (
              <button
                type="button"
                onClick={() => {
                  setSearchInput("");
                  updateParam("q", "");
                }}
                className="absolute right-2 top-1/2 grid size-7 -translate-y-1/2 place-items-center rounded-full text-ink-soft hover:bg-line"
                aria-label="Clear search"
              >
                <Close className="size-3.5" aria-hidden />
              </button>
            )}
          </div>

          {/* Sort Select Pill */}
          <div className="relative">
            <select
              value={selectedSort}
              onChange={(e) => updateParam("sort", e.target.value)}
              className="h-11 w-full appearance-none rounded-full border border-line/70 bg-canvas pl-4 pr-10 text-[14px] font-medium text-ink outline-none focus:border-ink focus:ring-2 focus:ring-ink"
            >
              {SORT_OPTIONS.map((opt) => (
                <option key={opt.id} value={opt.id}>
                  {opt.label}
                </option>
              ))}
            </select>
            <span className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-ink-soft text-xs" aria-hidden>
              ▼
            </span>
          </div>
        </div>
      </div>

      {/* ── Category Filter Pills (KVIST shop-filter tablist) ─────────────── */}
      <div className="mt-6 overflow-x-auto pb-1 [scrollbar-width:none]">
        <div role="tablist" aria-label="Categories" className="flex w-max gap-1.5 rounded-full bg-card p-1.5 border border-line/60 shadow-tile">
          {[{ id: "all", name: "All" }, ...categories].map((cat) => {
            const active = selectedCategory === cat.id;
            return (
              <button
                key={cat.id}
                role="tab"
                aria-selected={active}
                onClick={() => updateParam("c", cat.id)}
                className={`relative isolate rounded-full px-4 py-2 text-[14px] font-medium transition-all duration-300 ${
                  active ? "bg-ink text-canvas shadow-sm" : "text-ink-soft hover:text-ink hover:bg-canvas"
                }`}
              >
                {cat.name}
              </button>
            );
          })}
        </div>
      </div>

      {/* ── Products Grid ──────────────────────────────────────────────────── */}
      {filtered.length === 0 ? (
        <div className="tile mt-8 p-12 text-center rounded-[28px] border border-line bg-card shadow-tile">
          <p className="font-display text-2xl font-bold text-ink">Nothing matches your search</p>
          <p className="mt-2 text-ink-soft text-[14px]">
            Try searching for PUBG, Free Fire, Steam or clear your filter.
          </p>
          <button
            type="button"
            onClick={() => {
              setSearchInput("");
              updateParam("q", "");
              updateParam("c", "all");
            }}
            className="mt-5 inline-flex h-11 items-center justify-center rounded-full bg-ink px-6 text-[14px] font-semibold text-canvas"
          >
            Reset filters
          </button>
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 2xl:grid-cols-5">
          {filtered.map((p) => (
            <Link
              key={p.id}
              href={p.href}
              className="group flex flex-col justify-between overflow-hidden rounded-[24px] border border-line/70 bg-card p-4 shadow-tile transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] hover:-translate-y-1 hover:shadow-lift"
            >
              {/* Pastel Graphic Canvas Box */}
              <div className={`relative flex aspect-[4/3] w-full items-center justify-center rounded-[20px] border transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.02] ${tintClasses[p.tint]}`}>
                <span className="font-display text-4xl font-black tracking-tight text-ink/20 uppercase select-none">
                  {p.name.slice(0, 2)}
                </span>
                <span className="absolute top-2.5 right-2.5 rounded-full bg-card/90 px-2.5 py-0.5 text-[11px] font-mono font-semibold text-ink shadow-xs backdrop-blur-xs">
                  {p.deliverySeconds}s SLA
                </span>
              </div>

              {/* Product Info */}
              <div className="mt-4 flex flex-1 flex-col justify-between">
                <div>
                  <p className="truncate font-display text-[16px] font-semibold tracking-tight text-ink sm:text-[17px]">
                    {p.name}
                  </p>
                  <p className="mt-0.5 flex items-center gap-1 text-[12px] text-ink-soft">
                    <Star className="size-3 text-butter fill-butter" aria-hidden />
                    <span className="font-medium text-ink">{p.rating}</span>
                    <span>· {p.publisher}</span>
                  </p>
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-line/50 pt-3">
                  <div>
                    <span className="text-[11px] font-mono text-ink-soft uppercase tracking-wider block">from</span>
                    <PriceTag cents={p.priceCents} size="sm" />
                  </div>
                  <span className="inline-flex h-8 items-center gap-1 rounded-full bg-ink px-3 text-[12px] font-semibold text-canvas transition-colors group-hover:bg-ink/80">
                    <span>Select</span>
                    <ArrowRight className="size-3" aria-hidden />
                  </span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
