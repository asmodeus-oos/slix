import type { ReactNode } from "react";
import { Tile } from "@/components/ui/tile";
import { Badge } from "@/components/ui/badge";

/* SfPageHero — tinted bento hero with the page's single h1.
   Used by every storefront page wrapper (PAGE-002…022).                   */

export function SfPageHero({
  eyebrow,
  title,
  intro,
  badge,
  tint = "sand",
  children,
}: {
  eyebrow?: string;
  title: ReactNode;
  intro?: ReactNode;
  badge?: { tone: "ok" | "accent" | "warn" | "danger" | "neutral"; label: string };
  tint?: "sand" | "sage" | "sky" | "blush" | "butter" | "card";
  children?: ReactNode;
}) {
  return (
    <Tile tint={tint} className="p-7 md:p-10">
      {badge && (
        <Badge tone={badge.tone} className="mb-5">
          {badge.label}
        </Badge>
      )}
      {eyebrow && (
        <p className="mb-2 text-2xs font-semibold tracking-widest text-ink-faint uppercase">{eyebrow}</p>
      )}
      <h1 className="max-w-2xl font-display text-3xl font-bold leading-[1.12] tracking-tight text-ink md:text-5xl">
        {title}
      </h1>
      {intro && (
        <div className="mt-4 max-w-xl text-base leading-relaxed text-ink-soft">{intro}</div>
      )}
      {children}
    </Tile>
  );
}
