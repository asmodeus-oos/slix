"use client";

/* Cart store — localStorage-backed client cart for the checkout funnel.
   Contract (matches /Slix/src/components/ui/cart-badge.tsx):
   - "slix-cart"       → JSON array of CartLine (full line items)
   - "slix-cart-count" → total item count for the header badge
   - window CustomEvent "slix:cart" dispatched on every change so any
     mounted listener (header badge, drawer, summaries) re-syncs.        */

import { useEffect, useMemo, useState } from "react";
import { getCatalogItem, type CatalogItem, type Denomination } from "@/lib/catalog";

export const CART_KEY = "slix-cart";
export const CART_COUNT_KEY = "slix-cart-count";
export const CART_EVENT = "slix:cart";
const SEEDED_KEY = "slix-cart-seeded";

export interface CartLine {
  id: string; // stable line id (slug + sku)
  slug: string;
  game: string;
  publisher: string;
  sku: string;
  label: string;
  amount: number;
  unit: string;
  unitPriceCents: number;
  compareAtCents?: number;
  tint: "sand" | "sage" | "sky" | "blush" | "butter";
  qty: number;
  /** target player ID for direct top-ups; empty for vouchers/gift cards */
  playerId: string;
  nickname: string;
  kind: "topup" | "voucher";
}

export function buildLine(
  item: CatalogItem,
  deno: Denomination,
  opts?: { qty?: number; playerId?: string; nickname?: string }
): CartLine {
  return {
    id: `${item.slug}:${deno.sku}`,
    slug: item.slug,
    game: item.name,
    publisher: item.publisher,
    sku: deno.sku,
    label: deno.label,
    amount: deno.amount,
    unit: deno.unit,
    unitPriceCents: deno.priceCents,
    compareAtCents: deno.compareAtCents,
    tint: item.tint,
    qty: Math.max(1, Math.min(10, opts?.qty ?? 1)),
    playerId: opts?.playerId ?? "",
    nickname: opts?.nickname ?? "",
    kind: item.category === "gift-card" ? "voucher" : "topup",
  };
}

function linesFromItemSku(slug: string, sku: string, opts?: { qty?: number; playerId?: string; nickname?: string }): CartLine | null {
  const item = getCatalogItem(slug);
  const deno = item?.denominations.find((d) => d.sku === sku);
  return item && deno ? buildLine(item, deno, opts) : null;
}

/* First-run demo seed so the cart → checkout → fulfillment funnel is
   walkable immediately. Prices come from src/lib/catalog.ts only.       */
export function demoLines(): CartLine[] {
  const pubg = linesFromItemSku("pubg-mobile", "UC325", {
    qty: 1,
    playerId: "528199437",
    nickname: "SLIX_PLAYER",
  });
  const fire = linesFromItemSku("free-fire", "DD310", {
    qty: 1,
    playerId: "517203988",
    nickname: "WinterWolf",
  });
  const gp = linesFromItemSku("google-play", "GP10", { qty: 1 });
  return [pubg, fire, gp].filter((l): l is CartLine => l != null);
}

export function readLines(): CartLine[] {
  try {
    const raw = localStorage.getItem(CART_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as CartLine[]) : [];
  } catch {
    return [];
  }
}

export function writeLines(lines: CartLine[]) {
  const count = lines.reduce((n, l) => n + l.qty, 0);
  localStorage.setItem(CART_KEY, JSON.stringify(lines));
  localStorage.setItem(CART_COUNT_KEY, String(count));
  window.dispatchEvent(new CustomEvent(CART_EVENT, { detail: { count, lines } }));
}

function ensureSeeded() {
  if (localStorage.getItem(SEEDED_KEY) || localStorage.getItem(CART_KEY)) return;
  localStorage.setItem(SEEDED_KEY, "1");
  writeLines(demoLines());
}

/* ── Mutations (each dispatches "slix:cart" so the header badge syncs) ── */

export function addItem(slug: string, sku: string, opts?: { qty?: number; playerId?: string; nickname?: string }) {
  const line = linesFromItemSku(slug, sku, opts);
  if (!line) return;
  const lines = readLines();
  const existing = lines.find((l) => l.id === line.id && line.kind === "voucher");
  if (existing) {
    existing.qty = Math.min(10, existing.qty + line.qty);
    writeLines(lines);
    return;
  }
  // top-up lines with a different Player ID stay separate line items
  writeLines([...lines, line]);
}

export function removeLine(id: string) {
  writeLines(readLines().filter((l) => l.id !== id));
}

export function setQty(id: string, qty: number) {
  writeLines(readLines().map((l) => (l.id === id ? { ...l, qty: Math.max(1, Math.min(10, qty)) } : l)));
}

export function setTarget(id: string, playerId: string, nickname: string) {
  writeLines(readLines().map((l) => (l.id === id ? { ...l, playerId, nickname } : l)));
}

export function clearCart() {
  writeLines([]);
}

/* ── Hook ────────────────────────────────────────────────────────────── */

export interface CartTotals {
  subtotalCents: number;
  count: number;
}

export function cartTotals(lines: CartLine[]): CartTotals {
  return {
    subtotalCents: lines.reduce((n, l) => n + l.unitPriceCents * l.qty, 0),
    count: lines.reduce((n, l) => n + l.qty, 0),
  };
}

/** Flat "gateway surcharge estimate" per DESIGN/plan PAGE-033. */
export function estSurchargeCents(subtotalCents: number): number {
  return subtotalCents > 0 ? 30 : 0;
}

export function useCart() {
  const [lines, setLines] = useState<CartLine[]>([]);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const sync = () => {
      ensureSeeded();
      setLines(readLines());
      setReady(true);
    };
    sync();
    window.addEventListener(CART_EVENT, sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener(CART_EVENT, sync);
      window.removeEventListener("storage", sync);
    };
  }, []);

  const totals = useMemo(() => cartTotals(lines), [lines]);

  const actions = useMemo(
    () => ({
      add: addItem,
      remove: removeLine,
      setQty,
      setTarget,
      clear: clearCart,
      seedDemo: () => writeLines(demoLines()),
    }),
    []
  );

  return { lines, ready, totals, ...actions } as const;
}
