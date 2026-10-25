"use client";

/* PAGE-070 client — GDPR/CCPA export request → queued state with reference. */

import { useState, type ComponentType, type SVGProps } from "react";
import { Check, Clock, FileText, Globe, Layout, Refresh, Shield, Wallet } from "@/components/icon";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { AcCopyChip } from "@/components/account/copy-chip";

export const EXPORT_REF = "EXP-2026-0914";

const INCLUDES: { icon: ComponentType<SVGProps<SVGSVGElement>>; label: string; detail: string }[] = [
  { icon: Layout, label: "Profile & consents", detail: "personal data package · JSON" },
  { icon: Globe, label: "Orders & receipts", detail: "full order documents · JSON" },
  { icon: Wallet, label: "Wallet ledger & cashback", detail: "double-entry audit · JSON" },
  { icon: Clock, label: "Chat transcripts", detail: "support conversations · JSON" },
  { icon: Shield, label: "Security log", detail: "sessions, auth events · JSON" },
];

export function AcExportFlow() {
  const [queued, setQueued] = useState(false);
  const [busy, setBusy] = useState(false);

  function request() {
    setBusy(true);
    window.setTimeout(() => {
      setQueued(true);
      setBusy(false);
    }, 900);
  }

  if (queued) {
    return (
      <div aria-live="polite">
        <div className="flex flex-wrap items-center gap-2">
          <Badge tone="warn"><Clock className="size-3" aria-hidden /> Queued</Badge>
          <span className="tnum text-sm text-ink-soft">Requested just now</span>
        </div>
        <AcCopyChip value={EXPORT_REF} label="Request reference" className="mt-3" />
        <ul className="mt-4 space-y-2 text-sm leading-relaxed text-ink-soft">
          <li className="flex items-start gap-2"><FileText className="mt-0.5 size-4 shrink-0 text-accent" aria-hidden /> Your ZIP archive (JSON) will be emailed to <span className="font-semibold text-ink">nova@stellar.example</span> within <span className="tnum font-semibold text-ink">2 hours</span>.</li>
          <li className="flex items-start gap-2"><Check className="mt-0.5 size-4 shrink-0 text-ok" aria-hidden /> The download link stays valid for <span className="tnum font-semibold text-ink">30 days</span> — the worst case SLA is 30 days as required by GDPR Art. 12(3) and CCPA.</li>
          <li className="flex items-start gap-2"><Refresh className="mt-0.5 size-4 shrink-0 text-accent" aria-hidden /> Export runs against a read replica; your account stays fully active.</li>
        </ul>
      </div>
    );
  }

  return (
    <div>
      <ul className="space-y-2">
        {INCLUDES.map((row) => {
          const Icon = row.icon;
          return (
            <li key={row.label} className="flex items-baseline gap-2 text-sm">
              <Icon className="size-4 shrink-0 text-accent" aria-hidden />
              <span className="font-semibold text-ink">{row.label}</span>
              <span className="text-ink-soft">— {row.detail}</span>
            </li>
          );
        })}
      </ul>
      <div className="mt-5 rounded-tile-md border border-line bg-card p-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm text-ink-soft">
            Format: <span className="font-semibold text-ink">ZIP</span> of <span className="font-mono text-xs font-semibold text-ink">.json</span> records ·
            archive arriving by email.
          </p>
          <Button variant="accent" size="md" loading={busy} onClick={request}>
            Request export
          </Button>
        </div>
        <p className="tnum mt-2 text-xs text-ink-faint">
          Pages requested last 12 months: 3 · archive size estimate 1.4 MB.
        </p>
      </div>
    </div>
  );
}
