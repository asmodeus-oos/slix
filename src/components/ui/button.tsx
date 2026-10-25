import { forwardRef, type ButtonHTMLAttributes, type AnchorHTMLAttributes } from "react";
import Link from "next/link";

/* Button primitives — Slix Warm Bento (docs/DESIGN.md)
   Variants: primary | accent | secondary | danger · sizes sm 36 / md 44 / lg 52
   State contract: hover shift, focus-visible ring (global CSS), pressed scale,
   disabled 45% opacity + no hover, loading via aria-busy                          */

type Variant = "primary" | "accent" | "secondary" | "danger" | "ghost";
type Size = "sm" | "md" | "lg";

const variants: Record<Variant, string> = {
  primary:
    "bg-ink text-canvas hover:bg-ink/85 active:scale-[0.98] disabled:hover:bg-ink",
  accent:
    "bg-accent text-white hover:brightness-110 active:scale-[0.98] disabled:hover:bg-accent",
  secondary:
    "bg-card text-ink border border-line/80 hover:bg-canvas active:scale-[0.98] disabled:hover:bg-card",
  danger:
    "bg-danger text-canvas hover:brightness-105 active:scale-[0.98] disabled:hover:bg-danger",
  ghost:
    "bg-transparent text-ink-soft hover:bg-ink/[0.05] hover:text-ink active:scale-[0.98] disabled:hover:bg-transparent",
};

const sizes: Record<Size, string> = {
  sm: "h-9 px-4 text-xs",
  md: "h-11 px-6 text-sm",
  lg: "h-[52px] px-8 text-base",
};

export function buttonClass(variant: Variant = "primary", size: Size = "md", extra = "") {
  return `inline-flex cursor-pointer items-center justify-center gap-2 rounded-pill font-medium transition-all duration-150 ease-expo disabled:cursor-not-allowed disabled:opacity-45 [&_svg]:size-4 ${variants[variant]} ${sizes[size]} ${extra}`;
}

export const Button = forwardRef<
  HTMLButtonElement,
  ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant; size?: Size; loading?: boolean }
>(function Button(
  { variant = "primary", size = "md", loading = false, className = "", children, ...props },
  ref
) {
  return (
    <button
      ref={ref}
      aria-busy={loading || undefined}
      className={buttonClass(variant, size, className)}
      {...props}
    >
      {loading && (
        <span
          aria-hidden
          className="size-4 animate-spin rounded-pill border-2 border-current border-t-transparent"
        />
      )}
      {children}
    </button>
  );
});

export function ButtonLink({
  href,
  variant = "primary",
  size = "md",
  className = "",
  children,
  ...props
}: AnchorHTMLAttributes<HTMLAnchorElement> & { href: string; variant?: Variant; size?: Size }) {
  return (
    <Link href={href} className={buttonClass(variant, size, className)} {...props}>
      {children}
    </Link>
  );
}
