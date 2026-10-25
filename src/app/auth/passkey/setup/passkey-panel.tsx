"use client";

import { useEffect, useState, type FormEvent } from "react";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { buttonClass } from "@/components/ui/button";
import { AuAlert } from "@/components/auth/alert";

/* Passkey panel — device naming + WebAuthn registration prompt (demo).
   Real create() is attempted when a platform authenticator exists;
   any failure falls back to a clearly-labelled simulated entry so the
   list flow is always demonstrable.                                     */

type PasskeyRow = {
  id: string;
  name: string;
  created: string;
  lastUsed: string;
  current: boolean;
  simulated?: boolean;
};

const SEED_PASSKEYS: PasskeyRow[] = [
  {
    id: "A7F3-KP91",
    name: "Vlad's MacBook Air",
    created: "Oct 25, 2026",
    lastUsed: "Today",
    current: true,
  },
  {
    id: "C2M8-DXR4",
    name: "iPhone 15 Pro",
    created: "Sep 3, 2026",
    lastUsed: "3 days ago",
    current: false,
  },
  {
    id: "E94Q-TN27",
    name: "YubiKey 5C",
    created: "Jun 19, 2026",
    lastUsed: "6 weeks ago",
    current: false,
  },
];

type State = "idle" | "creating" | "done" | "error";

export function AuPasskeyPanel() {
  const [state, setState] = useState<State>("idle");
  const [name, setName] = useState("");
  const [note, setNote] = useState<string | null>(null);
  const [deviceSupport, setDeviceSupport] = useState<"checking" | "yes" | "no">("checking");
  const [keys, setKeys] = useState<PasskeyRow[]>(SEED_PASSKEYS);

  /* WebAuthn feature detection — client-only, never breaks SSR. */
  useEffect(() => {
    let alive = true;
    const api: typeof PublicKeyCredential | undefined = window.PublicKeyCredential;
    api?.isUserVerifyingPlatformAuthenticatorAvailable
      ?.()
      .then((ok) => {
        if (alive) setDeviceSupport(ok ? "yes" : "no");
      })
      .catch(() => {
        if (alive) setDeviceSupport("no");
      });
    return () => {
      alive = false;
    };
  }, []);

  async function register(e: FormEvent) {
    e.preventDefault();
    if (state === "creating") return;
    const label = name.trim() || "My device";
    setState("creating");
    setNote(null);

    try {
      const challenge = crypto.getRandomValues(new Uint8Array(32));
      await navigator.credentials.create({
        publicKey: {
          challenge,
          timeout: 30000,
          rp: { name: "Slix" },
          user: {
            id: crypto.getRandomValues(new Uint8Array(16)),
            name: "slix-player",
            displayName: "Slix player",
          },
          pubKeyCredParams: [
            { alg: -7, type: "public-key" },
            { alg: -257, type: "public-key" },
          ],
          authenticatorSelection: {
            residentKey: "preferred",
            userVerification: "preferred",
          },
        },
      });
      setKeys((prev) => [
        { id: `D${Math.floor(Math.random() * 9000 + 1000)}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`, name: label, created: "Just now", lastUsed: "Never", current: deviceSupport === "yes" },
        ...prev,
      ]);
      setNote("Authenticator agreed to the challenge (demo) — the credential was registered under the name you chose.");
      setState("done");
    } catch {
      setKeys((prev) => [
        {
          id: `S${Math.floor(Math.random() * 9000 + 1000)}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`,
          name: label,
          created: "Just now",
          lastUsed: "Never",
          current: false,
          simulated: true,
        },
        ...prev,
      ]);
      setNote(
        "No platform prompt completed in this browser, so a simulated entry was added instead — the real enrollment would talk to the secure hardware here."
      );
      setState("done");
    }
  }

  const supportLine =
    deviceSupport === "yes"
      ? "This browser exposes a platform authenticator — Touch ID / Face ID / Windows Hello is ready to use."
      : deviceSupport === "no"
        ? "No platform authenticator found here — registration will fall back to a simulated entry for the demo."
        : "Checking what your device can do…";

  return (
    <div className="space-y-5">
      <form noValidate onSubmit={register} className="space-y-4">
        <Input
          id="au-passkey-name"
          label="Name this device"
          autoComplete="off"
          placeholder="e.g. Vlad's MacBook Air"
          value={name}
          onChange={(e) => setName(e.target.value)}
          hint="Pick something recognizable — this is what the passkey list shows later."
        />

        <button
          type="submit"
          disabled={state === "creating"}
          aria-busy={state === "creating" || undefined}
          className={buttonClass("primary", "lg")}
        >
          {state === "creating" && (
            <span
              aria-hidden
              className="size-4 animate-spin rounded-pill border-2 border-current border-t-transparent"
            />
          )}
          {state === "creating"
            ? "Waiting for your device…"
            : deviceSupport === "yes"
              ? "Register with Touch ID / Face ID / Windows Hello"
              : "Register a passkey (demo fallback)"}
        </button>
        <p className="text-2xs leading-relaxed text-ink-faint">{supportLine}</p>
      </form>

      {note && state !== "creating" && (
        <AuAlert tone={state === "error" ? "danger" : "info"} title={state === "error" ? "Prompt failed" : "Passkey added"}>
          {note}
        </AuAlert>
      )}

      <div>
        <p className="text-2xs font-semibold tracking-widest text-ink-faint uppercase">Your passkeys</p>
        <ul className="mt-2 overflow-hidden rounded-tile-md border border-line">
          {keys.map((k, i) => (
            <li
              key={k.id}
              className={`flex items-center justify-between gap-3 px-4 py-3.5 ${
                i > 0 ? "border-t border-line" : ""
              } ${k.simulated ? "bg-card-muted" : "bg-card"}`}
            >
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-ink">{k.name}</p>
                <p className="tnum mt-0.5 text-2xs text-ink-faint">
                  ID {k.id} · created {k.created} · last used {k.lastUsed}
                </p>
              </div>
              <span className="shrink-0">
                {k.simulated ? (
                  <Badge tone="warn" dot={false}>Simulated</Badge>
                ) : k.current ? (
                  <Badge tone="ok">This device</Badge>
                ) : (
                  <Badge tone="neutral" dot={false}>Backup</Badge>
                )}
              </span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
