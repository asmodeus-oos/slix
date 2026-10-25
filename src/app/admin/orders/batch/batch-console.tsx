"use client";

/* batch-console.tsx — scope → dry-run preview → masked CSV → confirm (demo). */

import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ScrollTable, Thead, TRow, TD_C } from "@/components/admin-ops/dense-table";
import { money, moneyCompact } from "@/components/admin-ops/format";
import { StatusPill } from "@/components/ui/status-pill";
import type { OrderRow } from "@/components/admin-ops/admin-data";

type Scope = "refund-failed" | "resend-delivered" | "export-all";

const SCOPES: { key: Scope; label: string; hint: string }[] = [
  { key: "refund-failed", label: "Refund all failed orders", hint: "full gateway refund, ledger D=C per row" },
  { key: "resend-delivered", label: "Resend receipts — delivered", hint: "re-queue Postmark receipt, idempotent" },
  { key: "export-all", label: "Export all rows (CSV)", hint: "PII-masked, finance-safe columns" },
];

function maskEmail(email: string): string {
  const at = email.indexOf("@");
  if (at < 0) return "•••••";
  const local = email.slice(0, at);
  return `${local.slice(0, 1)}•••••@${email.slice(at + 1)}`;
}

function csvRow(o: OrderRow): string {
  return `${o.id},${maskEmail(o.email)},${o.sku},${o.qty},${o.amountCents},${o.gateway},${o.region}`;
}

export function BatchConsole({ orders }: { orders: OrderRow[] }) {
  const [scope, setScope] = useState<Scope>("refund-failed");
  const [previewed, setPreviewed] = useState(false);
  const [done, setDone] = useState(false);

  const selected =
    scope === "refund-failed" ? orders.filter((o) => o.status === "failed")
    : scope === "resend-delivered" ? orders.filter((o) => o.status === "delivered")
    : orders;

  const refundableTotal = selected.reduce(
    (s, o) => s + (o.refund.gatewayCapturedCents - o.refund.alreadyRefundedCents),
    0
  );

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        {SCOPES.map((s) => (
          <button
            key={s.key}
            type="button"
            onClick={() => { setScope(s.key); setPreviewed(false); setDone(false); }}
            className="cursor-pointer"
          >
            <Badge tone={scope === s.key ? "accent" : "neutral"}>{s.label}</Badge>
          </button>
        ))}
      </div>
      <p className="text-[13px] text-ink-soft">
        Selected: <strong className="tnum text-ink">{selected.length}</strong> order(s) · {SCOPES.find((s) => s.key === scope)?.hint}
      </p>

      <ScrollTable label="Batch dry-run preview" minWidth="70rem">
        <Thead columns={["Order", "Status", "Customer (masked)", "SKU", "Amount", "Refundable now", "Gateway"]} />
        <tbody>
          {selected.slice(0, 8).map((o) => (
            <TRow key={o.id}>
              <td className={`${TD_C} tnfont-mono font-semibold`}>{o.id}</td>
              <td className={TD_C}><StatusPill status={o.status} /></td>
              <td className={`${TD_C} tnum font-mono text-2xs text-ink-soft`}>{maskEmail(o.email)}</td>
              <td className={`${TD_C} font-semibold`}>{o.sku}</td>
              <td className={`${TD_C} tnum`}>{money(o.amountCents)}</td>
              <td className={`${TD_C} tnum font-semibold text-ok`}>
                {money(o.refund.gatewayCapturedCents - o.refund.alreadyRefundedCents)}
              </td>
              <td className={`${TD_C} text-ink-soft`}>{o.gateway}</td>
            </TRow>
          ))}
          {selected.length > 8 && (
            <tr>
              <td className={`${TD_C} text-center text-ink-faint`} colSpan={7}>
                + {selected.length - 8} more rows in the batch…
              </td>
            </tr>
          )}
        </tbody>
      </ScrollTable>

      {!previewed && (
        <Button disabled={selected.length === 0} onClick={() => setPreviewed(true)}>
          Build dry-run preview
        </Button>
      )}

      {previewed && (
        <div className="space-y-3">
          <div className="flex flex-wrap items-center gap-3 rounded-tile bg-card p-4 shadow-tile">
            <p className="tnum text-[13px] text-ink-soft">
              <strong className="text-ink">{selected.length}</strong> rows
              {scope === "refund-failed" && <> · batch total <strong className="text-ink">{money(refundableTotal)}</strong></>}
              {scope === "export-all" && <> · payload <strong className="text-ink">{selected.length * 0.17 < 1 ? "< 1" : (selected.length * 0.17).toFixed(1)} kB</strong></>}
            </p>
            <Button size="sm" onClick={() => setDone(true)}>
              {scope === "export-all" ? "Download CSV" : `Confirm ${scope === "refund-failed" ? "refunds" : "resend"} (${selected.length})`}
            </Button>
          </div>
          {done && (
            <div className="rounded-tile bg-sage p-4">
              <p className="text-[13px] text-ink-soft">
                <Badge tone="ok">batch committed</Badge>{" "}
                {scope === "refund-failed"
                  ? `${selected.length} refunds posted, journal balanced (D = C, Σ ${moneyCompact(refundableTotal)}).`
                  : scope === "resend-delivered"
                  ? `${selected.length} receipts re-queued — Postmark send window opens on the next 412 ms slot.`
                  : `CSV (${selected.length} rows) streamed with masked PII — check your downloads.`}
              </p>
            </div>
          )}
          {scope === "export-all" && (
            <pre className="tnum max-h-48 overflow-auto rounded-tile bg-card-muted p-4 font-mono text-2xs leading-relaxed text-ink-soft" aria-label="CSV preview">
              {"order,masked_email,sku,qty,amount_cents,gateway,region\n"}
              {selected.slice(0, 6).map(csvRow).join("\n")}
              {selected.length > 6 ? `\n… +${selected.length - 6} rows` : ""}
            </pre>
          )}
        </div>
      )}
    </div>
  );
}
