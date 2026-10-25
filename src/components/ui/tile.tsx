import type { ElementType, ReactNode } from "react";

/* Bento Tile — the core card of the Warm Bento system (docs/DESIGN.md).
   Tints map to the KVIST pastels; hover lift only on pointer devices.     */

type Tint = "sand" | "sage" | "sky" | "blush" | "butter" | "card" | "card-muted" | "muted" | "warn" | "danger";

const tints: Record<Tint, string> = {
  sand: "bg-sand",
  sage: "bg-sage",
  sky: "bg-sky",
  blush: "bg-blush",
  butter: "bg-butter",
  card: "bg-card",
  "card-muted": "bg-card-muted",
  muted: "bg-card-muted",
  warn: "bg-warn-soft",
  danger: "bg-danger-soft",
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
    <Tag className={`rounded-tile shadow-tile ${tints[tint]} ${className}`} {...rest}>
      {children}
    </Tag>
  );
}
