"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { buttonClass } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { AuAlert } from "@/components/auth/alert";
import { AuPips } from "@/components/auth/cooldown";
import { AuSocialProviders } from "@/components/auth/social-providers";
import { ButtonLink } from "@/components/ui/button";

/* Login form — credentials + 1-tap passkey + OAuth cluster, with a demo
   state machine: idle / submitting / error / rate-limit cooldown / success.
   Third consecutive failure trips the IP-velocity cooldown (45 s) and
   mentions the Cloudflare Turnstile challenge, per the plan.              */

type State = "idle" | "submitting" | "error" | "locked" | "success";

const LOCK_SECONDS = 45;

function identityValid(v: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) || /^\+?[0-9][0-9 -]{6,}$/.test(v);
}

function passwordValid(v: string): boolean {
  return v.length >= 8 && /[A-Za-z]/.test(v) && /\d/.test(v);
}

export function LoginForm() {
  const [state, setState] = useState<State>("idle");
  const [fails, setFails] = useState(0);
  const [lockLeft, setLockLeft] = useState(0);
  const [identity, setIdentity] = useState("");
  const [password, setPassword] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [remember, setRemember] = useState(true);

  const [passkeyReady, setPasskeyReady] = useState(false);
  const [passkeyBusy, setPasskeyBusy] = useState(false);
  const [passkeyNote, setPasskeyNote] = useState<string | null>(null);

  /* WebAuthn feature detection — client-only, never breaks SSR. */
  useEffect(() => {
    let alive = true;
    const api: typeof PublicKeyCredential | undefined = window.PublicKeyCredential;
    api?.isUserVerifyingPlatformAuthenticatorAvailable
      ?.()
      .then((ok) => {
        if (alive) setPasskeyReady(ok);
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, []);

  /* Cooldown countdown for the rate-limit lockout. Last tick resets the
     attempt counter and reopens the form. */
  useEffect(() => {
    if (lockLeft <= 0) return;
    const iv = window.setInterval(() => {
      setLockLeft((s) => Math.max(0, s - 1));
      if (lockLeft === 1) {
        setFails(0);
        setState("idle");
      }
    }, 1000);
    return () => window.clearInterval(iv);
  }, [lockLeft]);

  function submit(e: FormEvent) {
    e.preventDefault();
    if (state !== "idle" && state !== "error") return;
    setState("submitting");
    window.setTimeout(() => {
      if (identityValid(identity) && passwordValid(password)) {
        setFails(0);
        setState("success");
        return;
      }
      const nextFails = fails + 1;
      setFails(nextFails);
      if (nextFails >= 3) {
        setState("locked");
        setLockLeft(LOCK_SECONDS);
      } else {
        setState("error");
      }
    }, 750);
  }

  async function signInWithPasskey() {
    if (!passkeyReady) {
      setPasskeyNote("This browser does not expose WebAuthn platform authenticators — use your password or a social account below.");
      return;
    }
    setPasskeyBusy(true);
    setPasskeyNote(null);
    try {
      const challenge = crypto.getRandomValues(new Uint8Array(32));
      await navigator.credentials.get({
        publicKey: {
          challenge,
          timeout: 30000,
          rpId: window.location.hostname,
          userVerification: "preferred",
        },
      });
      setPasskeyNote("Local authenticator verified (demo) — nothing is exchanged with a server here.");
      setFails(0);
      setState("success");
    } catch {
      setPasskeyNote("No passkey prompt completed — expected in the demo fallback. Use your password or a social account.");
    } finally {
      setPasskeyBusy(false);
    }
  }

  const idBad = state === "error" && !identityValid(identity);
  const pwBad = state === "error" && !idBad && !passwordValid(password);

  if (state === "success") {
    return (
      <div className="mt-8 space-y-4">
        <AuAlert tone="ok" title="Signed in (demo)">
          The demo credentials are verified against a fake Argon2id hash. In production you would land on your account with wallet, orders and KYC unlocked.
        </AuAlert>
        <div className="flex flex-wrap gap-2">
          <ButtonLink href="/auth/passkey/setup" variant="secondary" size="sm">
            Add a passkey for next time
          </ButtonLink>
          <ButtonLink href="/account/security/2fa/setup" variant="secondary" size="sm">
            Set up 2FA
          </ButtonLink>
        </div>
      </div>
    );
  }

  return (
    <div className="mt-8">
      <form noValidate onSubmit={submit} className="flex flex-col gap-4">
        {state === "error" && (
          <AuAlert tone="danger" title="Wrong email/phone or password">
            {"Try the pair you registered — a third consecutive failure starts a short cooldown with a Turnstile check."}
          </AuAlert>
        )}
        {state === "locked" && (
          <AuAlert tone="warn" title="Too many attempts — cooling down">
            <span className="flex flex-wrap items-center gap-2">
              <span className="tnum font-semibold text-warn">Retry in {lockLeft}s</span>
              <AuPips filled={Math.ceil((lockLeft / LOCK_SECONDS) * 10)} total={10} />
            </span>
            <span className="block">
              {"IP velocity limits protect accounts even when you mistype your own password. After the cooldown a Cloudflare Turnstile check may appear."}
            </span>
          </AuAlert>
        )}

        <Input
          id="au-identity"
          label="Email or phone number"
          autoComplete="username"
          value={identity}
          onChange={(e) => setIdentity(e.target.value)}
          error={idBad ? "Enter the email or phone registered to your account." : undefined}
        />

        <div className="flex flex-col gap-1.5">
          <label htmlFor="au-password" className="text-sm font-medium text-ink-soft">
            Password
          </label>
          <div className="relative">
            <input
              id="au-password"
              type={showPw ? "text" : "password"}
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              aria-invalid={pwBad || undefined}
              aria-describedby={pwBad ? "au-password-error" : "au-password-hint"}
              placeholder="••••••••"
              className={`h-12 w-full cursor-text rounded-tile-md border px-4 pr-20 text-ink placeholder:text-ink-faint focus-visible:border-accent focus-visible:outline-hidden ${
                pwBad ? "border-danger" : "border-line bg-card"
              }`}
            />
            <button
              type="button"
              onClick={() => setShowPw((v) => !v)}
              aria-pressed={showPw}
              className="absolute end-2 top-1/2 -translate-y-1/2 cursor-pointer rounded-pill px-3 py-1.5 text-xs font-semibold text-accent transition-colors hover:bg-accent-soft"
            >
              {showPw ? "Hide" : "Show"}
            </button>
          </div>
          {pwBad ? (
            <p id="au-password-error" className="text-xs font-medium text-danger">
              {"That entry was rejected — at least 8 characters with letters and a number passes."}
            </p>
          ) : (
            <p id="au-password-hint" className="text-2xs text-ink-faint">
              {"Demo: any 8+ character password with letters and a number signs in."}
            </p>
          )}
        </div>

        <div className="flex items-center justify-between gap-3">
          <label className="flex cursor-pointer select-none items-center gap-2.5 text-sm text-ink-soft">
            <input
              type="checkbox"
              checked={remember}
              onChange={(e) => setRemember(e.target.checked)}
              className="size-5 shrink-0 cursor-pointer accent-accent"
            />
            Remember this device for 30 days
          </label>
          <Link href="/auth/forgot-password" className="whitespace-nowrap text-sm font-semibold text-accent">
            Forgot password?
          </Link>
        </div>

        <button
          type="submit"
          disabled={state === "submitting" || state === "locked"}
          aria-busy={state === "submitting" || undefined}
          className={buttonClass("primary", "lg")}
        >
          {state === "submitting" && (
            <span
              aria-hidden
              className="size-4 animate-spin rounded-pill border-2 border-current border-t-transparent"
            />
          )}
          {state === "submitting" ? "Checking in…" : "Sign in"}
        </button>
      </form>

      <div className="mt-6 flex items-center gap-3" aria-hidden>
        <span className="h-px flex-1 bg-line" />
        <span className="text-2xs font-semibold uppercase tracking-widest text-ink-faint">or continue with</span>
        <span className="h-px flex-1 bg-line" />
      </div>

      <div className="mt-4">
        <AuSocialProviders />
      </div>

      <div className="mt-4 rounded-tile-md border border-line bg-card-muted p-4">
        <p className="text-xs font-semibold text-ink">One-tap passkey</p>
        <p className="mt-1 text-2xs leading-relaxed text-ink-soft">
          {passkeyNote ?? "Touch ID, Face ID or Windows Hello — phishing-resistant, no password to reuse."}
        </p>
        <button
          type="button"
          onClick={signInWithPasskey}
          disabled={passkeyBusy || state === "submitting"}
          aria-busy={passkeyBusy || undefined}
          className={buttonClass("secondary", "sm", "mt-3 w-full")}
        >
          {passkeyBusy && (
            <span
              aria-hidden
              className="size-4 animate-spin rounded-pill border-2 border-current border-t-transparent"
            />
          )}
          {passkeyBusy
            ? "Waiting for prompt…"
            : passkeyReady
              ? "Sign in with Touch ID / Face ID / Windows Hello"
              : "Sign in with a passkey (checking device…)"}
        </button>
      </div>

      <p className="mt-5 text-center text-sm text-ink-soft">
        {"Don't have an account? "}
        <Link href="/auth/register" className="font-semibold text-accent">
          Sign up
        </Link>
      </p>
    </div>
  );
}
