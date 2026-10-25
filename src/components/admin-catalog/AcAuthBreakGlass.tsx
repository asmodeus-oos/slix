"use client";

import { useEffect, useState } from "react";
import { Input, Textarea } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Flame, Check, Quote } from "@/components/icon";

/* AcAuthBreakGlass — PAGE-086: dual-control emergency access. Requires
   2 of 3 officer keys armed + a justification of 40+ chars; the granted
   session self-destructs after 15 minutes (live countdown below).      */

interface Officer {
  id: string;
  name: string;
  role: string;
}

const OFFICERS: Officer[] = [
  { id: "o1", name: "R. Lindqvist", role: "CTO · key shard A" },
  { id: "o2", name: "A. Okonkwo", role: "COO · key shard B" },
  { id: "o3", name: "M. Duarte", role: "Head of Risk · key shard C" },
];

const SESSION_S = 15 * 60;

export function AcAuthBreakGlass() {
  const [armed, setArmed] = useState<string[]>([]);
  const [justification, setJustification] = useState("");
  const [granted, setGranted] = useState(false);
  const [timeLeft, setTimeLeft] = useState(SESSION_S);

  useEffect(() => {
    if (!granted) return;
    const t = setInterval(() => setTimeLeft((s) => Math.max(0, s - 1)), 1000);
    return () => clearInterval(t);
  }, [granted]);

  const mmss = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
  const ready = armed.length >= 2 && justification.trim().length >= 40;

  function toggleOfficer(id: string) {
    setArmed((cur) => (cur.includes(id) ? cur.filter((x) => x !== id) : [...cur, id]));
  }

  return (
    <div className="space-y-5">
      <div>
        <div className="flex items-center gap-2">
          <Flame className="size-5 text-danger" aria-hidden />
          <h1 className="font-display text-xl font-bold tracking-tight text-ink md:text-2xl">
            Break-glass emergency access
          </h1>
        </div>
        <p className="mt-1 text-sm text-ink-soft">
          Identity provider or KMS outage? Two of three officer key shards open a 15-minute
          all-access session — nothing more.
        </p>
      </div>

      <div role="alert" className="rounded-tile-md bg-danger-soft px-4 py-3">
        <p className="text-xs font-semibold text-danger">
          Break-glass sessions are extraordinary events
        </p>
        <ul className="mt-1 list-disc space-y-0.5 ps-4 text-2xs text-ink-soft">
          <li>Every action is two-key signed and mirrored to the offline audit vault.</li>
          <li>Sessions cannot be extended — re-justify instead of working through a timeout.</li>
          <li>Post-incident review is automatic; usage outside the declared outage voids the terms.</li>
        </ul>
      </div>

      {!granted ? (
        <>
          <fieldset>
            <legend className="mb-2 text-sm font-medium text-ink-soft">
              Arm officer keys{" "}
              <span className="tnum font-semibold text-ink">{armed.length}/3</span>
              <span className="ms-2 rounded-pill bg-warn-soft px-2 py-0.5 text-2xs font-semibold text-warn">
                quorum 2 of 3
              </span>
            </legend>
            <div className="space-y-2">
              {OFFICERS.map((o) => (
                <button
                  type="button"
                  key={o.id}
                  onClick={() => toggleOfficer(o.id)}
                  aria-pressed={armed.includes(o.id)}
                  className={`flex w-full cursor-pointer items-center justify-between gap-3 rounded-tile-md border px-4 py-3 text-start text-[13px] transition-colors ${
                    armed.includes(o.id)
                      ? "border-accent bg-accent-soft"
                      : "border-line bg-card hover:bg-card-muted"
                  }`}
                >
                  <span>
                    <span className="font-semibold text-ink">{o.name}</span>
                    <span className="block text-2xs text-ink-faint">{o.role}</span>
                  </span>
                  <span
                    className={`flex items-center gap-1 text-2xs font-semibold ${
                      armed.includes(o.id) ? "text-accent" : "text-ink-faint"
                    }`}
                  >
                    <span aria-hidden className={`size-1.5 rounded-pill ${armed.includes(o.id) ? "bg-accent" : "bg-line"}`} />
                    {armed.includes(o.id) ? "key armed" : "arm key"}
                  </span>
                </button>
              ))}
            </div>
          </fieldset>

          <Textarea
            id="bg-justification"
            label="Incident justification"
            placeholder="e.g. orders stuck in 'paid' — KMS unreachable since 13:20 UTC; need manual failover before …"
            value={justification}
            onChange={(e) => setJustification(e.target.value)}
            error={
              justification.length > 0 && justification.trim().length < 40
                ? `${40 - justification.trim().length} more characters — state the outage, scope and blast radius.`
                : undefined
            }
          />
          <p className="tnum text-2xs text-ink-faint">
            {justification.trim().length}/40 minimum · pasted into the immutable advisory ticket
          </p>

          <Button
            variant="danger"
            size="lg"
            disabled={!ready}
            onClick={() => {
              /* Timer reset lives on the click that grants access —
                 event-driven, not an effect watcher. */
              setTimeLeft(SESSION_S);
              setGranted(true);
            }}
            className="w-full"
          >
            Open 15-minute emergency session
          </Button>
          {!ready && (
            <p className="text-2xs text-ink-faint">
              Both officer keys and a full justification are required before the circuit energizes.
            </p>
          )}
        </>
      ) : (
        <div className="space-y-4">
          <div className="rounded-tile-md bg-warn-soft px-4 py-3">
            <p className="tnum flex items-center gap-1.5 font-display text-lg font-bold text-warn">
              <Quote className="size-4" aria-hidden /> Session window: {mmss(timeLeft)} remaining
            </p>
            <p className="mt-1 text-2xs text-ink-soft">
              Granted {granted ? "just now" : ""} · signed by {armed.length} officers · auto-locks at
              zero with in-flight state preserved.
            </p>
          </div>
          <div role="status" className="rounded-tile-md bg-ok-soft px-4 py-3 text-xs text-ok">
            <p className="flex items-center gap-1.5 font-semibold">
              <Check className="size-3.5" aria-hidden /> Emergency lane live — console unlocked
            </p>
            <a href="/admin/catalog" className="mt-1 inline-flex cursor-pointer font-semibold text-accent">
              Enter Slix Ops (audited emergency lane) →
            </a>
          </div>
          <Input
            id="bg-confirm"
            label="Second conscience check"
            hint="Type OPERATOR-<initials> to confirm you are the human holding the wheel during this window."
            placeholder="OPERATOR-RL"
          />
        </div>
      )}
    </div>
  );
}
