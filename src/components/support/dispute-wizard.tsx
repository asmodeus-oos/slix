"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { Button, buttonClass } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Check } from "@/components/icon";
import { SpAttachmentField } from "@/components/support/attachment-field";

/* PAGE-076 / PAGE-077 — guided dispute intake.
   Four steps: type → evidence upload → summary → submit.
   kind "topup"    : delivered-but-missing currency investigation
   kind "voucher"  : invalid / already-redeemed voucher code report */

const STEPS = ["Type", "Evidence", "Summary", "Submit"] as const;

const TOPUP_TYPES = ["Not delivered at all", "Partial delivery", "Wrong pack purchased", "Refund request"] as const;
const VOUCHER_TYPES = ["Code reads invalid", "Already redeemed", "Wrong card or region"] as const;

function StepPills({ step }: { step: number }) {
  return (
    <ol className="flex flex-wrap items-center gap-2" aria-label="Form progress">
      {STEPS.map((s, i) => {
        const state = i === step ? "current" : i < step ? "done" : "todo";
        return (
          <li key={s} className="flex items-center gap-2">
            <span
              aria-current={state === "current" ? "step" : undefined}
              className={`tnum flex items-center gap-2 rounded-pill px-3 py-2 text-xs font-semibold ${
                state === "current"
                  ? "bg-ink text-canvas"
                  : state === "done"
                    ? "bg-ok-soft text-ok"
                    : "bg-card-muted text-ink-faint"
              }`}
            >
              {state === "done" ? <Check className="size-3.5" aria-hidden /> : <span aria-hidden>{i + 1}</span>}
              {s}
            </span>
            {i < STEPS.length - 1 && <span aria-hidden className="h-px w-4 bg-line" />}
          </li>
        );
      })}
    </ol>
  );
}

export function SpDisputeWizard({ kind }: { kind: "topup" | "voucher" }) {
  const [step, setStep] = useState(0);
  const [type, setType] = useState<string>(kind === "topup" ? TOPUP_TYPES[0] : VOUCHER_TYPES[0]);
  const [orderNumber, setOrderNumber] = useState("");
  const [extra, setExtra] = useState("");
  const [redeemedAt, setRedeemedAt] = useState("");
  const [disputeId, setDisputeId] = useState<string | null>(null);

  const types = kind === "topup" ? TOPUP_TYPES : VOUCHER_TYPES;

  const next = () => setStep((s) => Math.min(s + 1, 3));
  const back = () => setStep((s) => Math.max(s - 1, 0));

  const onSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (step < 3) {
      next();
      if (step === 2) next();
      return;
    }
    const id = `DP-${String(2000 + Math.floor(Math.random() * 900))}`;
    setDisputeId(id);
  };

  if (disputeId) {
    return (
      <div className="flex flex-col items-start gap-4 rounded-tile bg-sage p-8">
        <span className="flex size-12 items-center justify-center rounded-tile-md bg-card">
          <Check className="size-6 text-ok" aria-hidden />
        </span>
        <p className="font-display text-2xl font-bold text-ink">Dispute {disputeId} logged</p>
        <p className="max-w-lg text-sm text-ink-soft">
          {kind === "topup"
            ? "Your evidence bundle is queued against the distributor ledger. Balance deltas and mailbox receipts are matched automatically — most investigations close within one business day."
            : "Timestamped against the supplier batch activation records. If the batch shows the code un-redeemed, a replacement or refund lands within one business day."}
        </p>
        <div className="flex flex-wrap gap-2">
          <Link href="/support" className={buttonClass("primary", "md")}>
            Back to help center
          </Link>
          <Link href={`/support/tickets/SP-1042`} className={buttonClass("secondary", "md")}>
            See a resolved example thread
          </Link>
        </div>
      </div>
    );
  }

  const canContinue =
    step === 0 ? (kind === "topup" ? extra.length > 0 || orderNumber.length > 0 : orderNumber.length > 0) : true;

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-6">
      <StepPills step={step} />

      {step === 0 && (
        <fieldset className="flex flex-col gap-4">
          <legend className="text-sm font-semibold text-ink">What went wrong?</legend>
          <div className="flex flex-wrap gap-2">
            {types.map((t) => (
              <label
                key={t}
                className={`flex min-h-11 cursor-pointer items-center gap-2.5 rounded-pill border px-4 py-2 text-sm font-medium transition-all duration-150 ease-expo ${
                  type === t ? "border-accent bg-accent-soft text-accent" : "border-line bg-card text-ink-soft hover:shadow-tile"
                }`}
              >
                <input type="radio" name="dp-type" value={t} checked={type === t} onChange={() => setType(t)} className="sr-only" />
                <span aria-hidden className={`size-2 rounded-pill ${type === t ? "bg-accent" : "bg-ink-faint opacity-60"}`} />
                {t}
              </label>
            ))}
          </div>
          <Input
            id="dp-order"
            label="Slix order number"
            hint="Format SLX-XXXX — from your order status page."
            placeholder="SLX-4821"
            value={orderNumber}
            onChange={(e) => setOrderNumber(e.target.value)}
            required
          />
          {kind === "topup" ? (
            <Input
              id="dp-uid"
              label="In-game Player ID / UID"
              hint="From the game's profile screen — we cross-check the distributor ledger."
              placeholder="5124482"
              value={extra}
              onChange={(e) => setExtra(e.target.value)}
            />
          ) : (
            <>
              <Input
                id="dp-code-last4"
                label="Voucher code (last 4 characters only)"
                hint="Never paste a full code outside the redeem page."
                placeholder="7F2A"
                value={extra}
                onChange={(e) => setExtra(e.target.value)}
              />
              <Input
                id="dp-redeemed-at"
                label="When did you try the redeem?"
                type="datetime-local"
                hint="Timestamps are matched against supplier batch records."
                value={redeemedAt}
                onChange={(e) => setRedeemedAt(e.target.value)}
              />
            </>
          )}
        </fieldset>
      )}

      {step === 1 && (
        <fieldset className="flex flex-col gap-4">
          <legend className="text-sm font-semibold text-ink">Evidence upload</legend>
          {kind === "topup" ? (
            <p className="max-w-xl text-sm text-ink-soft">
              Attach the two key screenshots from the guide: your in-game mailbox (empty state) and the
              recharge history tab. These make the distributor match near-instant.
            </p>
          ) : (
            <p className="max-w-xl text-sm text-ink-soft">
              Attach a screenshot of the exact rejection message at the official redeem page — avoid
              retyping the code; extra failed attempts can lock it.
            </p>
          )}
          <SpAttachmentField id="dp-attachments" label="Add evidence screenshots" />
        </fieldset>
      )}

      {step === 2 && (
        <fieldset className="flex flex-col gap-4">
          <legend className="text-sm font-semibold text-ink">Summary & confirmation</legend>
          <dl className="grid gap-2 rounded-tile-md bg-card-muted p-5 text-sm sm:grid-cols-2">
            <div>
              <dt className="text-2xs font-semibold tracking-wide text-ink-faint uppercase">Case</dt>
              <dd className="font-medium text-ink">{type}</dd>
            </div>
            <div>
              <dt className="text-2xs font-semibold tracking-wide text-ink-faint uppercase">Order</dt>
              <dd className="tnum font-medium text-ink">{orderNumber || "—"}</dd>
            </div>
            <div>
              <dt className="text-2xs font-semibold tracking-wide text-ink-faint uppercase">
                {kind === "topup" ? "Player ID" : "Code (last 4)"}
              </dt>
              <dd className="tnum font-medium text-ink">{extra || "—"}</dd>
            </div>
            {kind === "voucher" && (
              <div>
                <dt className="text-2xs font-semibold tracking-wide text-ink-faint uppercase">Tried redeeming</dt>
                <dd className="tnum font-medium text-ink">{redeemedAt || "—"}</dd>
              </div>
            )}
            <div>
              <dt className="text-2xs font-semibold tracking-wide text-ink-faint uppercase">Attachments</dt>
              <dd className="font-medium text-ink">Queued with this session</dd>
            </div>
          </dl>
          <label className="flex min-h-11 cursor-pointer items-start gap-3 text-sm text-ink-soft sm:items-center">
            <input type="checkbox" required className="size-5 shrink-0 cursor-pointer accent-accent" />
            {kind === "topup"
              ? "I checked my in-game recharge history and mailbox before submitting."
              : "I understand a replacement is conditional on the supplier batch record."}
          </label>
        </fieldset>
      )}

      {step === 3 && (
        <div className="flex flex-col gap-3 rounded-tile-md bg-accent-soft p-5">
          <p className="text-sm font-semibold text-ink">Ready to submit</p>
          <p className="text-sm text-ink-soft">
            Submitting opens dispute case {`DP-XXXX`} linked to your order, starts the
            {" "}
            {kind === "topup" ? "distributor balance cross-check" : "supplier batch cross-reference"},
            and emails your evidence bundle to the investigations desk.
          </p>
          <Badge tone="accent" className="w-fit">Median close: 6 hours 40 minutes</Badge>
        </div>
      )}

      <div className="flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={back}
          disabled={step === 0}
          className="cursor-pointer rounded-pill px-4 py-2.5 text-sm font-medium text-ink-soft transition-colors hover:bg-card-muted disabled:cursor-not-allowed disabled:opacity-45"
        >
          Back
        </button>
        <Button type="submit" variant="primary" size="md" disabled={step === 0 && !canContinue}>
          {step === 3 ? "Submit dispute" : "Continue"}
        </Button>
      </div>
    </form>
  );
}
