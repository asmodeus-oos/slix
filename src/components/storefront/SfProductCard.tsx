import Link from "next/link";
import { Star, Zap } from "@/components/icon";
import { Badge } from "@/components/ui/badge";
import { PriceTag } from "@/components/ui/price";
import type { CatalogItem } from "@/lib/catalog";
import type { ProductSummary } from "@/lib/storefront-cache";

/* SfProductCard — KVIST-style catalog bento tile with pastel canvas & hover physics */

type Kind = "game" | "card" | "streaming";

const tintBg: Record<CatalogItem["tint"], string> = {
  sand: "bg-sand text-ink",
  sage: "bg-sage text-ink",
  sky: "bg-sky text-ink",
  blush: "bg-blush text-ink",
  butter: "bg-butter text-ink",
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
      className="group relative flex h-full cursor-pointer flex-col justify-between overflow-hidden rounded-[28px] border border-line/70 bg-card p-5 shadow-tile transition-all duration-300 ease-expo hover:-translate-y-1 hover:shadow-lift"
    >
      <div>
        {/* Pastel Image Area Container */}
        <div
          className={`relative mb-4 flex h-32 w-full items-center justify-center rounded-2xl ${tintBg[item.tint]} transition-transform duration-300 ease-expo group-hover:scale-[1.02]`}
        >
          <span
            aria-hidden
            className="font-display text-4xl font-extrabold tracking-tight opacity-90 select-none"
          >
            {item.name.slice(0, 2).toUpperCase()}
          </span>

          {!hideBadge && item.badge && (
            <div className="absolute top-2.5 right-2.5">
              <Badge
                tone={item.badge === "Flash deal" ? "danger" : item.badge === "New" ? "accent" : "warn"}
                dot={false}
                className="font-mono text-[10px] uppercase tracking-wider"
              >
                {item.badge}
              </Badge>
            </div>
          )}

          <div className="absolute bottom-2.5 left-2.5 flex items-center gap-1 rounded-full bg-card/85 px-2.5 py-1 text-[11px] font-semibold text-ink shadow-sm backdrop-blur-sm">
            <Zap className="size-3 text-accent" aria-hidden />
            <span>~{item.deliverySeconds}s</span>
          </div>
        </div>

        {/* Title & Metadata */}
        <h3 className="font-display text-[17px] font-bold leading-snug tracking-tight text-ink group-hover:text-accent transition-colors">
          {item.name}
        </h3>
        {note ? (
          <p className="mt-1 text-2xs text-ink-faint line-clamp-1">{note}</p>
        ) : (
          <p className="mt-1 font-mono text-[11px] text-ink-soft uppercase tracking-wider">
            {item.publisher}
          </p>
        )}

        <div className="tnum mt-2 flex items-center gap-2 text-2xs text-ink-faint">
          <span className="flex items-center gap-1 font-medium">
            <Star className="size-3 text-warn" aria-hidden />
            {item.rating}
          </span>
          <span>·</span>
          <span>{item.denominations.length} packs</span>
        </div>
      </div>

      {/* Footer Price & Action Pill */}
      <div className="mt-4 pt-3 border-t border-line/60 flex items-end justify-between">
        <div>
          <p className="text-[11px] font-mono uppercase tracking-wider text-ink-faint">
            {kind === "game" ? `From · ${item.currency}` : "Starting at"}
          </p>
          <PriceTag cents={fromCents} size="md" />
        </div>
        <span className="inline-flex h-9 items-center justify-center rounded-full bg-ink px-3 text-[12px] font-medium text-canvas opacity-90 transition-all duration-200 group-hover:opacity-100 group-hover:bg-accent group-hover:text-white">
          Select →
        </span>
      </div>
    </Link>
  );
}
