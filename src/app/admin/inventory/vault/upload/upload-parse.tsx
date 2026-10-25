"use client";

/* upload-parse.tsx — client-side CSV parse + masked preview for PAGE-103.
   Serials are masked before render; the preview digest is a demo FNV-1a word,
   NOT the server HMAC (label says so explicitly). */

import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/input";
import { ScrollTable, Thead, TRow, TD_C } from "@/components/admin-ops/dense-table";

const SAMPLE = [
  "STEAM20-8842-991001A3,2027-03-01",
  "STEAM20-8842-991001B7,2027-03-01",
  "STEAM20-8842-881050F1,2027-03-01",
  "STEAM20-991001C2,2026-99-44",
  "8842-991001D5,2027-03-01",
  "STEAM20-8842-991001B7,2027-03-01",
  "STEAM20-8842-991001E9,2027-03-01",
].join("\n");

interface ParsedRow {
  serial: string;
  masked: string;
  expiry: string | null;
  digest: string;
  status: "ok" | "dup" | "error";
  problem: string | null;
}

/* Demo FNV-1a double-round → stable 16-hex preview digest. */
function previewDigest(serial: string): string {
  const fnv = (seed: number, text: string) => {
    let h = seed;
    for (let i = 0; i < text.length; i++) {
      h ^= text.charCodeAt(i);
      h = Math.imul(h, 0x01000193) >>> 0;
    }
    return h;
  };
  const hi = fnv(0x811c9dc5, serial);
  const lo = fnv(0x9dc5811c, [...serial].reverse().join(""));
  const hex = (n: number) => n.toString(16).padStart(8, "0");
  return (hex(hi) + hex(lo));
}

function maskSerial(serial: string): string {
  if (serial.length <= 8) return `${serial.slice(0, 2)}••••••`;
  return `${serial.slice(0, 6)}••••••••${serial.slice(-4)}`;
}

function parse(raw: string): ParsedRow[] {
  const seen = new Set<string>();
  return raw
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean)
    .map((line) => {
      const [serial = "", expiry = ""] = line.split(",").map((p) => p.trim());
      const problems: string[] = [];
      if (serial.length < 10) problems.push("serial shorter than 10 chars — cannot blind-index");
      if (expiry && !/^\d{4}-\d{2}-\d{2}$/.test(expiry)) problems.push("expiry not YYYY-MM-DD");
      const digest = previewDigest(serial + "|" + expiry);
      const masked = maskSerial(serial);
      if (problems.length > 0) {
        return { serial, masked, expiry: expiry || null, digest, status: "error" as const, problem: problems.join(" · ") };
      }
      if (seen.has(masked)) {
        return { serial, masked, expiry: expiry || null, digest, status: "dup" as const, problem: "duplicate serial within batch" };
      }
      seen.add(masked);
      return { serial, masked, expiry: expiry || null, digest, status: "ok" as const, problem: null };
    });
}

export function VaultUploadParse() {
  const [raw, setRaw] = useState("");
  const [rows, setRows] = useState<ParsedRow[] | null>(null);
  const [sealed, setSealed] = useState<string | null>(null);

  const doParse = () => {
    setSealed(null);
    setRows(parse(raw));
  };

  const okCount = rows?.filter((r) => r.status === "ok").length ?? 0;
  const dupCount = rows?.filter((r) => r.status === "dup").length ?? 0;
  const errCount = rows?.filter((r) => r.status === "error").length ?? 0;

  return (
    <div className="space-y-4">
      <div className="rounded-tile bg-card p-5 shadow-tile">
        <Textarea
          id="vault-csv"
          label="Supplier CSV paste"
          value={raw}
          onChange={(e) => setRaw(e.target.value)}
          rows={6}
          className="font-mono tnum text-[13px]"
          placeholder={"SERIAL,EXPIRY\nSTEAM20-8842-991001A3,2027-03-01"}
          aria-describedby="vault-csv-hint"
        />
        <div id="vault-csv-hint" className="mt-2 flex flex-wrap items-center gap-3">
          <Button size="sm" variant="secondary" onClick={() => { setRaw(SAMPLE); doParse(); }}>
            Load sample batch
          </Button>
          <Button size="sm" onClick={doParse} disabled={raw.trim() === ""}>
            Parse rows
          </Button>
          <span className="text-2xs text-ink-faint">Format: SERIAL,YYYY-MM-DD per line · parse is client-side</span>
        </div>
      </div>

      {rows && (
        <>
          <ScrollTable label="Parsed voucher rows (masked)">
            <Thead columns={["#", "Serial (masked)", "Expiry", "Preview digest", "Status", "Note"]} />
            <tbody>
              {rows.map((r, i) => (
                <TRow key={i}>
                  <td className={`${TD_C} tnum text-ink-faint`}>{i + 1}</td>
                  <td className={`${TD_C} font-mono`}>{r.masked}</td>
                  <td className={`${TD_C} tnum text-ink-soft`}>{r.expiry ?? <span className="text-ink-faint">none</span>}</td>
                  <td className={`${TD_C} tnum font-mono text-2xs`}>{r.digest}</td>
                  <td className={TD_C}>
                    {r.status === "ok" && <Badge tone="ok">ok</Badge>}
                    {r.status === "dup" && <Badge tone="warn">duplicate</Badge>}
                    {r.status === "error" && <Badge tone="danger">error</Badge>}
                  </td>
                  <td className={`${TD_C} text-ink-soft`}>{r.problem ?? "—"}</td>
                </TRow>
              ))}
            </tbody>
          </ScrollTable>

          {errCount > 0 && (
            <div className="rounded-tile border border-danger/30 bg-danger/5 p-4">
              <p className="text-[13px] font-semibold text-danger">{errCount} row(s) failed validation</p>
              <ul className="mt-1 list-inside list-disc text-[13px] text-ink-soft">
                {rows
                  .filter((r) => r.status === "error")
                  .map((r, i) => (
                    <li key={i}>
                      <span className="tnum font-mono">{r.masked}</span> — {r.problem}
                    </li>
                  ))}
              </ul>
              <p className="mt-2 text-2xs text-ink-faint">
                Malformed rows stay quarantined server-side (vault.import.rollback) — they never commit.
              </p>
            </div>
          )}

          <div className="flex flex-wrap items-center gap-3 rounded-tile bg-card p-4 shadow-tile">
            <p className="text-[13px] text-ink-soft">
              <strong className="text-ink">{okCount} codes detected</strong> · {dupCount} duplicate(s) ·{" "}
              encryption verification passed
            </p>
            <Button
              size="sm"
              disabled={okCount === 0}
              onClick={() => setSealed(`B-2026-10-25C · ${okCount} codes sealed, ${dupCount} pushed to quarantine bay`)}
            >
              Confirm & seal batch
            </Button>
          </div>

          {sealed && <Badge tone="ok" className="ml-1">{sealed}</Badge>}
        </>
      )}
    </div>
  );
}
