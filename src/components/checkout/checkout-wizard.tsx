"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Bell, Check, Shield, User, Zap } from "@/components/icon";
import { Tile } from "@/components/ui/tile";
import { Input, Textarea } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/empty-state";
import { Skeleton } from "@/components/ui/skeleton";
import { PriceTag, formatUSD } from "@/components/ui/price";
import { Button, ButtonLink } from "@/components/ui/button";
import { useCart, type CartLine } from "./cart-store";
import { ChStepIndicator, ChStepNav } from "./step-indicator";
import { ChPaymentMethodPicker, PAY_METHODS, paymentFeeCents, type PayMethod } from "./payment-method-picker";

/* ChCheckoutWizard — multi-step checkout (huge_plan PAGE-036).
   Step source of truth: ?step=1..4 (server page passes it in and this
   component keeps local state + pushes the URL via router).               */

const STEP_TOTAL = 4;

export function ChCheckoutWizard({ initialStep }: { initialStep: number }) {
  const router = useRouter();
  const [step, setStep] = useState(Math.min(Math.max(1, initialStep), STEP_TOTAL));
  const { lines, ready, totals } = useCart();

  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [smsAlerts, setSmsAlerts] = useState(true);
  const [giftNote, setGiftNote] = useState("");
  const [payMethod, setPayMethod] = useState<PayMethod>(PAY_METHODS[0]);
  const [agreeDelivery, setAgreeDelivery] = useState(false);
  const [agreeWaiver, setAgreeWaiver] = useState(false);

  const { subtotalCents } = totals;
  const feeCents = paymentFeeCents(payMethod.id, subtotalCents);
  const total = Math.max(0, subtotalCents) + (step >= 3 ? feeCents : 0);

  const goTo = (n: number) => {
    setStep(n);
    router.replace(`/checkout?step=${n}`);
  };

  const step1Valid = ready && lines.length > 0;
  const step2Valid = /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email);
  const step4Valid = agreeDelivery && agreeWaiver;

  return (
    <div className="grid gap-3 md:gap-4 lg:grid-cols-12">
      <div className="col-span-12 space-y-3 lg:col-span-8">
        <Tile tint="card" className="p-5 md:p-6">
          <ChStepIndicator current={step} onSelect={(n) => (n < step ? goTo(n) : undefined)} />

          <div className="mt-5" aria-live="polite">
            {step === 1 && <StepReview lines={ready ? lines : null} onGoTo={goTo} />}
            {step === 2 && (
              <StepContact
                email={email}
                setEmail={setEmail}
                phone={phone}
                setPhone={setPhone}
                smsAlerts={smsAlerts}
                setSmsAlerts={setSmsAlerts}
                giftNote={giftNote}
                setGiftNote={setGiftNote}
              />
            )}
            {step === 3 && (
              <StepPayment subtotalCents={subtotalCents} payMethod={payMethod} setPayMethod={setPayMethod} />
            )}
            {step === 4 && (
              <StepConfirm
                email={email}
                smsAlerts={smsAlerts}
                payMethod={payMethod}
                agreeDelivery={agreeDelivery}
                setAgreeDelivery={setAgreeDelivery}
                agreeWaiver={agreeWaiver}
                setAgreeWaiver={setAgreeWaiver}
                playerIdReview={ready ? lines.filter((l) => l.kind === "topup") : []}
              />
            )}
          </div>

          <ChStepNav
            step={step}
            onBack={() => goTo(step - 1)}
            onNext={() => {
              if (step === 1 && step1Valid) goTo(2);
              else if (step === 2 && step2Valid) goTo(3);
              else if (step === 3) goTo(4);
              else if (step === 4 && step4Valid) router.push("/checkout/processing");
            }}
            nextLabel={step === 1 ? "Continue to contact" : step === 2 ? "Continue to payment" : step === 3 ? "Review & confirm" : `Pay ${formatUSD(total, { compact: true })}`}
            extraNext={
              step === 1 && !step1Valid ? (
                <span className="text-2xs font-medium text-ink-faint">Add an item to continue</span>
              ) : step === 2 && !step2Valid ? (
                <span className="text-2xs font-medium text-ink-faint">A valid email is required</span>
              ) : step === 4 && !step4Valid ? (
                <span className="text-2xs font-medium text-ink-faint">Both consents required</span>
              ) : undefined
            }
          />
        </Tile>
      </div>

      <div className="col-span-12 lg:col-span-4 lg:sticky lg:top-24 lg:h-fit">
        <Tile tint="sand" className="p-5">
          <h2 className="mb-3 font-display text-lg font-bold text-ink">Order summary</h2>
          {!ready ? (
            <div className="space-y-2" aria-hidden>
              <Skeleton className="h-12" />
              <Skeleton className="h-12" />
            </div>
          ) : lines.length === 0 ? (
            <EmptyState
              title="Cart is empty"
              body="Head back to the store and add something to check out."
              action={<ButtonLink href="/games" variant="secondary">Browse games</ButtonLink>}
            />
          ) : (
            <>
              <ul className="mb-3 space-y-2">
                {lines.map((l) => (
                  <li key={l.id} className="flex items-center justify-between gap-2 rounded-tile-md bg-card-muted px-3 py-2.5">
                    <div className="min-w-0">
                      <p className="truncate text-xs font-semibold text-ink-faint">{l.game}</p>
                      <p className="text-sm font-semibold text-ink">
                        {l.label}
                        {l.qty > 1 && <span className="tnum text-ink-faint"> × {l.qty}</span>}
                      </p>
                    </div>
                    <PriceTag cents={l.unitPriceCents * l.qty} size="sm" />
                  </li>
                ))}
              </ul>
              <dl className="tnum space-y-1.5 border-t border-line pt-3 text-sm">
                <div className="flex justify-between">
                  <dt className="text-ink-soft">Subtotal</dt>
                  <dd className="font-medium text-ink">{formatUSD(subtotalCents, { compact: true })}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-ink-soft">{payMethod.name} fee</dt>
                  <dd className="font-medium text-ink">
                    {step >= 3 ? formatUSD(feeCents, { compact: true }) : "est. at step 3"}
                  </dd>
                </div>
                <div className="flex justify-between border-t border-line pt-1.5 text-base">
                  <dt className="font-semibold text-ink">Total</dt>
                  <dd className="font-display font-bold text-ink">{formatUSD(total, { compact: true })}</dd>
                </div>
              </dl>
              <p className="mt-3 flex items-center gap-1.5 text-2xs text-ink-faint">
                <Shield className="size-3.5 text-ok" aria-hidden />
                Funds are held in escrow until delivery is confirmed.
              </p>
            </>
          )}
        </Tile>
      </div>
    </div>
  );
}

/* ── Step 1: cart review ─────────────────────────────────────────────── */

function StepReview({ lines, onGoTo }: { lines: CartLine[] | null; onGoTo: (n: number) => void }) {
  if (!lines) {
    return (
      <div className="space-y-2" aria-hidden>
        <Skeleton className="h-16" />
        <Skeleton className="h-16" />
      </div>
    );
  }
  if (lines.length === 0) {
    return (
      <EmptyState
        title="Your cart is empty"
        body="Nothing to check out yet — add a top-up or card first."
        action={<ButtonLink href="/games" variant="secondary">Browse games</ButtonLink>}
      />
    );
  }
  return (
    <div>
      <h2 className="mb-1 font-display text-xl font-bold text-ink">Step 1 · Review your cart</h2>
      <p className="mb-4 text-sm text-ink-soft">
        Confirm items before entering contact details.
      </p>
      <ul className="space-y-2">
        {lines.map((l) => (
          <li key={l.id} className="flex items-center justify-between gap-3 rounded-tile-md bg-card-muted px-3.5 py-3">
            <div className="min-w-0">
              <p className="text-sm font-semibold text-ink">
                {l.game} — {l.label}
              </p>
              {l.kind === "topup" ? (
                <p className="tnum font-mono text-2xs text-ink-faint">
                  ID {l.playerId || "(set in cart)"} · {l.nickname}
                </p>
              ) : (
                <p className="text-2xs text-ink-faint">Voucher — no player ID needed</p>
              )}
            </div>
            <PriceTag cents={l.unitPriceCents * l.qty} size="sm" />
          </li>
        ))}
      </ul>
      <Link href="/cart" className="mt-3 inline-block cursor-pointer text-sm font-semibold text-accent">
        Edit items or quantities in the full cart
      </Link>
      <Button onClick={() => onGoTo(2)} className="mt-4 w-full">
        Continue to contact details
      </Button>
      <p className="mt-1 text-2xs text-ink-faint">
        Recipients are re-verified before dispatch at step 2.
      </p>
    </div>
  );
}

/* ── Step 2: contact / account ───────────────────────────────────────── */

function StepContact({
  email,
  setEmail,
  phone,
  setPhone,
  smsAlerts,
  setSmsAlerts,
  giftNote,
  setGiftNote,
}: {
  email: string;
  setEmail: (v: string) => void;
  phone: string;
  setPhone: (v: string) => void;
  smsAlerts: boolean;
  setSmsAlerts: (v: boolean) => void;
  giftNote: string;
  setGiftNote: (v: string) => void;
}) {
  const emailOk = /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email);
  return (
    <div>
      <h2 className="mb-1 font-display text-xl font-bold text-ink">Step 2 · Contact & delivery alerts</h2>
      <p className="mb-4 text-sm text-ink-soft">Receipts go to email; SMS/WhatsApp alerts are optional.</p>
      <div className="grid gap-4 sm:grid-cols-2">
        <Input
          id="chk-email"
          type="email"
          label="Email for receipt"
          required
          placeholder="you@example.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          error={email.length > 3 && !emailOk ? "Enter a valid email like you@example.com" : undefined}
          hint="Receipt and tax details arrive within a minute of payment."
          autoComplete="email"
          className="h-12"
        />
        <Input
          id="chk-phone"
          type="tel"
          label="Phone for SMS alerts"
          placeholder="+1 555 010 2030"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          hint="Used only for this order's delivery SMS/WhatsApp. Gateway: Delfi."
          autoComplete="tel"
          className="h-12"
        />
      </div>

      <label className="mt-4 flex cursor-pointer items-start gap-3 rounded-tile-md bg-card-muted p-4">
        <input
          type="checkbox"
          checked={smsAlerts}
          onChange={(e) => setSmsAlerts(e.target.checked)}
          className="mt-0.5 size-5 cursor-pointer rounded-tile-md accent-accent"
        />
        <span>
          <span className="flex items-center gap-1.5 text-sm font-semibold text-ink">
            <Bell className="size-4 text-accent" aria-hidden />
            Send instant delivery SMS/WhatsApp
          </span>
          <span className="mt-0.5 block text-2xs text-ink-faint">
            Transactional alert only — fired by the Delfi gateway the second credits land.
          </span>
        </span>
      </label>

      <div className="mt-4">
        <Textarea
          id="chk-gift-note"
          label="Gift note for the recipient"
          placeholder="Optional — ships with the gift claim link"
          value={giftNote}
          onChange={(e) => setGiftNote(e.target.value)}
        />
      </div>
    </div>
  );
}

/* ── Step 3: payment gateway selector ───────────────────────────────── */

function StepPayment({
  subtotalCents,
  payMethod,
  setPayMethod,
}: {
  subtotalCents: number;
  payMethod: PayMethod;
  setPayMethod: (m: PayMethod) => void;
}) {
  return (
    <div>
      <h2 className="mb-1 font-display text-xl font-bold text-ink">Step 3 · Payment gateway</h2>
      <p className="mb-4 flex flex-wrap items-center gap-2 text-sm text-ink-soft">
        Pick where the money moves.
        {payMethod.id === "binance-pay" && (
          <Badge tone="accent">
            <Zap className="size-3.5" aria-hidden /> Zero-fee crypto
          </Badge>
        )}
      </p>
      <ChPaymentMethodPicker subtotalCents={subtotalCents} selectedId={payMethod.id} onChange={setPayMethod} />
      <p className="mt-3 flex items-center gap-1.5 text-2xs text-ink-faint">
        <User className="size-3.5" aria-hidden />
        Guests: session is fingerprint-bound, no password needed for this one order.
      </p>
    </div>
  );
}

/* ── Step 4: security consent ───────────────────────────────────────── */

function StepConfirm({
  email,
  smsAlerts,
  payMethod,
  agreeDelivery,
  setAgreeDelivery,
  agreeWaiver,
  setAgreeWaiver,
  playerIdReview,
}: {
  email: string;
  smsAlerts: boolean;
  payMethod: PayMethod;
  agreeDelivery: boolean;
  setAgreeDelivery: (v: boolean) => void;
  agreeWaiver: boolean;
  setAgreeWaiver: (v: boolean) => void;
  playerIdReview: CartLine[];
}) {
  return (
    <div>
      <h2 className="mb-1 font-display text-xl font-bold text-ink">Step 4 · Confirm & security consent</h2>
      <p className="mb-4 text-sm text-ink-soft">Last check before the gateway charges you.</p>

      <dl className="tnum mb-4 grid gap-2 text-sm sm:grid-cols-2">
        <div className="rounded-tile-md bg-card-muted px-3.5 py-3">
          <dt className="text-2xs text-ink-faint">Receipt to</dt>
          <dd className="font-semibold text-ink">{email || "—"}</dd>
        </div>
        <div className="rounded-tile-md bg-card-muted px-3.5 py-3">
          <dt className="text-2xs text-ink-faint">Gateway</dt>
          <dd className="font-semibold text-ink">{payMethod.name}</dd>
        </div>
        <div className="rounded-tile-md bg-card-muted px-3.5 py-3">
          <dt className="text-2xs text-ink-faint">SMS delivery alerts</dt>
          <dd className="font-semibold text-ink">{smsAlerts ? "On" : "Off"}</dd>
        </div>
      </dl>

      <div className="mb-3">
        <p className="mb-1.5 text-xs font-semibold tracking-widest text-ink-faint uppercase">
          Recipient confirmation (re-verified)
        </p>
        <ul className="space-y-1.5">
          {playerIdReview.map((l) => (
            <li key={l.id} className="tnum flex items-center gap-2 text-sm text-ink-soft">
              <Check className="size-4 text-ok" aria-hidden />
              <span className="font-semibold text-ink">{l.nickname || "Pending lookup"}</span>
              · ID {l.playerId} · {l.game}
            </li>
          ))}
          {playerIdReview.length === 0 && (
            <li className="text-sm text-ink-faint">No direct top-up items in this order.</li>
          )}
        </ul>
      </div>

      <label className="flex cursor-pointer items-start gap-3 rounded-tile-md bg-card-muted p-4">
        <input
          type="checkbox"
          checked={agreeDelivery}
          onChange={(e) => setAgreeDelivery(e.target.checked)}
          className="mt-0.5 size-5 cursor-pointer rounded-tile-md accent-accent"
        />
        <span className="text-sm text-ink-soft">
          I agree to the{" "}
          <Link href="/terms" className="font-semibold text-accent hover:underline">
            digital delivery terms
          </Link>{" "}
          — codes and top-ups are delivered electronically to the account I specified.
        </span>
      </label>

      <label className="mt-2 flex cursor-pointer items-start gap-3 rounded-tile-md bg-card-muted p-4">
        <input
          type="checkbox"
          checked={agreeWaiver}
          onChange={(e) => setAgreeWaiver(e.target.checked)}
          className="mt-0.5 size-5 cursor-pointer rounded-tile-md accent-accent"
        />
        <span className="text-sm text-ink-soft">
          I understand that after delivery the statutory{" "}
          <strong className="text-ink">14-day withdrawal right is waived</strong> for this
          digital content (required before payment).
        </span>
      </label>
    </div>
  );
}
