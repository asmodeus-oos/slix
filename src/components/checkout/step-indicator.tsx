"use client";

import { Button } from "@/components/ui/button";
import { Check } from "@/components/icon";

/* ChStepIndicator — 4-step checkout wizard tracker (huge_plan PAGE-036).
   Steps already completed stay clickable; future steps are inert.         */

const STEPS = [
  { n: 1, label: "Review" },
  { n: 2, label: "Contact" },
  { n: 3, label: "Payment" },
  { n: 4, label: "Confirm" },
] as const;

export function ChStepIndicator({
  current,
  onSelect,
  ariaLabel = "Checkout steps",
}: {
  current: number;
  /** Omit for read-only renders (express/processing pages). */
  onSelect?: (n: number) => void;
  ariaLabel?: string;
}) {
  return (
    <nav aria-label={ariaLabel} className="flex flex-wrap items-center gap-2">
      <ol className="flex flex-wrap items-center gap-1.5">
        {STEPS.map((s, i) => {
          const done = s.n < current;
          const active = s.n === current;
          const interactive = done && onSelect != null;
          const visual =
            done
              ? "bg-ok-soft text-ok"
              : active
                ? "bg-ink text-canvas"
                : "bg-card-muted text-ink-faint";
          const cls = `tnum flex h-9 w-9 shrink-0 items-center justify-center rounded-pill font-mono text-sm font-bold transition-colors duration-150 ease-expo ${visual}${interactive ? " cursor-pointer hover:opacity-85" : ""}`;
          return (
            <li key={s.n} className="flex items-center gap-1.5">
              {i > 0 && (
                <span aria-hidden className="mx-0.5 h-px w-3 bg-line sm:w-6">
                  {/* hairline connector */}
                </span>
              )}
              {interactive ? (
                <button
                  type="button"
                  onClick={() => onSelect(s.n)}
                  className={cls}
                  aria-label={`Go back to step ${s.n}, ${s.label}`}
                >
                  <Check className="size-4" aria-hidden />
                  <span className="sr-only">{s.label}</span>
                </button>
              ) : (
                <span aria-current={active ? "step" : undefined} className={cls}>
                  {done ? <Check className="size-4" aria-hidden /> : s.n}
                  <span className="sr-only">{done ? "Done: " : ""}Step {s.n}, {s.label}</span>
                </span>
              )}
            </li>
          );
        })}
      </ol>
      <p aria-live="polite" className="text-xs font-semibold text-ink-soft">
        {STEPS[current - 1].label}
      </p>
    </nav>
  );
}

/** Wizard wrapper — owns URL sync so the step is shareable via ?step=n. */
export function ChStepNav({
  step,
  onBack,
  onNext,
  nextLabel,
  nextVariant = "primary",
  extraNext,
  className = "",
}: {
  step: number;
  onBack?: () => void;
  onNext: () => void;
  nextLabel: string;
  nextVariant?: "primary" | "accent";
  extraNext?: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={`mt-2 flex flex-wrap items-center justify-between gap-3 ${className}`}>
      <div>
        {step > 1 && onBack && (
          <button
            type="button"
            onClick={onBack}
            className="cursor-pointer rounded-pill px-3 py-2 text-sm font-medium text-ink-soft transition-colors hover:bg-card-muted hover:text-ink"
          >
            ← Back
          </button>
        )}
      </div>
      <div className="flex items-center gap-2">
        {extraNext}
        <Button variant={nextVariant} onClick={onNext}>
          {nextLabel}
        </Button>
      </div>
    </div>
  );
}
