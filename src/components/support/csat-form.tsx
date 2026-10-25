"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { Star, Check } from "@/components/icon";
import { Textarea } from "@/components/ui/input";
import { buttonClass } from "@/components/ui/button";

/* PAGE-082 — star survey with comment. Submit stays disabled until a
   rating is chosen, then the tile morphs into a thank-you state. */

const ASPECT_OPTIONS = [
  { id: "excellent", label: "Excellent" },
  { id: "good", label: "Good" },
  { id: "fair", label: "Fair" },
  { id: "poor", label: "Poor" },
] as const;

function Stars({ value, onChange }: { value: number; onChange?: (n: number) => void }) {
  const interactive = onChange !== undefined;
  return (
    <div className="flex flex-wrap gap-1.5" role={interactive ? "radiogroup" : undefined} aria-label="Rating out of 5 stars">
      {[1, 2, 3, 4, 5].map((n) => {
        const filled = n <= value;
        const face = (
          <>
            <Star
              fill={filled ? "currentColor" : "none"}
              className={`size-5 ${filled ? "text-warn" : "text-ink-faint"}`}
            />
            <span className="sr-only">{n} of 5 stars</span>
          </>
        );
        const cls = `flex size-10 items-center justify-center rounded-tile-md transition-colors duration-150 ease-expo ${
          filled ? "bg-warn-soft" : "bg-card-muted"
        } ${interactive ? "cursor-pointer hover:bg-butter" : ""}`;
        return interactive ? (
          <button
            key={n}
            type="button"
            role="radio"
            aria-checked={value === n}
            aria-label={`${n} of 5 stars`}
            onClick={() => onChange(n)}
            className={cls}
          >
            {face}
          </button>
        ) : (
          <span key={n} className={cls}>
            {face}
          </span>
        );
      })}
    </div>
  );
}

function AspectRow({
  id,
  label,
  value,
  onSelect,
}: {
  id: string;
  label: string;
  value: string;
  onSelect: (id: string) => void;
}) {
  return (
    <fieldset className="flex flex-col gap-2">
      <legend className="text-sm font-medium text-ink-soft">{label}</legend>
      <div className="flex flex-wrap gap-2">
        {ASPECT_OPTIONS.map((o) => {
          const active = value === o.id;
          return (
            <label
              key={o.id}
              className={`flex min-h-11 cursor-pointer items-center gap-2 rounded-pill border px-4 py-2 text-xs font-semibold transition-all duration-150 ease-expo ${
                active ? "border-accent bg-accent-soft text-accent" : "border-line bg-card text-ink-soft hover:shadow-tile"
              }`}
            >
              <input
                type="radio"
                name={`csat-${id}`}
                value={o.id}
                checked={active}
                onChange={() => onSelect(o.id)}
                className="sr-only"
              />
              <span aria-hidden className={`size-1.5 rounded-pill ${active ? "bg-accent" : "bg-ink-faint opacity-60"}`} />
              {o.label}
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}

export function SpCsatForm({ ticketId }: { ticketId: string }) {
  const [rating, setRating] = useState(0);
  const [agent, setAgent] = useState<string>("excellent");
  const [speed, setSpeed] = useState<string>("good");
  const [comment, setComment] = useState("");
  const [sent, setSent] = useState(false);

  const onSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSent(true);
  };

  if (sent) {
    return (
      <div className="flex flex-col items-start gap-4">
        <span className="flex size-12 items-center justify-center rounded-tile-md bg-card">
          <Check className="size-6 text-ok" aria-hidden />
        </span>
        <p className="font-display text-2xl font-bold text-ink">Thank you!</p>
        <p className="max-w-md text-sm text-ink-soft">
          Your {rating}-star rating for ticket <span className="tnum font-semibold">{ticketId}</span> is
          logged with agent coaching notes and routed to the team lead the same day.
        </p>
        <div className="flex flex-wrap gap-2">
          <Link href="/support" className={buttonClass("primary", "md")}>
            Back to help center
          </Link>
          <span className="flex items-center gap-2 rounded-pill bg-ok-soft px-4 text-xs font-semibold text-ok">
            <Check className="size-3.5" aria-hidden />
            Survey recorded
          </span>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-6">
      <div>
        <p className="mb-2 text-sm font-semibold text-ink">How was the resolution overall?</p>
        <Stars value={rating} onChange={setRating} />
      </div>

      <div className="grid gap-5 rounded-tile-md bg-card-muted p-5 sm:grid-cols-2">
        <AspectRow id="agent" label="Agent helpfulness" value={agent} onSelect={setAgent} />
        <AspectRow id="speed" label="Resolution speed" value={speed} onSelect={setSpeed} />
      </div>

      <Textarea
        id="csat-comment"
        label="Anything to add? (optional)"
        rows={3}
        maxLength={400}
        value={comment}
        onChange={(e) => setComment(e.target.value)}
        placeholder="E.g. Rae bumped the resend inside the SLA window…"
        className="bg-card"
      />

      <div className="flex flex-wrap items-center gap-3">
        <button
          type="submit"
          disabled={rating === 0}
          className="inline-flex h-11 cursor-pointer items-center justify-center gap-2 rounded-pill bg-ink px-6 text-sm font-medium text-canvas transition-all duration-150 ease-expo hover:bg-ink/85 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-45"
        >
          Send feedback
        </button>
        {rating === 0 && (
          <p className="flex items-center gap-1.5 text-xs text-ink-faint">
            <Star className="size-3.5 text-warn" aria-hidden />
            Pick a star rating first
          </p>
        )}
      </div>
    </form>
  );
}
