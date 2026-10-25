/* PAGE-055 shell part — AccountHeader (server): greeting + tier chip.   */

import { Badge } from "@/components/ui/badge";

export function AcHeader() {
  return (
    <header className="flex flex-wrap items-end justify-between gap-4">
      <div>
        <p className="text-2xs font-semibold tracking-widest text-ink-faint uppercase">
          Your Slix account
        </p>
        <p className="mt-1 font-display text-2xl font-bold tracking-tight text-ink md:text-3xl">
          Welcome back, Nova
        </p>
        <p className="mt-1 text-sm text-ink-soft">
          Member since 2023 · <span className="tnum">42</span> top-ups delivered
        </p>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <Badge tone="warn">Gold tier</Badge>
        <Badge tone="ok">Verified</Badge>
      </div>
    </header>
  );
}
