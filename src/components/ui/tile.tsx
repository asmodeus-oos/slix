import type { ElementType, ReactNode } from "react";

/* Bento Tile — the core card of the Warm Bento system (docs/DESIGN.md).
   Tints map to the KVIST pastels; organic 28px rounded corners, dual shadow. */

export type Tint =
  | "sand"
  | "sage"
  | "sky"
  | "blush"
  | "butter"
  | "card"
  | "card-muted"
  | "muted"
  | "warn"
  | "danger";

const tints: Record<Tint, string> = {
  sand: "bg-sand text-ink",
  sage: "bg-sage text-ink",
  sky: "bg-sky text-ink",
  blush: "bg-blush text-ink",
  butter: "bg-butter text-ink",
  card: "bg-card text-ink",
  "card-muted": "bg-card-muted text-ink",
  muted: "bg-card-muted text-ink",
  warn: "bg-warn-soft text-ink",
  danger: "bg-danger-soft text-ink",
};

export function Tile({
  tint = "card",
  as: Tag = "section",
  className = "",
  children,
  ...rest
}: {
  tint?: Tint;
  as?: ElementType;
  className?: string;
  children: ReactNode;
} & React.HTMLAttributes<HTMLElement>) {
  return (
    <Tag
      className={`rounded-tile border border-line/60 shadow-tile transition-all duration-300 ease-expo ${tints[tint]} ${className}`}
      {...rest}
    >
      {children}
    </Tag>
  );
}
