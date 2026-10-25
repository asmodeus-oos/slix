"use client";

import type { Denomination } from "@/lib/catalog";
import { Badge } from "@/components/ui/badge";
import { PriceTag } from "@/components/ui/price";

/* ── DenominationPicker — radio-card grid over catalog denominations ────────
   Native radio inputs share one name, so the grid is fully keyboard-navigable
   (arrow keys). PriceTag keeps tabular numerics at every tier; bonus chips,
   tag badges and stock states come straight from lib/catalog.ts.           */

const TAG_TONE = {
  hot: "danger",
  "best value": "accent",
  new: "accent",
} as const;

const STOCK_BADGE = {
  "in-stock": { tone: "ok", label: "In stock" },
  low: { tone: "warn", label: "Low stock" },
  restocking: { tone: "neutral", label: "Restocking" },
} as const;

export function DenominationPicker({
  uidPrefix,
  gameName,
  items,
  value,
  onChange,
}: {
  uidPrefix: string;
  gameName: string;
  items: Denomination[];
  value: string | null;
  onChange: (sku: string) => void;
}) {
  return (
    <fieldset className="min-w-0">
      <legend className="sr-only">{gameName} packs</legend>
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
        {items.map((deno) => {
          const disabled = deno.stock === "restocking";
          return (
            <label
              key={deno.sku}
              className={[
                "group/tier relative flex cursor-pointer flex-col gap-1.5 rounded-tile-md border bg-card p-3 transition-all duration-150 ease-expo",
                "has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-accent",
                "has-checked:border-accent has-checked:bg-accent-soft has-checked:shadow-tile",
                disabled
                  ? "cursor-not-allowed opacity-50 hover:cursor-not-allowed"
                  : "hover:shadow-tile hover:cursor-pointer",
              ].join(" ")}
            >
              <input
                type="radio"
                name={`${uidPrefix}-tier`}
                value={deno.sku}
                checked={value === deno.sku}
                disabled={disabled}
                onChange={() => onChange(deno.sku)}
                aria-describedby={`${uidPrefix}-${deno.sku}-notes`}
                className="sr-only"
              />
              <span className="flex items-start justify-between gap-1.5">
                <span className="text-sm font-semibold leading-snug text-ink">{deno.label}</span>
                {deno.tag && (
                  <Badge tone={TAG_TONE[deno.tag]} dot={false} className="hidden shrink-0 text-2xs md:inline-flex">
                    {deno.tag}
                  </Badge>
                )}
              </span>
              <PriceTag cents={deno.priceCents} compareAtCents={deno.compareAtCents} size="sm" />
              <span
                id={`${uidPrefix}-${deno.sku}-notes`}
                className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1"
              >
                {deno.bonus && (
                  <span className="text-2xs font-medium text-ok">{deno.bonus}</span>
                )}
                <Badge tone={STOCK_BADGE[deno.stock].tone} className="text-2xs">
                  {STOCK_BADGE[deno.stock].label}
                </Badge>
              </span>
              {value === deno.sku && (
                <span className="sr-only">selected</span>
              )}
            </label>
          );
        })}
      </div>
      <p className="mt-2 text-2xs text-ink-faint">
        Selected packs auto-replace the closest in-stock tier at the same price if the ledger sells
        through mid-checkout.
      </p>
    </fieldset>
  );
}
