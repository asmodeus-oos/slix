"use client";

import { useState } from "react";
import Link from "next/link";
import type { AcDenominationRow } from "./admin-data";
import { acMarginPct } from "./admin-data";
import { AcDenseTable, AcMarginChip, AcPill } from "./AcUi";

/* AcDenomEdit — PAGE-097 denomination editor: cost + desired margin →
   computed retail calculator, compare-at sanity note, twin-SKU apply. */

const STOCK_CHIP = {
  "in-stock": { tone: "ok", label: "In stock" },
  low: { tone: "warn", label: "Low stock" },
  restocking: { tone: "accent", label: "Restocking" },
} as const;

export function AcDenomEdit({ row, twins }: { row: AcDenominationRow; twins: AcDenominationRow[] }) {
  const [cost, setCost] = useState(row.costCents);
  const [retail, setRetail] = useState(row.retailCents);
  const [desired, setDesired] = useState(Math.round(acMarginPct(row) * 10) / 10);
  const [applyTwins, setApplyTwins] = useState(true);
  const [saved, setSaved] = useState<string | null>(null);

  /* retail = cost / (1 − margin) ; margin above 60% is a data-entry red flag */
  const computedRetail = desired >= 0 && desired < 60 ? Math.round(cost / (1 - desired / 100)) : null;
  const liveMargin = acMarginPct({ retailCents: retail, costCents: cost });
  const storeTwinRows = twins.slice(0, 8);

  return (
    <div className="space-y-4">
      {saved && (
        <p role="status" className="rounded-tile-md bg-ok-soft px-4 py-3 text-xs font-medium text-ok">
          {saved}
        </p>
      )}

      <div className="rounded-tile border border-line bg-card p-5">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="tnum font-display text-lg font-bold text-ink">{row.sku}</p>
            <p className="text-xs text-ink-soft">
              {row.gameName} · {row.label} · {row.amount.toLocaleString("en-US")} {row.unit}
              {row.bonus && ` · ${row.bonus}`}
            </p>
          </div>
          <AcPill tone={STOCK_CHIP[row.stock].tone}>{STOCK_CHIP[row.stock].label}</AcPill>
        </div>

        <div className="grid gap-4 lg:grid-cols-2">
          <form
            aria-label="Price edit"
            className="space-y-3"
            onSubmit={(e) => {
              e.preventDefault();
              const twinNote = applyTwins && storeTwinRows.length > 0 ? ` Twin rounding queued for ${storeTwinRows.length} sibling SKUs.` : "";
              setSaved(`Retail restored to ${retail} on ${row.sku}. Detected margin ${(liveMargin).toFixed(1)}%.${twinNote}`);
            }}
          >
            <div className="grid gap-3 sm:grid-cols-3">
              <div className="flex flex-col gap-1">
                <label htmlFor="de-cost" className="text-2xs font-semibold text-ink-faint uppercase">
                  Wholesale cost
                </label>
                <div className="flex h-9 items-center rounded-tile-md border border-line bg-canvas px-3 text-xs">
                  <span className="text-ink-faint">$</span>
                  <input
                    id="de-cost"
                    type="number"
                    min={0}
                    step="0.01"
                    value={(cost / 100).toFixed(2)}
                    onChange={(e) => setCost(Math.round(Number(e.target.value) * 100))}
                    className="w-full cursor-text bg-transparent text-ink tnum outline-hidden"
                  />
                </div>
              </div>
              <div className="flex flex-col gap-1">
                <label htmlFor="de-retail" className="text-2xs font-semibold text-ink-faint uppercase">
                  Retail (storefront)
                </label>
                <div className="flex h-9 items-center rounded-tile-md border border-line bg-accent-soft/60 px-3 text-xs">
                  <span className="text-ink-soft">$</span>
                  <input
                    id="de-retail"
                    type="number"
                    min={0}
                    step="0.01"
                    value={(retail / 100).toFixed(2)}
                    onChange={(e) => setRetail(Math.round(Number(e.target.value) * 100))}
                    className="w-full cursor-text bg-transparent font-semibold text-ink tnum outline-hidden"
                  />
                </div>
              </div>
              <div className="flex flex-col gap-1">
                <label htmlFor="de-thr" className="text-2xs font-semibold text-ink-faint uppercase">
                  Stock alert @
                </label>
                <input
                  id="de-thr"
                  type="number"
                  min={0}
                  defaultValue={row.alertThreshold}
                  className="h-9 cursor-text rounded-tile-md border border-line bg-canvas px-3 text-xs text-ink tnum"
                />
              </div>
            </div>

            <label className="flex items-center gap-2 text-xs font-medium text-ink-soft">
              <input type="checkbox" checked={applyTwins} onChange={(e) => setApplyTwins(e.target.checked)} className="size-4 accent-accent" />
             {` Apply same retail to twin SKUs under ${row.gameName} (${storeTwinRows.length} below)`}
            </label>

            <div className="flex flex-wrap gap-2">
              <button type="submit" className="h-9 cursor-pointer rounded-pill bg-ink px-4 text-xs font-semibold text-canvas transition-opacity hover:opacity-85">
                Save denomination
              </button>
              <Link href="/admin/catalog/denominations" className="h-9 inline-flex items-center rounded-pill border border-line bg-canvas px-4 text-xs font-semibold text-ink-soft">
                Back to matrix
              </Link>
            </div>
          </form>

          <section aria-label="Retail calculator" className="rounded-tile-md bg-card-muted p-4">
            <h2 className="mb-3 font-display text-sm font-bold text-ink">Retail calculator</h2>
            <div className="flex items-end gap-3">
              <div className="flex flex-col gap-1">
                <label htmlFor="de-margin" className="text-2xs font-semibold text-ink-faint uppercase">
                  Desired margin %
                </label>
                <input
                  id="de-margin"
                  type="number"
                  min={0}
                  max={60}
                  step="0.5"
                  value={desired}
                  onChange={(e) => setDesired(Number(e.target.value))}
                  className="h-9 w-24 cursor-text rounded-tile-md border border-line bg-canvas px-3 text-xs text-ink tnum"
                />
              </div>
              <p aria-live="polite" className="tnum text-sm text-ink-soft">
                {computedRetail === null ? (
                  <span className="text-warn">Margin out of sane band (0–60%)</span>
                ) : (
                  <>retail = ${(computedRetail / 100).toFixed(2)}</>
                )}
              </p>
            </div>
            <div className="mt-3 flex flex-wrap items-center gap-2">
              <AcMarginChip marginPct={liveMargin} />
              <span className="text-2xs text-ink-soft">detected margin from the retail field</span>
            </div>
            {row.compareAtCents && (
              <p className="mt-2 rounded-tile bg-sand px-3 py-2 text-2xs text-ink-soft">
                Compare-at is {((row.compareAtCents - retail) / 100).toFixed(2)}ȼ above retail right now — if retail
                drops below the flash-deal floor, PAGE-098 hot-badge rules auto-reassert.
              </p>
            )}
          </section>
        </div>
      </div>

      {storeTwinRows.length > 0 && (
        <AcDenseTable label={`Twin SKUs under ${row.gameName}`} minWidth="640px" head={["SKU", "Label", "Retail", "Margin"]}>
          {storeTwinRows.map((t) => (
            <tr key={t.id}>
              <th scope="row" className="px-4 py-3 text-start font-semibold text-ink">
                <Link href={`/admin/catalog/denominations/${t.id}/edit`} className="cursor-pointer text-accent">
                  {t.sku}
                </Link>
              </th>
              <td className="px-4 py-3 text-ink-soft">{t.label}</td>
              <td className="px-4 py-3 text-ink-soft">${(t.retailCents / 100).toFixed(2)}</td>
              <td className="px-4 py-3">
                <AcMarginChip marginPct={acMarginPct(t)} />
              </td>
            </tr>
          ))}
        </AcDenseTable>
      )}
    </div>
  );
}
