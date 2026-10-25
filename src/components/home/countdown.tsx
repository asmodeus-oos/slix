"use client";

import { useEffect, useState } from "react";
import { Clock } from "@/components/icon";

/* Flash-deal countdown — tabular numerals, always ≥3 digits, no layout shift. */

function pad(n: number) {
  return n.toString().padStart(2, "0");
}

export function Countdown({ endsAt }: { endsAt: string }) {
  const [left, setLeft] = useState<number | null>(null);

  useEffect(() => {
    const target = new Date(endsAt).getTime();
    const tick = () => {
      setLeft(Math.max(0, target - Date.now()));
    };
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [endsAt]);

  const h = left == null ? 0 : Math.floor(left / 3_600_000);
  const m = left == null ? 0 : Math.floor((left % 3_600_000) / 60_000);
  const s = left == null ? 0 : Math.floor((left % 60_000) / 1000);

  return (
    <p className="tnum flex items-center gap-2 font-mono text-sm font-semibold text-warn" suppressHydrationWarning>
      <Clock className="size-4" aria-hidden />
      <span aria-label="Time remaining" suppressHydrationWarning>
        <span className="sr-only">Ends in </span>
        {pad(h)}:{pad(m)}:{pad(s)}
      </span>
      <span className="sr-only">until this deal expires</span>
    </p>
  );
}
