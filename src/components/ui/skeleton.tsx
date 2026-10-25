export function Skeleton({ className = "" }: { className?: string }) {
  return (
    <div
      aria-hidden
      className={`animate-pulse rounded-tile-md bg-card-muted ${className}`}
    />
  );
}

export function SkeletonTile({ className = "" }: { className?: string }) {
  return <div aria-hidden className={`rounded-tile bg-card-muted shadow-none ${className}`} />;
}

export function SkeletonText({ lines = 3 }: { lines?: number }) {
  return (
    <div className="space-y-2" aria-hidden>
      {Array.from({ length: lines }).map((_, i) => (
        <div
          key={i}
          className={`h-3 rounded-pill bg-card-muted ${i === lines - 1 ? "w-2/3" : "w-full"}`}
        />
      ))}
    </div>
  );
}
