import { SkeletonTile } from "@/components/ui/skeleton";

/* AuSkeletonPane — Suspense fallback matching the auth tile shape
   (title bar + tile body), so the shell never shifts when the
   params/searchParams-driven content streams in.                        */

export function AuSkeletonPane({ className = "" }: { className?: string }) {
  return (
    <div className={`space-y-4 ${className}`} aria-hidden>
      <div className="h-7 w-44 rounded-pill bg-card-muted" />
      <SkeletonTile className="h-72 w-full" />
    </div>
  );
}
