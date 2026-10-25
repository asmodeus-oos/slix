import type { ReactNode } from "react";
import { Check, X } from "@/components/icon";

/* Badge — pill chip. Status is never color-only: tone + dot/slot + label.   */

type Tone = "accent" | "ok" | "warn" | "danger" | "neutral";

const tones: Record<Tone, string> = {
  accent: "bg-accent-soft text-accent",
  ok: "bg-ok-soft text-ok",
  warn: "bg-warn-soft text-warn",
  danger: "bg-danger-soft text-danger",
  neutral: "bg-card-muted text-ink-soft",
};

export function Badge({
  tone = "neutral",
  dot = true,
  className = "",
  children,
}: {
  tone?: Tone;
  dot?: boolean;
  className?: string;
  children: ReactNode;
}) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-pill px-2.5 py-1 text-xs font-semibold ${tones[tone]} ${className}`}
    >
      {dot && <span aria-hidden className="size-1.5 rounded-pill bg-current opacity-80" />}
      {children}
    </span>
  );
}

export function BadgeIcon({
  tone = "ok",
  className = "",
  children,
}: {
  tone?: Tone;
  className?: string;
  children: ReactNode;
}) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-pill px-2.5 py-1 text-xs font-semibold ${tones[tone]} ${className}`}
    >
      <Check className="size-3.5" aria-hidden />
      {children}
    </span>
  );
}

export function BadgeX({ className = "", children }: { className?: string; children: ReactNode }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-pill bg-danger-soft px-2.5 py-1 text-xs font-semibold text-danger ${className}`}
    >
      <X className="size-3.5" aria-hidden />
      {children}
    </span>
  );
}
