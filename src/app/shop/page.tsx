/* /shop — Full KVIST Shop matching demo.codeandchill.store/kvist/shop */

import { Suspense } from "react";
import { GAMES, GIFT_CARDS, STREAMING_APPS, CATEGORIES, type CatalogItem } from "@/lib/catalog";
import { KvistShopClient, type ShopProduct, type ShopCategory } from "./shop-client";

export const metadata = {
  title: "Shop all games, gift cards and top-ups — Slix",
  description: "Browse all official-source top-ups, game credits and vouchers with instant <60s delivery.",
};

export default function ShopPage() {
  const allItems: CatalogItem[] = [...GAMES, ...GIFT_CARDS, ...STREAMING_APPS];

  const products: ShopProduct[] = allItems.map((p) => ({
    id: p.slug,
    name: p.name,
    category: p.category,
    publisher: p.publisher,
    currency: p.currency,
    priceCents: Math.min(...p.denominations.map((d) => d.priceCents)),
    rating: p.rating,
    deliverySeconds: p.deliverySeconds,
    monthlyPlayers: p.monthlyPlayers,
    tint: p.tint,
    href: p.category === "gift-card" ? `/gift-cards/${p.slug}` : `/topup/${p.slug}`,
  }));

  const categories: ShopCategory[] = CATEGORIES.map((c) => ({
    id: c.slug,
    name: c.label,
  }));

  return (
    <div className="w-full px-4 sm:px-6 lg:px-8 xl:px-12 2xl:px-16 pb-16 pt-6 sm:pt-8">
      <Suspense fallback={<div className="h-96 w-full animate-pulse rounded-[28px] bg-card-muted" />}>
        <KvistShopClient products={products} categories={categories} />
      </Suspense>
    </div>
  );
}
