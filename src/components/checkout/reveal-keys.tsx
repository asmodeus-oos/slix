"use client";

import { useEffect, useMemo, useState } from "react";
import { Check, Copy, Globe, Shield, ShieldCheck, Clock } from "@/components/icon";
import { Tile } from "@/components/ui/tile";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { voucherCodes } from "./derive";

/* Voucher expiry reference stamp — evaluated once at module load, never
   during render (demo order: 23 h 12 m window from unlock).           */
const EXPIRES_AT = Date.now() + 23 * 3_600_000 + 12 * 60_000;

/* ChRevealChamber — secure digital code vault (huge_plan PAGE-039).
   Locked → 6-digit authenticator code (demo: 000000) → revealed keys with
   masking toggle, 1-click copy, redeem deep-links and a claim deadline.   */

interface KeyCardData {
  label: string;
  code: string;
  redeemHref: string;
  redeemLabel: string;
  amount: string;
}

function mask(code: string): string {
  // keep only the last 4 visible: ••••-••••-••-XXXX style
  const groups = code.split("-");
  const last = groups[groups.length - 1];
  return groups.map((g, i) => (i === groups.length - 1 ? last : "••••")).join("-");
}

function pad(n: number) {
  return n.toString().padStart(2, "0");
}

function useCountdown(targetMs: number) {
  const [left, setLeft] = useState<number>(0);
  useEffect(() => {
    const tick = () => setLeft(Math.max(0, targetMs - Date.now()));
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [targetMs]);
  const h = Math.floor(left / 3_600_000);
  const m = Math.floor((left % 3_600_000) / 60_000);
  const s = Math.floor((left % 60_000) / 1000);
  return `${pad(h)}:${pad(m)}:${pad(s)}`;
}

export function ChRevealChamber({
  orderNumber,
  itemCount = 3,
  gameLabel = "Google Play / Steam vouchers",
}: {
  orderNumber: string;
  itemCount?: number;
  gameLabel?: string;
}) {
  const [locked, setLocked] = useState(true);
  const [code, setCode] = useState("");
  const [error, setError] = useState<string | undefined>();
  const [verifying, setVerifying] = useState(false);
  const [revealed, setRevealed] = useState<Set<string>>(new Set());
  const [copied, setCopied] = useState<string | null>(null);

  const countdown = useCountdown(EXPIRES_AT);

  const cards: KeyCardData[] = useMemo(() => {
    const codes = voucherCodes(orderNumber, itemCount);
    return codes.map((c, i) => ({
      label: `${gameLabel} #${i + 1}`,
      code: c,
      redeemHref:
        i === 0 ? "https://play.google.com/store" : "https://store.steampowered.com/account/",
      redeemLabel: i === 0 ? "Redeem on Google Play" : "Redeem on Steam",
      amount: i === 0 ? "$10.00 USD" : "$20.00 USD",
    }));
  }, [orderNumber, itemCount, gameLabel]);

  const unlock = () => {
    setVerifying(true);
    setError(undefined);
    setTimeout(() => {
      setVerifying(false);
      if (code.trim() === "000000") setLocked(false);
      else setError("Incorrect code — try 000000 (demo authenticator)");
    }, 600);
  };

  const copy = async (c: KeyCardData) => {
    try {
      await navigator.clipboard.writeText(c.code);
      setCopied(c.code);
      setTimeout(() => setCopied(null), 1600);
    } catch {
      setCopied(null);
    }
  };

  const toggle = (c: KeyCardData) => {
    setRevealed((s) => {
      const next = new Set(s);
      if (next.has(c.code)) next.delete(c.code);
      else next.add(c.code);
      return next;
    });
  };

  return (
    <div className="grid gap-3 md:gap-4">
      {/* Security notice */}
      <Tile tint="blush" className="flex items-start gap-3 p-5">
        <span aria-hidden className="flex size-10 shrink-0 items-center justify-center rounded-tile-md bg-card">
          <Shield className="size-5 text-danger" />
        </span>
        <div>
          <p className="font-semibold text-ink">Security notice</p>
          <p className="text-sm text-ink-soft">
            Revealing these codes permanently marks them as delivered. Once viewed, codes
            cannot be refunded — copy them somewhere safe.
          </p>
        </div>
      </Tile>

      {locked ? (
        <Tile tint="card" className="p-6 md:p-8">
          <div className="mb-5 flex items-center gap-3">
            <span aria-hidden className="flex size-11 items-center justify-center rounded-tile-md bg-card-muted">
              <ShieldCheck className="size-5 text-accent" />
            </span>
            <div>
              <h2 className="font-display text-xl font-bold text-ink">2FA re-authentication required</h2>
              <p className="text-sm text-ink-soft">
                Enter the 6-digit code from your authenticator to open the vault.
              </p>
            </div>
          </div>

          <form
            className="flex flex-wrap items-end gap-3"
            onSubmit={(e) => {
              e.preventDefault();
              unlock();
            }}
          >
            <div className="w-full max-w-56">
              <Input
                id="twofa"
                label="Authenticator code"
                inputMode="numeric"
                autoComplete="one-time-code"
                placeholder="••••••"
                maxLength={6}
                value={code}
                onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))}
                error={error}
                className="tnum h-12 font-mono text-lg tracking-[0.3em]"
              />
            </div>
            <Button type="submit" loading={verifying} disabled={code.length < 6}>
              Unlock vault
            </Button>
          </form>
          <p className="mt-4 tnum text-2xs text-ink-faint">
            Demo hint: the accepted authenticator code is <span className="font-mono font-bold text-ink-soft">000000</span>.
            Vault auto-locks again after you leave this page.
          </p>
        </Tile>
      ) : (
        <>
          <Tile tint="sage" className="flex flex-wrap items-center justify-between gap-3 p-4">
            <Badge tone="ok">Vault unlocked · {countdown} to claim window close</Badge>
            <p className="tnum flex items-center gap-1.5 text-2xs text-ink-faint">
              <Clock className="size-3.5" aria-hidden />
              Chamber closes {countdown} from unlock — access the sealed delivery record anytime after.
            </p>
          </Tile>

          <ul className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
            {cards.map((c) => {
              const shown = revealed.has(c.code);
              return (
                <li key={c.code}>
                  <Tile tint="card" className="flex h-full flex-col p-5">
                    <div className="mb-3 flex items-center justify-between gap-2">
                      <p className="tnum text-2xs font-semibold tracking-widest text-ink-faint uppercase">
                        {c.label}
                      </p>
                      <Badge tone={shown ? "ok" : "neutral"}>{shown ? "Unmasked" : "Masked"}</Badge>
                    </div>
                    <p className="mb-1 text-2xs text-ink-faint">{c.amount}</p>
                    {/* masked key line — tnum, never shrinks or reflows on toggle */}
                    <p
                      aria-live={shown ? "polite" : undefined}
                      className="tnum mb-4 h-7 select-all font-mono text-lg font-bold tracking-[0.14em] text-ink"
                    >
                      {shown ? c.code : mask(c.code)}
                      <span className="sr-only">{shown ? " — unmasked" : " — masked, press Show code to reveal"}</span>
                    </p>
                    <div className="mt-auto flex flex-wrap gap-2">
                      <Button type="button" variant="secondary" size="sm" onClick={() => toggle(c)}>
                        {shown ? "Hide code" : "Show code"}
                      </Button>
                      <Button
                        type="button"
                        variant="secondary"
                        size="sm"
                        onClick={() => copy(c)}
                        className={copied === c.code ? "text-ok" : ""}
                      >
                        {copied === c.code ? (
                          <>
                            <Check className="size-4" aria-hidden /> Copied
                          </>
                        ) : (
                          <>
                            <Copy className="size-4" aria-hidden /> Copy
                          </>
                        )}
                      </Button>
                      <a
                        href={c.redeemHref}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex h-9 cursor-pointer items-center gap-2 rounded-pill px-4 text-xs font-medium text-accent transition-colors hover:underline"
                      >
                        <Globe className="size-4" aria-hidden />
                        {c.redeemLabel}
                      </a>
                    </div>
                  </Tile>
                </li>
              );
            })}
          </ul>
        </>
      )}
    </div>
  );
}
