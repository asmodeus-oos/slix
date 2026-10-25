import type { ReactNode } from "react";
import { Zap, ShieldCheck } from "@/components/icon";

/* AcAuthShell — shared furniture for the zero-trust perimeter screens
   (PAGE-083…088). Standalone: no AdminShell, no StoreHeader — the admin
   topbar comes from the layout chrome; these strips sit inside the page. */

export function AcAuthStrip({ verification }: { verification: string }) {
  return (
    <div className="border-b border-line bg-card-muted">
      <div className="mx-auto flex max-w-5xl flex-wrap items-center gap-x-3 gap-y-1 px-4 py-2.5 text-xs text-ink-soft">
        <span className="flex items-center gap-1.5 font-semibold text-ink">
          <Zap className="size-3.5 text-accent" aria-hidden />
          Slix Ops · secure area
        </span>
        <span className="rounded-pill bg-warn-soft px-2.5 py-0.5 text-2xs font-semibold text-warn">
          Zero-trust perimeter
        </span>
        <span className="ms-auto flex items-center gap-1.5">
          <ShieldCheck className="size-3.5 text-ok" aria-hidden />
          {verification}
        </span>
      </div>
    </div>
  );
}

export function AcAuthSplit({ aside, children }: { aside: ReactNode; children: ReactNode }) {
  return (
    <div className="mx-auto grid min-h-[calc(100dvh-15rem)] max-w-5xl items-center gap-4 px-4 py-8 md:gap-6 lg:grid-cols-2">
      <div className="space-y-4">{aside}</div>
      <div className="rounded-tile bg-card p-6 shadow-tile md:p-8">{children}</div>
    </div>
  );
}
