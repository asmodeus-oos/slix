"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Clock, Refresh, ShieldCheck } from "@/components/icon";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { demoLines, writeLines } from "./cart-store";

/* ChRecoverActions — abandoned-cart recovery CTA (huge_plan PAGE-041):
   exclusive-discount countdown + one-tap restore into the real cart.   */

function pad(n: number) {
  return n.toString().padStart(2, "0");
}

export function ChRecoverActions({ token }: { token: string }) {
  const router = useRouter();
  const [restoring, setRestoring] = useState(false);
  const [left, setLeft] = useState({ m: 29, s: 59 });

  useEffect(() => {
    const tick = () => {
      const secondsLeft = 29 * 60 + 59 - Math.floor((Date.now() / 1000) % (29 * 60 + 60));
      setLeft({ m: Math.floor(secondsLeft / 60), s: secondsLeft % 60 });
    };
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, []);

  const restore = () => {
    setRestoring(true);
    writeLines(demoLines());
    setTimeout(() => router.push("/checkout"), 500);
  };

  return (
    <div className="flex flex-wrap items-center gap-3">
      <Badge tone="warn" className="tnum">
        <Clock className="size-3.5" aria-hidden />
        <span suppressHydrationWarning>
          RECOVER10 expires in {pad(left.m)}:{pad(left.s)}
        </span>
      </Badge>
      <Button size="lg" loading={restoring} onClick={restore}>
        <Refresh className="size-4" aria-hidden />
        Restore cart & use RECOVER10
      </Button>
      <p className="flex items-center gap-1.5 text-2xs text-ink-faint">
        <ShieldCheck className="size-3.5 text-ok" aria-hidden />
        Restoring adopts the exact saved cart (demo: 3 items) — recovery token{" "}
        <span className="font-mono text-ink-soft">{token}</span> is single-use.
      </p>
    </div>
  );
}
