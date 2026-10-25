import { hotDeals, type Deal } from "@/lib/catalog";
import "server-only";

/* Cached read (Next 16 Cache Components): revalidates hourly.
   When Phase 1 wires the DB, this becomes a prisma/drizzle query. */

export async function getFlashDeals(): Promise<Deal[]> {
  "use cache";
  return hotDeals();
}
