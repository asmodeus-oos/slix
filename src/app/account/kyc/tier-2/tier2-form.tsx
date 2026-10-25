"use client";

import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { buttonClass } from "@/components/ui/button";
import { AuAlert } from "@/components/auth/alert";
import { AuDocUpload } from "@/components/auth/doc-upload";
import { AuLivenessDemo } from "./liveness-demo";

/* Tier 2 form — three document uploads + liveness stub + AML declaration
   checkbox, then a state machine down to "Under review". Simple
   ready-gating: docs ready when all three pickers report status via
   DOM ids? No — track readiness with a lightweight registrar instead.   */

type UploadKey = "id-front" | "id-back" | "proof";
const UPLOAD_KEYS: UploadKey[] = ["id-front", "id-back", "proof"];
const UPLOAD_META: Record<UploadKey, { label: string; hint: string }> = {
  "id-front": {
    label: "Government ID — front / personal page",
    hint: "Passport, ID card or driver's license. Every text line and all four corners visible.",
  },
  "id-back": {
    label: "Government ID — back",
    hint: "Skip for passports without one — leave this blank and note it in the declaration.",
  },
  proof: {
    label: "Proof of address",
    hint: "Utility bill, bank statement or tenancy contract dated within the last three months.",
  },
};

export function AuTier2Form() {
  const [ready, setReady] = useState<Record<UploadKey, boolean>>({
    "id-front": false,
    "id-back": false,
    proof: false,
  });
  const [docsDone, setDocsDone] = useState(false);
  const [livenessDone, setLivenessDone] = useState(false);
  const [amlAgreed, setAmlAgreed] = useState(false);
  const [submit, setSubmit] = useState<"idle" | "submitting" | "success">("idle");

  function docsAreReady(next: Record<UploadKey, boolean>): boolean {
    return next["id-front"] && next.proof; // back is skippable (passport story)
  }

  function stageSubmit() {
    setSubmit("submitting");
    window.setTimeout(() => setSubmit("success"), 900);
  }

  if (submit === "success") {
    return (
      <div className="space-y-4">
        <AuAlert tone="ok" title="Under review — expect a decision in 1–3 business days">
          {"Documents, the liveness token and your AML declaration arrived in the compliance queue. You will keep full Tier 1 access meanwhile; Tier 2 limits switch on exactly when approval lands."}
        </AuAlert>
        <p role="status" className="text-2xs leading-relaxed text-ink-faint">
          {"Demo: nothing left the page. In production the uploads stream straight into encrypted storage with compliance-only access."}
        </p>
        <button type="button" onClick={() => setSubmit("idle")} className={buttonClass("secondary", "sm")}>
          Reset the demo
        </button>
      </div>
    );
  }

  if (docsDone && livenessDone && amlAgreed) {
    return (
      <div className="rounded-tile-md border border-line bg-card-muted p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Badge tone="ok">Documents attached</Badge>
            <Badge tone="ok">Liveness recorded</Badge>
          </div>
          <p className="text-2xs text-ink-faint">aml declaration on record</p>
        </div>
        <button
          type="button"
          onClick={stageSubmit}
          disabled={submit === "submitting"}
          aria-busy={submit === "submitting" || undefined}
          className={`${buttonClass("primary", "lg")} mt-4 w-full`}
        >
          {submit === "submitting" && (
            <span aria-hidden className="size-4 animate-spin rounded-pill border-2 border-current border-t-transparent" />
          )}
          {submit === "submitting" ? "Submitting for review…" : "Submit everything for review"}
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {!docsDone ? (
        <section aria-labelledby="au-t2-docs" className="rounded-tile-md border border-line bg-card-muted p-4 md:p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p id="au-t2-docs" className="tnum text-2xs font-bold tracking-widest text-ink-faint uppercase">
              Step 1 · Documents
            </p>
            <Badge tone={docsAreReady(ready) ? "ok" : "warn"}>
              {docsAreReady(ready) ? "Ready" : "2 of 3 required"}
            </Badge>
          </div>
          <div className="mt-4 space-y-5">
            {UPLOAD_KEYS.map((k) => (
              <div key={k} className="flex items-start gap-3">
                <span
                  aria-hidden
                  className={`mt-1 flex size-6 shrink-0 items-center justify-center rounded-tile-md text-xs font-bold ${
                    ready[k] ? "bg-ok-soft text-ok" : "bg-card text-ink-faint"
                  }`}
                >
                  {ready[k] ? "✓" : "○"}
                </span>
                <div className="min-w-0 flex-1">
                  <AuDocUpload
                    id={`au-t2-${k}`}
                    label={UPLOAD_META[k].label}
                    hint={UPLOAD_META[k].hint}
                    required
                  />
                  <button
                    type="button"
                    onClick={() => {
                      const next = { ...ready, [k]: true };
                      setReady(next);
                      if (docsAreReady(next)) setDocsDone(true);
                    }}
                    className="mt-1 text-2xs font-semibold text-accent underline-offset-2 hover:underline"
                    aria-label={`Mark ${UPLOAD_META[k].label} as staged (demo shortcut)`}
                  >
                    Stage this document (demo)
                  </button>
                </div>
              </div>
            ))}
          </div>
          {docsAreReady(ready) && (
            <button
              type="button"
              onClick={() => setDocsDone(true)}
              className={`${buttonClass("primary", "md")} mt-4`}
            >
              Documents look good — continue
            </button>
          )}
        </section>
      ) : null}

      {!docsDone ? null : !livenessDone ? (
        <section aria-labelledby="au-t2-live" className="rounded-tile-md border border-line bg-card-muted p-4 md:p-5">
          <p id="au-t2-live" className="tnum text-2xs font-bold tracking-widest text-ink-faint uppercase">
            Step 2 · Facial liveness
          </p>
          <AuLivenessDemo onDone={() => setLivenessDone(true)} className="mt-3" />
        </section>
      ) : (
        <section aria-labelledby="au-t2-aml" className="rounded-tile-md border border-line bg-card-muted p-4 md:p-5">
          <p id="au-t2-aml" className="tnum text-2xs font-bold tracking-widest text-ink-faint uppercase">
            Step 3 · Anti-money-laundering declaration
          </p>
          <p className="mt-3 text-sm leading-relaxed text-ink-soft">
            {"Declare the source of funds honestly — payroll, business income, savings. Anything pent illegal gets refused, and a refusal here is safer than a frozen wallet later."}
          </p>
          <label className="mt-4 flex cursor-pointer select-none items-start gap-2.5 text-sm text-ink-soft">
            <input
              type="checkbox"
              checked={amlAgreed}
              onChange={(e) => setAmlAgreed(e.target.checked)}
              className="mt-0.5 size-5 shrink-0 cursor-pointer accent-accent"
            />
            <span>
              My funds come from lawful sources and the documents shown belong to me. I accept that
              Slix reviews this data under anti-money-laundering rules — five-year retention,
              compliance-only access.
            </span>
          </label>
          <button
            type="button"
            onClick={stageSubmit}
            disabled={!amlAgreed || submit === "submitting"}
            aria-busy={submit === "submitting" || undefined}
            className={`${buttonClass("primary", "lg")} mt-4`}
          >
            {submit === "submitting" && (
              <span aria-hidden className="size-4 animate-spin rounded-pill border-2 border-current border-t-transparent" />
            )}
            {submit === "submitting" ? "Submitting for review…" : "Submit everything for review"}
          </button>
        </section>
      )}

      {/* Status trail */}
      <p className="text-2xs text-ink-faint" aria-label="Flow progress">
        {"Documents "}{docsDone ? "attached" : "queued"}{" · liveness "}{livenessDone ? "recorded" : docsDone ? "next up" : "locked"}{" · AML declaration "}{amlAgreed ? "signed" : "waiting"}
      </p>
    </div>
  );
}
