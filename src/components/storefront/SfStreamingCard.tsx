import { Check, Clock } from "@/components/icon";
import { Badge } from "@/components/ui/badge";
import { PriceTag, formatUSD } from "@/components/ui/price";
import type { ProductSummary } from "@/lib/storefront-cache";

/* SfStreamingCard — streaming/app tile with its denomination list inline.
   Streaming catalogue has no dedicated detail route this phase, so each
   card is self-contained; the cheapest tier is pre-flagged.              */

const tintBg: Record<string, string> = {
  sand: "bg-sand",
  sage: "bg-sage",
  sky: "bg-sky",
  blush: "bg-blush",
  butter: "bg-butter",
};

export function SfStreamingCard({ summary }: { summary: ProductSummary }) {
  const { item } = summary;
  const cheapest = Math.min(...item.denominations.map((d) => d.priceCents));
  return (
    <article className="flex h-full flex-col gap-4 rounded-tile bg-card p-5 shadow-tile">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <span
            aria-hidden
            className={`flex size-11 shrink-0 items-center justify-center rounded-tile-md text-lg font-bold text-ink ${tintBg[item.tint]}`}
          >
            {item.name.slice(0, 2).toUpperCase()}
          </span>
          <div>
            <h3 className="font-display text-base font-bold text-ink">{item.name}</h3>
            <p className="tnum flex items-center gap-1.5 text-2xs text-ink-faint">
              <Clock className="size-3 text-ok" aria-hidden />
              ~{item.deliverySeconds}s · {item.publisher}
            </p>
          </div>
        </div>
        {item.badge && (
          <Badge tone="warn" dot={false}>
            {item.badge}
          </Badge>
        )}
      </div>

      <ul className="flex flex-col gap-2">
        {item.denominations.map((d) => {
          const isCheapest = d.priceCents === cheapest;
          return (
            <li
              key={d.sku}
              className={`flex items-center justify-between gap-3 rounded-tile-md px-3.5 py-2.5 ${isCheapest ? "bg-accent-soft" : "bg-card-muted"}`}
            >
              <div className="min-w-0">
                <p className="truncate text-sm font-medium text-ink">{d.label}</p>
                <p className="text-2xs text-ink-faint">
                  {d.stock === "in-stock" ? "In stock" : d.stock === "low" ? "Low stock" : "Restocking"}
                  {d.bonus ? ` · ${d.bonus}` : ""}
                </p>
              </div>
              {isCheapest && (
                <span className="flex items-center gap-1 text-2xs font-semibold text-ok">
                  <Check className="size-3" aria-hidden />
                  <span className="sr-only">best price:</span>
                  best price
                </span>
              )}
              <PriceTag cents={d.priceCents} size="sm" />
            </li>
          );
        })}
      </ul>

      <p className="mt-auto text-2xs text-ink-faint">
        {item.slug === "spotify" || item.slug === "hulu"
          ? `eGift codes delivered as claimable links · from ${formatUSD(cheapest, { compact: true })}`
          : `Scanned-and-verified codes · from ${formatUSD(cheapest, { compact: true })}`}
      </p>
    </article>
  );
}
