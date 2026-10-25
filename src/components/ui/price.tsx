/* PriceTag — display font + tabular numerics (docs/DESIGN.md craft rules). */

export function formatUSD(cents: number, opts?: { compact?: boolean }) {
  const value = (cents / 100).toFixed(2);
  if (opts?.compact) {
    const dollars = cents / 100;
    if (Number.isInteger(dollars)) return `$${dollars}`;
  }
  return `$${value}`;
}

export function PriceTag({
  cents,
  compareAtCents,
  size = "md",
  className = "",
}: {
  cents: number;
  compareAtCents?: number;
  size?: "sm" | "md" | "lg";
  className?: string;
}) {
  const sizes = {
    sm: "text-sm",
    md: "text-base",
    lg: "text-xl md:text-2xl",
  };
  return (
    <p className={`tnum font-display font-semibold text-ink ${sizes[size]} ${className}`}>
      {formatUSD(cents, { compact: true })}
      {compareAtCents != null && compareAtCents > cents && (
        <span className="ml-2 text-xs font-medium text-ink-faint line-through sm:text-sm">
          <span className="sr-only">was </span>
          {formatUSD(compareAtCents, { compact: true })}
        </span>
      )}
    </p>
  );
}
