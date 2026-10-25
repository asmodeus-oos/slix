import "server-only";
import { cacheLife } from "next/cache";
import {
  AC_GAMES,
  AC_DENOMINATIONS,
  AC_FLASH_DEALS,
  AC_ROUTES,
  acKpis,
  acLowStockRows,
  acMarginPct,
  type AcDenominationRow,
  type AcRuleRow,
} from "./admin-data";

/* Ac cached console reads (PAGE-090…101) — warmed through `use cache`
   scopes per docs/CONVENTIONS.md rule 2 so the Phase 1 DB swap only
   touches admin-data.ts.                                              */

export async function acCatalogOverview() {
  "use cache";
  cacheLife("minutes");
  return {
    kpis: acKpis(),
    games: AC_GAMES.map((g) => ({ ...g, marginAvgPct: acMarginAvgOfGame(g.slug) })),
    lowStock: acLowStockRows(),
  };
}

export async function acGamesDirectory() {
  "use cache";
  cacheLife("minutes");
  return AC_GAMES;
}

export async function acDenominationMatrix() {
  "use cache";
  cacheLife("minutes");
  return AC_DENOMINATIONS;
}

export async function acDenominationRow(id: string): Promise<AcDenominationRow | undefined> {
  "use cache";
  cacheLife("minutes");
  return AC_DENOMINATIONS.find((row) => row.id === id);
}

export async function acGameRow(id: string) {
  "use cache";
  cacheLife("minutes");
  return AC_GAMES.find((row) => row.id === id);
}

export async function acPricingBoard() {
  "use cache";
  cacheLife("minutes");
  return { rules: await acRulesSnapshot(), flashDeals: AC_FLASH_DEALS };
}

/* rules snapshot mirrors AC_RULES (kept local so PAGE-098 edits start
   from a cached read too) */
async function acRulesSnapshot(): Promise<AcRuleRow[]> {
  "use cache";
  cacheLife("minutes");
  return (await import("./admin-data")).AC_RULES;
}

function acMarginAvgOfGame(slug: string): number {
  const rows = AC_DENOMINATIONS.filter((d) => d.gameSlug === slug);
  if (rows.length === 0) return 0;
  return rows.reduce((s, d) => s + acMarginPct(d), 0) / rows.length;
}

export async function acRouteBoard() {
  "use cache";
  cacheLife("minutes");
  return AC_ROUTES;
}
