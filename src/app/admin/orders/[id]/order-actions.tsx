"use client";

/* order-actions.tsx — operator desk buttons with demo local state feedback. */

import { useState } from "react";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

export function OrderActions({
  orderId,
  status,
  supplier,
  queueHint,
}: {
  orderId: string;
  status: string;
  supplier: string;
  queueHint: string;
}) {
  const [note, setNote] = useState("");
  const [noteSaved, setNoteSaved] = useState<string | null>(null);
  const [retryState, setRetryState] = useState<"idle" | "queued" | "refused">("idle");
  const [receipt, setReceipt] = useState<"idle" | "sent">("idle");

  const refundable = status === "failed" || status === "flagged" || status === "under_review";
  const resendable = status === "delivered";
  const canRetry = ["failed", "processing", "delivering", "under_review"].includes(status);

  return (
    <div className="space-y-3">
      <Button
        size="sm"
        variant="danger"
        className="w-full"
        disabled={!canRetry || retryState === "queued"}
        onClick={() => setRetryState(canRetry ? "queued" : "refused")}
      >
        Force retry
      </Button>
      {(retryState === "queued" || retryState === "refused") && (
        <p className="text-2xs text-ink-soft">
          {retryState === "queued" ? (
            <Badge tone="ok">re-queued · {queueHint}</Badge>
          ) : (
            <span>Retry disabled for status <strong className="text-ink">{status}</strong>.</span>
          )}
        </p>
      )}

      {refundable ? (
        <Link
          href={`/admin/orders/${orderId}/refund`}
          className="tnum block rounded-tile-md border border-danger/40 bg-danger/5 px-4 py-2.5 text-center text-[13px] font-semibold text-danger transition-colors hover:bg-danger/10"
        >
          Cancel & refund → ledger-aware wizard
        </Link>
      ) : (
        <p className="rounded-tile-md bg-card-muted px-3 py-2 text-center text-2xs text-ink-faint">
          Refund wizard unlocks for failed / flagged / under-review orders.
        </p>
      )}

      <div className="flex items-center justify-between gap-2">
        <Button size="sm" variant="secondary" disabled={!resendable} onClick={() => setReceipt("sent")}>
          Resend receipt
        </Button>
        {receipt === "sent" && <Badge tone="ok">re-queued via Postmark</Badge>}
        {!resendable && receipt === "idle" && <span className="text-2xs text-ink-faint">delivered orders only</span>}
      </div>

      <div className="border-t border-line pt-2">
        <label htmlFor={`note-${orderId}`} className="text-2xs font-semibold uppercase tracking-wider text-ink-soft">
          Staff note
        </label>
        <textarea
          id={`note-${orderId}`}
          value={note}
          onChange={(e) => setNote(e.target.value)}
          rows={3}
          placeholder={`Internal note — supplier ${supplier}, approvals, context…`}
          className="mt-1 w-full rounded-tile-md border border-line bg-card px-3 py-2 text-[13px] text-ink placeholder:text-ink-faint focus-visible:border-accent focus-visible:outline-hidden"
        />
        <div className="mt-2 flex items-center gap-2">
          <Button
            size="sm"
            variant="secondary"
            disabled={!trim(note)}
            onClick={() => setNoteSaved(`${trim(note)} @ 2026-10-25 10:30 UTC`)}
          >
            Save note
          </Button>
          {noteSaved && <Badge tone="ok">appended · {noteSaved}</Badge>}
        </div>
      </div>
    </div>
  );
}

function trim(s: string) {
  return s.trim();
}
