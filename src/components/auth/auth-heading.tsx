import type { ReactNode } from "react";

/* AuAuthHeading — eyebrow + the page's single h1 + supporting copy. */

export function AuAuthHeading({
  eyebrow,
  title,
  sub,
  className = "",
}: {
  eyebrow?: string;
  title: ReactNode;
  sub?: string;
  className?: string;
}) {
  return (
    <header className={className}>
      {eyebrow && (
        <p className="mb-1 text-2xs font-semibold tracking-widest text-ink-faint uppercase">{eyebrow}</p>
      )}
      <h1 className="font-display text-3xl font-bold tracking-tight text-ink md:text-4xl">{title}</h1>
      {sub && <p className="mt-3 max-w-md text-sm leading-relaxed text-ink-soft">{sub}</p>}
    </header>
  );
}
