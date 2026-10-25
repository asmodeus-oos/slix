import type { ReactNode } from "react";
import { ShieldCheck, Zap, Clock, Flame } from "@/components/icon";

/* AuAlert — inline status surface (DESIGN.md §4: status is never color-only).
   danger renders as role="alert" (assertive), everything else role="status". */

type Tone = "info" | "ok" | "warn" | "danger";

const toneStyles: Record<
  Tone,
  { wrap: string; slot: string; glyph: ReactNode }
> = {
  info: { wrap: "bg-accent-soft", slot: "bg-card text-accent", glyph: <Zap className="size-4" /> },
  ok: { wrap: "bg-ok-soft", slot: "bg-card text-ok", glyph: <ShieldCheck className="size-4" /> },
  warn: { wrap: "bg-warn-soft", slot: "bg-card text-warn", glyph: <Clock className="size-4" /> },
  danger: { wrap: "bg-danger-soft", slot: "bg-card text-danger", glyph: <Flame className="size-4" /> },
};

export function AuAlert({
  tone = "info",
  title,
  children,
  className = "",
  id,
}: {
  tone?: Tone;
  title?: string;
  children?: ReactNode;
  className?: string;
  id?: string;
}) {
  const t = toneStyles[tone];
  return (
    <div
      id={id}
      role={tone === "danger" ? "alert" : "status"}
      className={`flex gap-3 rounded-tile-md p-4 ${t.wrap} ${className}`}
    >
      <span aria-hidden className={`mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-tile-md ${t.slot}`}>
        {t.glyph}
      </span>
      <div className="min-w-0">
        {title && <p className="text-sm font-semibold text-ink">{title}</p>}
        {children && <p className="mt-0.5 text-sm leading-relaxed text-ink-soft">{children}</p>}
      </div>
    </div>
  );
}
