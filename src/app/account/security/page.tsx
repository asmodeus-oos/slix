/* PAGE-063 done — /account/security (health score, sessions, password, passkeys)
   NOTE: /account/security/2fa/setup is owned by another agent — linked, not built. */

import Link from "next/link";
import { Check, Clock, Shield, ShieldCheck, X } from "@/components/icon";
import { Badge } from "@/components/ui/badge";
import { Tile } from "@/components/ui/tile";
import { Button, ButtonLink } from "@/components/ui/button";
import { AcPageTitle } from "@/components/account/kit";
import { AC_PASSES, AC_SECURITY_SCORE, AC_SESSIONS } from "@/components/account/demo-data";

export const metadata = { title: "Security" };

const STRENGTH = [
  { label: "Weak", done: false },
  { label: "Okay", done: false },
  { label: "Good", done: true },
  { label: "Excellent", done: true },
];

export default function SecurityPage() {
  return (
    <div className="grid gap-3 md:grid-cols-12 md:gap-4">
      <div className="md:col-span-12">
        <AcPageTitle
          eyebrow="Account"
          title="Security center"
          intro="Password, passkeys, two-factor and session control — everything a password-hoarder needs, nothing they don't."
        />
      </div>

      {/* Health score */}
      <Tile tint="sage" className="flex items-center gap-5 p-6 md:col-span-5">
        <div
          role="img"
          aria-label={`Security health score ${AC_SECURITY_SCORE} of 100`}
          className="relative shrink-0"
        >
          <svg viewBox="0 0 84 84" className="size-24 -rotate-90">
            <circle cx="42" cy="42" r="34" fill="none" strokeWidth="9" className="stroke-card" />
            <circle
              cx="42" cy="42" r="34" fill="none" strokeWidth="9" strokeLinecap="round"
              className="stroke-ok"
              strokeDasharray={`${(AC_SECURITY_SCORE / 100) * 2 * Math.PI * 34} ${2 * Math.PI * 34}`}
            />
          </svg>
          <p className="tnum absolute inset-0 flex rotate-90 items-center justify-center font-display text-xl font-bold text-ink">
            {AC_SECURITY_SCORE}<span className="text-xs font-semibold text-ink-faint">/100</span>
          </p>
        </div>
        <div>
          <p className="font-display text-lg font-bold text-ink">Security health</p>
          <p className="mt-1 text-sm leading-relaxed text-ink-soft">
            Great so far. Enable 2FA and rotate any stale session to reach 100.
          </p>
          <ButtonLink href="/account/security/2fa/setup" variant="accent" size="sm" className="mt-3">
            Enable 2FA
          </ButtonLink>
        </div>
      </Tile>

      {/* 2FA + passkey status */}
      <div className="grid gap-3 md:col-span-7 md:grid-cols-2">
        <Tile tint="card" className="flex flex-col p-5">
          <p className="flex items-center gap-2 text-sm font-semibold text-ink">
            <Shield className="size-4 text-warn" aria-hidden /> Two-factor authentication
          </p>
          <p className="tnum mt-1 text-xs text-ink-soft">Status: not enabled</p>
          <p className="mt-1 text-2xs leading-relaxed text-ink-faint">
            TOTP app or SMS codes. Adds 15 points to your health score.
          </p>
          <Link
            href="/account/security/2fa/setup"
            className="mt-auto inline-flex min-h-11 items-center gap-1 pt-2 text-sm font-semibold text-accent"
          >
            Start 2FA setup
          </Link>
        </Tile>
        <Tile tint="card" className="flex flex-col p-5">
          <p className="flex items-center gap-2 text-sm font-semibold text-ink">
            <ShieldCheck className="size-4 text-ok" aria-hidden /> Passkeys
          </p>
          <p className="tnum mt-1 text-xs text-ink-soft">{AC_PASSES.length} passkey registered</p>
          <ul className="mt-2 space-y-1.5">
            {AC_PASSES.map((p) => (
              <li key={p.key} className="flex items-center justify-between rounded-tile-md bg-card-muted px-3 py-2 text-xs">
                <span className="font-medium text-ink">{p.name}</span>
                <span className="tnum text-ink-faint">since {p.added}</span>
              </li>
            ))}
          </ul>
          <Button variant="secondary" size="sm" className="mt-auto">Add passkey</Button>
        </Tile>
      </div>

      {/* Password change */}
      <Tile tint="card-muted" className="p-6 md:col-span-12">
        <h2 className="font-display text-xl font-bold text-ink">Change password</h2>
        <div className="mt-4 flex flex-wrap items-baseline gap-3">
          <div className="h-2 w-40 overflow-hidden rounded-pill bg-card">
            <div className="h-full w-3/4 rounded-pill bg-ok" />
          </div>
          <p aria-live="polite" className="text-xs font-semibold text-warn">
            Pattern preview — strength meter shown for {STRENGTH.filter((s) => s.done).map((s) => s.label).join(" → ")} states
          </p>
        </div>
        <div className="mt-4 grid gap-3 sm:grid-cols-3">
          <label className="flex flex-col gap-1.5 sm:col-span-1">
            <span className="text-sm font-medium text-ink-soft">Current password</span>
            <input type="password" autoComplete="current-password" className="h-12 rounded-tile-md border border-line bg-card px-4 text-ink focus-visible:border-accent focus-visible:outline-hidden" />
          </label>
          <label className="flex flex-col gap-1.5">
            <span className="text-sm font-medium text-ink-soft">New password</span>
            <input type="password" autoComplete="new-password" className="h-12 rounded-tile-md border border-line bg-card px-4 text-ink focus-visible:border-accent focus-visible:outline-hidden" />
          </label>
          <label className="flex flex-col gap-1.5">
            <span className="text-sm font-medium text-ink-soft">Confirm new password</span>
            <input type="password" autoComplete="new-password" className="h-12 rounded-tile-md border border-line bg-card px-4 text-ink focus-visible:border-accent focus-visible:outline-hidden" />
          </label>
        </div>
        <Button size="md" className="mt-5">Update password</Button>
        <p className="mt-3 text-2xs text-ink-faint">Re-authentication required. Sessions on other devices stay active until signed out manually.</p>
      </Tile>

      {/* Sessions */}
      <Tile tint="card" className="p-6 md:col-span-12">
        <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
          <h2 className="font-display text-xl font-bold text-ink">Active sessions</h2>
          <Badge tone="ok"><Check className="size-3" aria-hidden /> <span className="tnum">{AC_SESSIONS.length}</span> devices</Badge>
        </div>
        <div
          tabIndex={0}
          role="region"
          aria-label="Active sessions table"
          className="overflow-x-auto"
        >
          <table className="w-full min-w-[44rem] text-start text-sm">
            <caption className="sr-only">Devices currently signed into your Slix account</caption>
            <thead>
              <tr className="border-b border-line text-2xs tracking-widest text-ink-faint uppercase">
                <th scope="col" className="py-2.5 pe-4 text-start font-semibold">Device</th>
                <th scope="col" className="tnum px-3 py-2.5 text-start font-semibold">IP</th>
                <th scope="col" className="px-3 py-2.5 text-start font-semibold">Location</th>
                <th scope="col" className="px-3 py-2.5 text-start font-semibold">Last active</th>
                <th scope="col" className="py-2.5 text-end font-semibold"><span className="sr-only">Actions</span></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {AC_SESSIONS.map((s) => (
                <tr key={s.device} className="transition-colors hover:bg-card-muted">
                  <td className="py-3 pe-4">
                    <p className="font-semibold text-ink">
                      {s.device}
                      {s.current && <Badge tone="accent" dot={false} className="ms-2">This device</Badge>}
                    </p>
                    <p className="text-xs text-ink-soft">{s.browser}</p>
                  </td>
                  <td className="tnum px-3 py-3 font-mono text-xs text-ink-soft">{s.ip}</td>
                  <td className="px-3 py-3 text-ink-soft">{s.location}</td>
                  <td className="px-3 py-3 text-ink-soft">{s.lastActive}</td>
                  <td className="py-3 text-end">
                    <button
                      type="button"
                      disabled={s.current}
                      className="inline-flex min-h-9 cursor-pointer items-center gap-1 rounded-pill px-2 text-xs font-semibold text-danger disabled:cursor-not-allowed disabled:opacity-45"
                    >
                      <X className="size-3.5" aria-hidden /> Sign out
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="mt-5 flex flex-wrap items-center gap-3 rounded-tile-md bg-danger-soft p-4">
          <p className="flex-1 text-sm text-ink-soft">
            <Clock className="me-1.5 inline size-4 text-danger" aria-hidden />
            Remote lockout kills every session except this one — useful after a wave of recovery-code attempts.
          </p>
          <Button variant="danger" size="sm">Log out all other devices</Button>
        </div>
      </Tile>
    </div>
  );
}
