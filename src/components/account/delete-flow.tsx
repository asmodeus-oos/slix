"use client";

/* PAGE-071 client — closure flow: consequences, typed "DELETE" gate, 30-day grace. */

import { useState } from "react";
import { Check, ShieldCheck, X } from "@/components/icon";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { formatUSD } from "@/components/ui/price";
import { AC_WALLET } from "@/components/account/demo-data";

const CONSEQUENCES: { label: string; detail: string }[] = [
  { label: `Wallet balance forfeited`, detail: `${formatUSD(AC_WALLET.availableCents, { compact: true })} available + ${formatUSD(AC_WALLET.pendingCents, { compact: true })} pending deposits are lost — no compensation after anonymization.` },
  { label: "Open order cancelled", detail: "SLX-2026-003788 (Discord Nitro) is voided; reserved stock is released back to the supplier." },
  { label: "Referral program ends", detail: "Your link slix.gg/r/SLIX-NOVA42 stops converting — 86 earned sign-ups restart from zero if you ever return." },
  { label: "Wishlists & player book erased", detail: "5 saved player cards and 5 watched items are deleted and cannot be restored." },
  { label: "Vouchers & gifts voided", detail: "Unclaimed gift codes (SG-7HDB2P) stop working the moment the request is submitted." },
];

const GRACE_ENDS = "24 Nov 2026";

export function AcDeleteFlow() {
  const [typed, setTyped] = useState("");
  const [submitted, setSubmitted] = useState(false);

  if (submitted) {
    return (
      <div aria-live="polite">
        <div className="flex flex-wrap items-center gap-2">
          <Badge tone="warn"><ShieldCheck className="size-3" aria-hidden /> Request received</Badge>
          <span className="tnum text-sm text-ink-soft">Ref DEL-2026-0831</span>
        </div>
        <div className="mt-4 rounded-tile-md border border-line bg-card p-4 text-sm leading-relaxed text-ink-soft">
          <p>
            Your account enters the <span className="font-semibold text-ink">30-day security grace period</span> — anonymization completes on
            or shortly after <span className="tnum font-semibold text-ink">{GRACE_ENDS}</span>. Until then, keep your sessions logged out:
            signing back in cancels the closure request automatically (except for legitimate fraud cases, which we re-secure instead).
          </p>
        </div>
        <div className="mt-4 flex flex-wrap items-center gap-2">
          <Button variant="accent" size="md" onClick={() => setSubmitted(false)}>Cancel closure request</Button>
          <p className="tnum text-xs text-ink-faint">Days left in grace: 30</p>
        </div>
      </div>
    );
  }

  return (
    <div>
      <ul className="space-y-3">
        {CONSEQUENCES.map((c) => (
          <li key={c.label} className="flex items-start gap-2.5">
            <X className="mt-0.5 size-4 shrink-0 text-danger" aria-hidden />
            <span className="text-sm leading-relaxed">
              <span className="font-semibold text-ink">{c.label}.</span>{" "}
              <span className="text-ink-soft">{c.detail}</span>
            </span>
          </li>
        ))}
      </ul>

      <div className="mt-5 rounded-tile-md border border-line bg-card p-4">
        <label htmlFor="ac-delete-confirm" className="text-sm font-semibold text-ink">
          Type <span className="font-mono text-xs tracking-widest text-danger uppercase">DELETE</span> to confirm
        </label>
        <input
          id="ac-delete-confirm"
          type="text"
          autoComplete="off"
          spellCheck={false}
          value={typed}
          onChange={(e) => setTyped(e.target.value)}
          placeholder="DELETE"
          className="mt-2 w-full max-w-xs rounded-tile-md border border-line bg-canvas px-3 py-2 font-mono text-sm text-ink placeholder:text-ink-faint focus:border-danger focus:outline-none focus:ring-2 focus:ring-danger/30"
        />
        <div className="mt-3 flex flex-wrap items-center gap-3">
          <Button
            variant="danger"
            size="md"
            disabled={typed.trim() !== "DELETE"}
            onClick={() => setSubmitted(true)}
          >
            Proceed with closure
          </Button>
          <Check className={`size-4 ${typed.trim() === "DELETE" ? "text-danger" : "text-ink-faint"}`} aria-hidden />
          <p className="text-xs text-ink-soft">Confirmation is typed, not clicked — nothing happens by accident.</p>
        </div>
      </div>
    </div>
  );
}
