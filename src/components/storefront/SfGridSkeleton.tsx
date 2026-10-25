/* SfGridSkeleton — Suspense fallback matching SfProductCard dimensions
   so the list pages never shift (DESIGN.md "reserve space" rule).        */

import { Skeleton } from "@/components/ui/skeleton";

export function SfGridSkeleton({
  count = 8,
  cols = "grid-cols-2 sm:grid-cols-3 lg:grid-cols-4",
  cardClass = "h-48",
}: {
  count?: number;
  cols?: string;
  cardClass?: string;
}) {
  return (
    <ul className={`grid gap-3 ${cols}`}>
      {Array.from({ length: count }).map((_, i) => (
        <li key={i}>
          <div
            aria-hidden
            className={`animate-pulse rounded-tile bg-card-muted shadow-tile ${cardClass} p-4`}
          >
            <Skeleton className="mb-4 size-11 rounded-tile-md" />
            <Skeleton className="mb-2 h-3.5 w-3/4" />
            <Skeleton className="mb-3 h-3 w-1/2" />
            <Skeleton className="h-4 w-20" />
          </div>
        </li>
      ))}
    </ul>
  );
}
