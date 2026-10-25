"use client";

import { ChangeEvent, useState } from "react";
import { ArrowDown, X } from "@/components/icon";

/* File attachment row — client-only file picker + removable chips.
   Demo surface: file contents stay in the browser; only names are shown. */

export function SpAttachmentField({ id, label = "Add screenshots" }: { id: string; label?: string }) {
  const [names, setNames] = useState<string[]>([]);

  const onPick = (e: ChangeEvent<HTMLInputElement>) => {
    const picked = Array.from(e.target.files ?? []).map((f) => f.name);
    setNames((prev) => [...prev, ...picked].slice(0, 5));
    e.target.value = "";
  };

  return (
    <div className="flex flex-col gap-2">
      <label
        htmlFor={id}
        className="inline-flex h-11 cursor-pointer items-center gap-2 self-start rounded-pill border border-line bg-card px-4 text-xs font-semibold text-ink transition-shadow hover:shadow-tile"
      >
        <ArrowDown className="size-3.5 text-accent" aria-hidden />
        {label}
        <input id={id} type="file" multiple accept="image/*,.pdf" onChange={onPick} className="sr-only" />
      </label>
      {names.length > 0 && (
        <ul className="flex flex-wrap gap-2">
          {names.map((n, i) => (
            <li key={`${n}-${i}`}>
              <span className="flex items-center gap-2 rounded-pill bg-accent-soft px-3 py-1.5 text-xs font-medium text-accent">
                <span className="max-w-52 truncate">{n}</span>
                <button
                  type="button"
                  onClick={() => setNames((prev) => prev.filter((_, j) => j !== i))}
                  className="flex size-5 cursor-pointer items-center justify-center rounded-pill transition-colors hover:bg-card"
                  aria-label={`Remove attachment ${n}`}
                >
                  <X className="size-3" aria-hidden />
                </button>
              </span>
            </li>
          ))}
        </ul>
      )}
      <p className="text-2xs text-ink-faint">PNG/JPG or PDF, up to 5 files — screenshots speed up every ticket.</p>
    </div>
  );
}
