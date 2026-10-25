"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { Button, buttonClass } from "@/components/ui/button";
import { Input, Textarea } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Check, Clock, ShieldCheck } from "@/components/icon";
import { SpAttachmentField } from "@/components/support/attachment-field";

/* PAGE-074 — ticket wizard.
   ThrukBranch: sub-form fields keyed to the selected topic so the required
   troubleshooting parameters are collected upfront, per the plan.        */

const TOPICS = [
  { id: "order", label: "Order not delivered", hint: "Pick your order + player ID below" },
  { id: "payment", label: "Payment issue", hint: "Charge, duplicate or refund" },
  { id: "code", label: "Code not working", hint: "Gift card or voucher failed to redeem" },
  { id: "account", label: "Account & login", hint: "Password, SSO pairing, devices" },
  { id: "other", label: "Something else", hint: "Anything that isn't listed above" },
] as const;

const PRIORITIES = [
  { id: "low", label: "Low", sla: "Reply within 12 hours" },
  { id: "normal", label: "Normal", sla: "Reply within 2 hours" },
  { id: "high", label: "High", sla: "Reply within 15 minutes" },
] as const;

const DISPUTE_TYPES = ["Duplicate charge", "Unauthorized charge", "Refund request", "Wrong amount"] as const;

function Chip({
  name,
  option,
  current,
  onSelect,
}: {
  name: string;
  option: { id: string; label: string; hint?: string };
  current: string;
  onSelect: (id: string) => void;
}) {
  const active = current === option.id;
  return (
    <label
      className={`flex min-h-11 cursor-pointer items-center gap-2.5 rounded-pill border px-4 py-2 text-sm font-medium transition-all duration-150 ease-expo ${
        active
          ? "border-accent bg-accent-soft text-accent"
          : "border-line bg-card text-ink-soft hover:shadow-tile"
      }`}
    >
      <input
        type="radio"
        name={name}
        value={option.id}
        checked={active}
        onChange={() => onSelect(option.id)}
        className="sr-only"
      />
      <span aria-hidden className={`size-2 rounded-pill ${active ? "bg-accent" : "bg-ink-faint opacity-60"}`} />
      {option.label}
      {option.hint && active && <span className="text-2xs font-normal text-accent/80">{option.hint}</span>}
    </label>
  );
}

export function SpNewTicketForm() {
  const [topic, setTopic] = useState<string>("order");
  const [priority, setPriority] = useState<string>("high");
  const [disputeType, setDisputeType] = useState<string>(DISPUTE_TYPES[0]);
  const [ticketId, setTicketId] = useState<string | null>(null);

  const needsOrder = topic === "order" || topic === "code";
  const needsDisputeType = topic === "payment";

  const onSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const id = `SP-${String(1000 + Math.floor(Math.random() * 9000))}`;
    setTicketId(id);
  };

  if (ticketId) {
    return (
      <div className="flex flex-col items-start gap-4 rounded-tile bg-ok-soft p-8">
        <span className="flex size-12 items-center justify-center rounded-tile-md bg-card">
          <Check className="size-6 text-ok" aria-hidden />
        </span>
        <p className="font-display text-2xl font-bold text-ink">Ticket {ticketId} is open</p>
        <p className="max-w-md text-sm text-ink-soft">
          A confirmation went to your email with a direct thread link. The SLA clock for your priority
          is already running — next known step arrives within a few minutes.
        </p>
        <div className="flex flex-wrap gap-2">
          <Link href={`/support/tickets/${ticketId}`} className={buttonClass("primary", "md")}>
            Go to the thread
          </Link>
          <Link href="/support" className={buttonClass("secondary", "md")}>
            Back to help center
          </Link>
        </div>
      </div>
    );
  }

  const sla = PRIORITIES.find((p) => p.id === priority)!;

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-8" noValidate={false}>
      <fieldset className="flex flex-col gap-3">
        <legend className="mb-1 text-sm font-semibold text-ink">What&apos;s the topic?</legend>
        <div className="flex flex-wrap gap-2">
          {TOPICS.map((t) => (
            <Chip key={t.id} name="topic" option={t} current={topic} onSelect={setTopic} />
          ))}
        </div>
      </fieldset>

      <div className="grid gap-5 sm:grid-cols-2">
        <Input
          id="nt-name"
          label="Your name"
          required
          placeholder="Ada M."
          autoComplete="name"
        />
        <Input
          id="nt-email"
          label="Email for replies"
          type="email"
          required
          placeholder="ada@example.com"
          autoComplete="email"
        />
      </div>

      {/* ThrukBranch: order-shaped topics */}
      {needsOrder && (
        <div className="grid gap-5 rounded-tile-md bg-card-muted p-5 sm:grid-cols-2">
          <Input
            id="nt-order"
            label="Order number"
            hint="Format SLX-XXXX — from your order status page."
            placeholder="SLX-4821"
            required={topic === "order"}
          />
          <Input
            id="nt-uid"
            label={topic === "order" ? "In-game Player ID / UID" : "Voucher code (last 4 characters)"}
            hint="Take it from the game's profile screen."
            placeholder={topic === "order" ? "5124482" : "7F2A"}
            required
          />
          <Input
            id="nt-game"
            label="Game or product"
            placeholder="PUBG Mobile"
            required
          />
          {topic === "code" && (
            <Input
              id="nt-redeem-where"
              label="Where did you try redeeming?"
              placeholder="Official Steam redeem page"
              required
            />
          )}
        </div>
      )}

      {/* ThrukBranch: payment topic */}
      {needsDisputeType && (
        <div className="flex flex-col gap-3 rounded-tile-md bg-card-muted p-5">
          <Input
            id="nt-txn"
            label="Payment transaction ID (last 6)"
            hint="From your wallet or bank statement row."
            placeholder="884120"
          />
          <fieldset className="flex flex-col gap-2">
            <legend className="text-sm font-medium text-ink-soft">Dispute type</legend>
            <div className="flex flex-wrap gap-2">
              {DISPUTE_TYPES.map((t) => (
                <Chip
                  key={t}
                  name="dispute-type"
                  option={{ id: t, label: t }}
                  current={disputeType}
                  onSelect={setDisputeType}
                />
              ))}
            </div>
          </fieldset>
        </div>
      )}

      <Textarea
        id="nt-details"
        label="What happened? (step by step helps)"
        required
        rows={4}
        placeholder="I paid at 14:02 UTC via wallet, the order status showed delivered at 14:05, but the in-game mailbox is still empty…"
        className="min-h-32"
      />

      <SpAttachmentField id="nt-attachments" />

      <fieldset className="flex flex-col gap-3">
        <legend className="mb-1 text-sm font-semibold text-ink">Priority</legend>
        <div className="flex flex-wrap gap-2">
          {PRIORITIES.map((p) => (
            <Chip key={p.id} name="priority" option={p} current={priority} onSelect={setPriority} />
          ))}
        </div>
        <div className="mt-2 flex items-start gap-3 rounded-tile-md bg-warn-soft p-4">
          <Clock className="mt-0.5 size-4 shrink-0 text-warn" aria-hidden />
          <div>
            <p className="text-sm font-semibold text-ink">
              SLA promise — {sla.label} priority
            </p>
            <p className="text-xs text-ink-soft">
              {sla.sla}, 24/7. Miss it and the next reply ships with a balance bonus ref.
            </p>
          </div>
        </div>
      </fieldset>

      <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-center">
        <Button type="submit" variant="primary" size="lg">
          Submit ticket
        </Button>
        <p className="flex items-center gap-1.5 text-xs text-ink-faint">
          <ShieldCheck className="size-4 text-ok" aria-hidden />
          Never share payment PINs or passwords — no agent will ever ask.
        </p>
      </div>
      <Badge tone="accent" className="w-fit">Escalation path: chat → ticket → fraud desk</Badge>
    </form>
  );
}
