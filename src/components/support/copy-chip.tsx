"use client";

import { useEffect, useRef, useState } from "react";
import { Copy, Check } from "@/components/icon";

/* Copy-to-clipboard chip used on ticket resolution + CSAT links (PAGE-075). */

export function SpCopyChip({ value, label, className = "" }: { value: string; label: string; className?: string }) {
  const [copied, setCopied] = useState(false);
  const timer = useRef<number | undefined>(undefined);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(value);
    } catch {
      /* clipboard unavailable — still flip the label as demo feedback */
    }
    setCopied(true);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setCopied(false), 1600);
  };

  return (
    <button
      type="button"
      onClick={copy}
      className={`inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-pill bg-card-muted px-4 py-2.5 text-xs font-semibold text-ink-soft transition-colors duration-150 ease-expo hover:bg-card hover:text-ink ${className}`}
    >
      {copied ? <Check className="size-3.5 text-ok" aria-hidden /> : <Copy className="size-3.5" aria-hidden />}
      {copied ? "Copied" : label}
    </button>
  );
}
