"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { Refresh } from "@/components/icon";

/* ChLiveHint — small auto-refresh affordance for the fulfillment HUD.
   Refreshes the server-rendered stepper (router.refresh) every 10s while
   the order is still in flight; static note once delivered.               */

export function ChLiveHint({ active }: { active: boolean }) {
  const router = useRouter();

  useEffect(() => {
    if (!active) return;
    const id = setInterval(() => router.refresh(), 10_000);
    return () => clearInterval(id);
  }, [active, router]);

  return (
    <p
      className="flex items-center gap-2 text-2xs font-medium text-ink-faint"
      role="status"
      aria-live="polite"
    >
      <Refresh className={`size-3.5 ${active ? "text-accent" : ""}`} aria-hidden />
      {active
        ? "Live updates every 10s — WebSocket-style push, no reload needed"
        : "Final state — updates paused"}
    </p>
  );
}
