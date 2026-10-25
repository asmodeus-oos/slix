"use client";

/* SfFaq — no-JS-first FAQ disclosure group (native <details>).
   Kept a leaf client component only to auto-close siblings;
   degrades to plain disclosure group without JS.                         */

import { useRef } from "react";

export function SfFaq({ items }: { items: { q: string; a: string }[] }) {
  const root = useRef<HTMLDivElement>(null);

  function closeOthers(e: React.SyntheticEvent<HTMLDetailsElement>) {
    const details = (e.currentTarget as HTMLDetailsElement).parentElement;
    if (!details || !root.current) return;
    for (const d of details.querySelectorAll("details")) {
      if (d !== e.currentTarget) d.open = false;
    }
  }

  return (
    <div ref={root} className="divide-y divide-line">
      {items.map((item) => (
        <details key={item.q} className="group not-last:mb-0" onToggle={closeOthers}>
          <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-4 text-start text-sm font-semibold text-ink [&::-webkit-details-marker]:hidden">
            {item.q}
            <span
              aria-hidden
              className="flex size-7 shrink-0 items-center justify-center rounded-pill border border-line text-ink-faint transition-transform duration-200 ease-expo group-open:rotate-90"
            >
              <svg viewBox="0 0 24 24" className="size-3.5" fill="none" stroke="currentColor" strokeWidth={2}>
                <path d="m9 6 6 6-6 6" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </span>
          </summary>
          <p className="pb-4 text-sm leading-relaxed text-ink-soft">{item.a}</p>
        </details>
      ))}
    </div>
  );
}
