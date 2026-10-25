"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Check, Refresh, ShieldCheck } from "@/components/icon";

/* AcAuthRotate — PAGE-087: forced 90-day rotation flow. Checklist pips
   fill as each gate completes; hardware re-attestation unblocks only
   after password + history + breach scan are green.                   */

interface Gate {
  id: string;
  title: string;
  body: string;
}

const GATES: Gate[] = [
  {
    id: "pw",
    title: "New perimeter password",
    body: "12+ characters, argon2id-hashed at rest. Never reused: the brained history bars your last 12 passwords.",
  },
  {
    id: "history",
    title: "Non-reuse clearance",
    body: "Checked offline against your credential history. Matches within the last 12 rotations are rejected before hashing.",
  },
  {
    id: "breach",
    title: "Breach corpus scan",
    body: "Compared against a 2.4 B-entry breach index. Anything seen in the wild is refused with rotation credit forfeited.",
  },
  {
    id: "attest",
    title: "Hardware token re-attestation",
    body: "Present your FIDO2 key to rebind the new credential hash. This step cannot be skipped or delegated.",
  },
];

export function AcAuthRotate() {
  const [done, setDone] = useState<string[]>([]);

  function complete(id: string) {
    setDone((cur) => (cur.includes(id) ? cur : [...cur, id]));
  }

  const pipsDone = done.length;
  const all = pipsDone === GATES.length;

  return (
    <div className="space-y-5">
      <div>
        <div className="flex items-center gap-2">
          <Refresh className="size-5 text-accent" aria-hidden />
          <h1 className="font-display text-xl font-bold tracking-tight text-ink md:text-2xl">
            Rotation in progress
          </h1>
        </div>
        <p className="mt-1 text-sm text-ink-soft">
          90-day policy window expires in <span className="tnum font-semibold text-ink">6 days</span>.
          The console locks read/write access until every gate is green.
        </p>
      </div>

      <div>
        <div className="mb-1.5 flex items-center justify-between text-2xs font-semibold text-ink-faint">
          <span>Rotation progress</span>
          <span className="tnum">{pipsDone}/{GATES.length} gates</span>
        </div>
        <div className="flex gap-1" aria-hidden>
          {GATES.map((g) => (
            <span
              key={g.id}
              className={`h-1.5 flex-1 rounded-pill transition-colors duration-200 ${done.includes(g.id) ? "bg-ok" : "bg-line"}`}
            />
          ))}
        </div>
        <p className="sr-only" aria-live="polite">
          {pipsDone} of {GATES.length} rotation gates complete.
        </p>
      </div>

      <ol className="space-y-3">
        {GATES.map((g, i) => {
          const isDone = done.includes(g.id);
          const locked = i > 0 && !done.includes(GATES[i - 1].id);
          return (
            <li
              key={g.id}
              className={`rounded-tile-md border p-4 transition-colors ${
                isDone ? "border-ok/40 bg-ok-soft" : locked ? "border-line bg-card-muted opacity-70" : "border-line bg-card"
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="flex items-center gap-2 text-[13px] font-semibold text-ink">
                    <span className="tnum flex size-5 items-center justify-center rounded-pill bg-card-muted text-2xs font-bold text-ink-soft">
                      {isDone ? <Check className="size-3" aria-hidden /> : i + 1}
                    </span>
                    {g.title}
                  </p>
                  <p className="mt-1 ps-7 text-2xs text-ink-soft">{g.body}</p>
                </div>
                {isDone ? (
                  <span className="flex shrink-0 items-center gap-1 rounded-pill px-2.5 py-1 text-2xs font-semibold text-ok">
                    <span aria-hidden className="size-1.5 rounded-pill bg-current" /> cleared
                  </span>
                ) : locked ? (
                  <span className="shrink-0 text-2xs font-semibold text-ink-faint">waiting</span>
                ) : (
                  <Button size="sm" variant="secondary" onClick={() => complete(g.id)}>
                    {g.id === "pw" ? "Open form" : g.id === "attest" ? "Attest key" : "Run check"}
                  </Button>
                )}
              </div>
              {g.id === "pw" && !isDone && !locked && (
                <div className="mt-3 ps-7">
                  <label htmlFor="rot-pw" className="text-2xs font-medium text-ink-soft">
                    New password
                  </label>
                  <input
                    id="rot-pw"
                    type="password"
                    placeholder="perimeter-grade secret"
                    autoComplete="new-password"
                    className="h-11 w-full cursor-text rounded-tile-md border border-line bg-card px-3.5 text-[13px] text-ink placeholder:text-ink-faint"
                  />
                </div>
              )}
              {isDone && g.id === "pw" && (
                <p className="mt-2 ps-7 text-2xs text-ok">
                  Credential re-posted · last 12 hashes invalidated in the history table.
                </p>
              )}
            </li>
          );
        })}
      </ol>

      {all ? (
        <div role="status" className="rounded-tile-md bg-ok-soft px-4 py-3 text-xs text-ok">
          <p className="flex items-center gap-1.5 font-semibold">
            <ShieldCheck className="size-3.5" aria-hidden /> Rotation complete — next window in 90 days
          </p>
          <a href="/admin/catalog" className="mt-1 inline-flex cursor-pointer font-semibold text-accent">
            Return to the console →
          </a>
        </div>
      ) : (
        <Button variant="accent" size="lg" disabled className="w-full">
          Finish rotation — {GATES.length - pipsDone} gates remaining
        </Button>
      )}

      <p className="border-t border-line pt-4 text-2xs text-ink-faint">
        Skipping a rotation freezes catalog writes and payout approvals until the cycle closes —
        finance reports read-only during the block.
      </p>
    </div>
  );
}
