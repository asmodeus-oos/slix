import Link from "next/link";
import { Star, Clock } from "@/components/icon";
import { Badge } from "@/components/ui/badge";
import { PriceTag } from "@/components/ui/price";
import type { CatalogItem } from "@/lib/catalog";
import type { ProductSummary } from "@/lib/storefront-cache";

/* SfProductCard — catalog card used by /games, /gift-cards, /category/[slug]
   and search results. Monogram on tint + from-price + delivery speed.    */

type Kind = "game" | "card" | "streaming";

const tintBg: Record<CatalogItem["tint"], string> = {
  sand: "bg-sand",
  sage: "bg-sage",
  sky: "bg-sky",
  blush: "bg-blush",
  butter: "bg-butter",
};

export function SfProductCard({
  summary,
  href,
  kind,
  note,
  hideBadge,
}: {
  summary: ProductSummary;
  href: string;
  kind: Kind;
  note?: string;
  hideBadge?: boolean;
}) {
  const { item, fromCents } = summary;
  return (
    <Link
      href={href}
      className="group flex h-full cursor-pointer flex-col justify-between gap-4 rounded-tile bg-card p-4 shadow-tile transition-all duration-200 ease-expo hover:-translate-y-0.5 hover:shadow-lift"
    >
      <div>
        <div className="mb-3 flex items-start justify-between gap-2">
          <span
            aria-hidden
            className={`flex size-11 shrink-0 items-center justify-center rounded-tile-md text-lg font-bold text-ink ${tintBg[item.tint]}`}
          >
            {item.name.slice(0, 2).toUpperCase()}
          </span>
          {!hideBadge && item.badge && (
            <Badge
              tone={item.badge === "Flash deal" ? "danger" : item.badge === "New" ? "accent" : "warn"}
              dot={false}
            >
              {item.badge}
            </Badge>
          )}
        </div>
        <p className="font-display text-sm font-semibold leading-snug text-ink">{item.name}</p>
        {note && <p className="mt-1 text-2xs text-ink-faint">{note}</p>}
        <p className="tnum mt-1 flex items-center gap-2 text-2xs text-ink-faint">
          <span className="flex items-center gap-1">
            <Star className="size-3 text-butter" aria-hidden />
            {item.rating}
          </span>
          <span className="flex items-center gap-1">
            <Clock className="size-3 text-ok" aria-hidden />~{item.deliverySeconds}s
          </span>
        </p>
      </div>
      <div>
        <p className="text-2xs font-medium text-ink-faint">
          {kind === "game" ? `From · ${item.currency}` : "From"}
        </p>
        <PriceTag cents={fromCents} size="sm" />
      </div>
    </Link>
  );
}
