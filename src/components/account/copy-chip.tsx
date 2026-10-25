"use client";

/* AcCopyChip — code pill + 44px copy button with copied state.
   Used by referrals code, gift codes, coupon kit, export reference.      */

import { useState } from "react";
import { Check, Copy } from "@/components/icon";

export function AcCopyChip({
  value,
  label,
  className = "",
}: {
  value: string;
  label: string;
  className?: string;
}) {
  const [copied, setCopied] = useState(false);

  async function copy() {
    try {
      await navigator.clipboard.writeText(value);
    } catch {
      /* clipboard denied in this context — fallback is visual only */
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2000);
  }

  return (
    <div className={`flex items-center justify-between gap-2 rounded-tile-md border border-line bg-card px-3 py-2 ${className}`}>
      <span>
        <span aria-hidden className="block text-2xs text-ink-faint">{label}</span>
        <span className="tnum font-mono text-sm font-semibold text-ink">{value}</span>
      </span>
      <button
        type="button"
        onClick={copy}
        aria-label={`${label}: copy ${value} to clipboard`}
        className="flex size-9 cursor-pointer items-center justify-center rounded-tile-md text-ink-soft transition-colors duration-150 ease-expo hover:bg-ok-soft hover:text-ok"
      >
        {copied ? <Check className="size-4 text-ok" /> : <Copy className="size-4" />}
        <span aria-live="polite" className="sr-only">{copied ? "Copied" : ""}</span>
      </button>
    </div>
  );
}
