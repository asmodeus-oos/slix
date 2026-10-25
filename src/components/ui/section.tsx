import type { ReactNode } from "react";
import { ArrowRight } from "@/components/icon";

/* Section header — eyebrow + display title + optional trailing action link. */

export function SectionHeader({
  eyebrow,
  title,
  action,
  actionHref,
  as: Tag = "h2",
  className = "",
}: {
  eyebrow?: string;
  title: ReactNode;
  action?: string;
  actionHref?: string;
  as?: "h2" | "h3";
  className?: string;
}) {
  return (
    <div className={`mb-4 flex items-end justify-between gap-4 ${className}`}>
      <div>
        {eyebrow && (
          <p className="mb-1 text-2xs font-semibold tracking-widest text-ink-faint uppercase">
            {eyebrow}
          </p>
        )}
        <Tag className="font-display text-xl font-bold text-ink md:text-2xl">{title}</Tag>
      </div>
      {action && actionHref && (
        <a
          href={actionHref}
          className="group inline-flex items-center gap-1 whitespace-nowrap text-sm font-semibold text-accent"
        >
          {action}
          <ArrowRight
            className="size-4 transition-transform duration-150 ease-expo group-hover:translate-x-0.5"
            aria-hidden
          />
        </a>
      )}
    </div>
  );
}
