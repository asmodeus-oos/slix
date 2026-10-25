"use client";

import { useState } from "react";
import { Check, Copy, Zap } from "@/components/icon";
import type { AcBulkRow, AcBulkVerdict } from "./admin-data";

/* AcBulk — PAGE-100 bulk price import: staged CSV preview, verdict chips,
   reject-error-rows gate, and export copy of the column contract.        */

const VERDICT_CHIP: Record<AcBulkVerdict, { wrap: string; label: string }> = {
  ok: { wrap: "bg-ok-soft text-ok", label: "Clean" },
  warn: { wrap: "bg-warn-soft text-warn", label: "Rule warning" },
  error: { wrap: "bg-danger-soft text-danger", label: "Rejected" },
};

export function AcBulk({
  columns,
  fileName,
  preview,
}: {
  columns: string;
  fileName: string;
  preview: AcBulkRow[];
}) {
  const [stage, setStage] = useState<"upload" | "validating" | "preview">("upload");
  const [rejectErrors, setRejectErrors] = useState(true);
  const [copied, setCopied] = useState(false);

  const counts = {
    ok: preview.filter((r) => r.verdict === "ok").length,
    warn: preview.filter((r) => r.verdict === "warn").length,
    error: preview.filter((r) => r.verdict === "error").length,
  };
  const importBlocked = counts.error > 0 && !rejectErrors;

  function validate() {
    setStage("validating");
    window.setTimeout(() => setStage("preview"), 700);
  }

  if (stage !== "preview") {
    return (
      <section aria-label="Stage a bulk file" className="rounded-tile border border-line bg-card p-5">
        <h2 className="mb-2 font-display text-sm font-bold text-ink">Stage a bulk CSV</h2>
        <p className="mb-4 max-w-lg text-xs text-ink-soft">
          Column contract <code className="rounded-pill bg-card-muted px-2 py-0.5 text-2xs">{columns}</code> — SKUs not
          present in the file are left untouched. Validation runs against the margin doors and stock-state vocabulary
          before anything touches the store.
        </p>
        {stage === "upload" ? (
          <button
            type="button"
            onClick={validate}
            className="h-11 cursor-pointer rounded-pill bg-ink px-6 text-sm font-semibold text-canvas transition-opacity hover:opacity-85"
          >
            Stage demo file · {fileName}
          </button>
        ) : (
          <p role="status" aria-busy="true" className="flex items-center gap-2 text-xs font-medium text-ink-soft">
            <span aria-hidden className="size-4 animate-spin rounded-pill border-2 border-accent border-t-transparent" />
            Validating {preview.length + 1} rows against pricing rules…
          </p>
        )}
        <button
          type="button"
          onClick={() => {
            setCopied(true);
            window.setTimeout(() => setCopied(false), 1600);
          }}
          className="ms-3 inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-pill border border-line bg-canvas px-3 text-xs font-semibold text-ink-soft transition-colors hover:bg-card"
        >
          {copied ? <Check className="size-3.5 text-ok" aria-hidden /> : <Copy className="size-3.5" aria-hidden />}
          {copied ? "Contract copied" : "Copy column contract"}
        </button>
      </section>
    );
  }

  return (
    <section aria-label="Bulk import preview" className="space-y-3">
      <div className="flex flex-wrap items-center gap-2" role="status">
        <span className="tnum rounded-pill bg-card-muted px-3 py-1.5 text-xs text-ink-soft">{fileName}</span>
        <span className="tnum rounded-pill bg-ok-soft px-3 py-1.5 text-xs font-semibold text-ok">{counts.ok} clean</span>
        <span className="tnum rounded-pill bg-warn-soft px-3 py-1.5 text-xs font-semibold text-warn">{counts.warn} rule warnings</span>
        <span className="tnum rounded-pill bg-danger-soft px-3 py-1.5 text-xs font-semibold text-danger">{counts.error} hard errors</span>
      </div>

      <div
        tabIndex={0}
        role="region"
        aria-label="Bulk preview rows"
        className="max-h-[480px] overflow-y-auto rounded-tile border border-line"
      >
        <table className="w-full border-collapse text-[13px]" style={{ minWidth: "820px" }}>
          <caption className="sr-only">Bulk import preview rows</caption>
          <thead className="sticky top-0">
            <tr className="border-b border-line bg-card-muted text-2xs font-semibold tracking-wider text-ink-faint uppercase">
              {["Line", "SKU ref", "Field", "Current", "Incoming", "Verdict", "Note"].map((h) => (
                <th key={h} scope="col" className="bg-card-muted px-4 py-2.5 text-start font-semibold whitespace-nowrap">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="tnum divide-y divide-line">
            {preview.map((r) => (
              <tr key={r.line} className={r.verdict === "error" && rejectErrors ? "opacity-55" : ""}>
                <th scope="row" className="px-4 py-3 text-start text-ink-faint">
                  {r.line}
                </th>
                <td className="px-4 py-3 font-semibold text-ink">{r.ref}</td>
                <td className="px-4 py-3 text-ink-soft">{r.field}</td>
                <td className="px-4 py-3 text-ink-faint">{r.current}</td>
                <td className="px-4 py-3 font-medium text-ink">{r.incoming}</td>
                <td className="px-4 py-3">
                  <span className={`inline-flex items-center gap-1.5 rounded-pill px-2.5 py-1 text-xs font-semibold ${VERDICT_CHIP[r.verdict].wrap}`}>
                    {VERDICT_CHIP[r.verdict].label}
                  </span>
                </td>
                <td className="px-4 py-3 text-2xs text-ink-soft">{r.note}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <label className="flex items-center gap-2 text-xs font-medium text-ink-soft">
          <input type="checkbox" checked={rejectErrors} onChange={(e) => setRejectErrors(e.target.checked)} className="size-4 accent-accent" />
          Reject error rows, import the rest
        </label>
        <button
          type="button"
          disabled={importBlocked}
          onClick={() => setStage("upload")}
          className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-pill bg-ink px-4 text-xs font-semibold text-canvas transition-opacity hover:opacity-85 disabled:cursor-not-allowed disabled:opacity-45"
        >
          <Zap className="size-3.5" aria-hidden />
          Import {rejectErrors ? counts.ok + counts.warn : counts.ok + counts.warn + counts.error} rows
        </button>
        <button
          type="button"
          onClick={() => setStage("upload")}
          className="h-9 cursor-pointer rounded-pill border border-line bg-canvas px-4 text-xs font-semibold text-ink-soft"
        >
          Stage a different file
        </button>
        <span className="text-2xs text-ink-faint">
          {importBlocked
            ? "Hard errors present — enable “reject error rows” or fix the CSV first"
            : "Dry-run guard: imports stay demo-mode until Phase 2 wires actions"}
        </span>
      </div>
    </section>
  );
}
