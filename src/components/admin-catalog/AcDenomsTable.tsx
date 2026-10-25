"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import type { AcDenominationRow } from "./admin-data";
import { acMarginPct } from "./admin-data";
import { AcDenseTable, AcMarginChip, AcPill } from "./AcUi";
import { formatUSD } from "@/components/ui/price";

/* AcDenomsTable — PAGE-096 denomination matrix: game filter chips,
   SKU search, margin chips (ok ≥ 12 / warn ≥ 8 / danger < 8), stock pills. */

const STOCK_CHIP: Record<AcDenominationRow["stock"], { tone: "ok" | "warn" | "accent"; label: string }> = {
  "in-stock": { tone: "ok", label: "In stock" },
  low: { tone: "warn", label: "Low stock" },
  restocking: { tone: "accent", label: "Restocking" },
};

export function AcDenomsTable({ rows }: { rows: AcDenominationRow[] }) {
  const [gameSlug, setGameSlug] = useState<string>("all");
  const [q, setQ] = useState("");
  const [flaggedOnly, setFlaggedOnly] = useState(false);

  const games = useMemo(
    () => [...new Map(rows.map((r) => [r.gameSlug, r.gameName])).entries()],
    [rows],
  );

  const filtered = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return rows.filter(
      (r) =>
        (gameSlug === "all" || r.gameSlug === gameSlug) &&
        (!flaggedOnly || acMarginPct(r) < 12) &&
        (needle === "" || r.sku.toLowerCase().includes(needle) || r.gameName.toLowerCase().includes(needle)),
    );
  }, [rows, gameSlug, q, flaggedOnly]);

  return (
    <section aria-label="Denomination matrix">
      <div className="mb-3 flex flex-wrap items-center gap-2">
        <label htmlFor="ac-den-q" className="sr-only">
          Search SKUs
        </label>
        <input
          id="ac-den-q"
          type="search"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="SKU or game"
          className="h-9 w-52 cursor-text rounded-pill border border-line bg-card px-3 text-xs text-ink placeholder:text-ink-faint"
        />
        <div role="group" aria-label="Filter by game" className="flex flex-wrap gap-1.5">
          <button
            type="button"
            aria-pressed={gameSlug === "all"}
            onClick={() => setGameSlug("all")}
            className={`cursor-pointer rounded-pill px-3 py-1.5 text-xs font-semibold transition-colors hover:brightness-95 ${
              gameSlug === "all" ? "bg-accent-soft text-accent" : "bg-card-muted text-ink-soft"
            }`}
          >
            All games
          </button>
          {games.map(([slug, name]) => (
            <button
              key={slug}
              type="button"
              aria-pressed={gameSlug === slug}
              onClick={() => setGameSlug(slug)}
              className={`cursor-pointer rounded-pill px-3 py-1.5 text-xs font-semibold transition-colors hover:brightness-95 ${
                gameSlug === slug ? "bg-accent-soft text-accent" : "bg-card-muted text-ink-soft"
              }`}
            >
              {name}
            </button>
          ))}
        </div>
        <button
          type="button"
          aria-pressed={flaggedOnly}
          onClick={() => setFlaggedOnly((v) => !v)}
          className={`cursor-pointer rounded-pill px-3 py-1.5 text-xs font-semibold transition-colors ${
            flaggedOnly ? "bg-warn-soft text-warn" : "bg-card-muted text-ink-soft"
          }`}
        >
          Thin margins only
        </button>
      </div>

      <AcDenseTable
        label="Denomination matrix"
        minWidth="1080px"
        head={["SKU", "Game", "Label", "Cost", "Retail", "Compare-at", "Margin", "Stock", "Alert @", "Actions"]}
      >
        {filtered.map((r) => (
          <tr key={r.id}>
            <th scope="row" className="px-4 py-3 text-start font-semibold text-ink">
              {r.sku}
            </th>
            <td className="px-4 py-3 text-ink-soft">{r.gameName}</td>
            <td className="px-4 py-3 text-ink-soft">
              {r.label}
              {r.bonus && <span className="ms-1 text-2xs text-accent">{r.bonus}</span>}
            </td>
            <td className="px-4 py-3 text-ink-faint">{formatUSD(r.costCents)}</td>
            <td className="px-4 py-3 font-semibold text-ink">{formatUSD(r.retailCents)}</td>
            <td className="px-4 py-3 text-ink-faint">
              {r.compareAtCents ? <s>{formatUSD(r.compareAtCents)}</s> : "—"}
            </td>
            <td className="px-4 py-3">
              <AcMarginChip marginPct={acMarginPct(r)} />
            </td>
            <td className="px-4 py-3">
              <AcPill tone={STOCK_CHIP[r.stock].tone}>{STOCK_CHIP[r.stock].label}</AcPill>
            </td>
            <td className="px-4 py-3 text-ink-soft">{r.alertThreshold} units</td>
            <td className="px-4 py-3">
              <Link
                href={`/admin/catalog/denominations/${r.id}/edit`}
                className="cursor-pointer rounded-pill bg-accent-soft px-3 py-1.5 text-xs font-semibold text-accent transition-colors hover:brightness-95"
              >
                Edit
              </Link>
            </td>
          </tr>
        ))}
      </AcDenseTable>
      <p className="mt-2 text-2xs text-ink-faint" role="status">
        {filtered.length} of {rows.length} SKUs shown · margin gates: ok ≥ 12%, warn ≥ 8%, danger below 8%
      </p>
    </section>
  );
}
