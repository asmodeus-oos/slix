import { cacheLife } from "next/cache";
import "server-only";

import { getGame, type CatalogItem } from "@/lib/catalog";
import { studioConfig, type StudioConfig } from "@/lib/studio-config";

/* ── Studio data reads (Next 16 Cache Components: cached for hours) ──────────
   Phase 0 seed comes from `lib/catalog.ts`; Phase 1 swaps the body for a
   PostgreSQL query without touching any page.                            */

export interface Studio {
  game: CatalogItem;
  config: StudioConfig;
}

export async function getStudio(slug: string): Promise<Studio | undefined> {
  "use cache";
  cacheLife("hours");

  const game = getGame(slug);
  const config = studioConfig(slug);
  if (!game || !config) return undefined;
  return { game, config };
}
