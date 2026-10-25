"use client";

import { useState } from "react";
import { Fingerprint, Plus, ShieldCheck, User, AlertTriangle } from "@/components/icon";
import { Badge } from "@/components/ui/badge";
import { Tile } from "@/components/ui/tile";
import type { Role, Staff } from "./ag-demo";
import { ROLE_LABEL, ROLE_SUMMARY, STAFF, timeAgo } from "./ag-demo";

/* PAGE-150 — staff directory, granular role assignment, mandatory-2FA.
   SUPER_ADMIN rows stop the 2FA toggle from ever disabling; invite strip
   appends a local pending row. Last-active comes from seeded minutes.      */

const STATUS_TONE: Record<Staff["status"], "ok" | "accent" | "danger"> = {
  active: "ok",
  invited: "accent",
  suspended: "danger",
};

function initials(name: string): string {
  return name
    .split(" ")
    .map((p) => p[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
}

export function AgTeamDirectory() {
  const [rows, setRows] = useState<Staff[]>(STAFF);
  const [inviteEmail, setInviteEmail] = useState("");
  const [inviteRole, setInviteRole] = useState<Role>("SUPPORT_LEAD");
  const [inviteError, setInviteError] = useState<string | null>(null);

  const patchRole = (id: string, role: Role) =>
    setRows((prev) => prev.map((s) => (s.id === id ? { ...s, role } : s)));

  const patchTwofa = (id: string, twofa: boolean) =>
    setRows((prev) => prev.map((s) => (s.id === id ? { ...s, twofa } : s)));

  const invite = () => {
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(inviteEmail)) {
      setInviteError("Enter a valid staff email address.");
      return;
    }
    if (rows.some((r) => r.email.toLowerCase() === inviteEmail.trim().toLowerCase())) {
      setInviteError("That email is already on the team.");
      return;
    }
    setInviteError(null);
    setRows((prev) => [
      {
        id: `st-new-${prev.length + 1}`,
        name: inviteEmail.split("@")[0],
        email: inviteEmail.trim(),
        role: inviteRole,
        twofa: false,
        lastActiveMin: null,
        status: "invited",
      },
      ...prev,
    ]);
    setInviteEmail("");
  };

  const missingTwofa = rows.filter((r) => !r.twofa && r.status === "active");

  return (
    <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_minmax(0,340px)]">
      {/* ── Staff table + invite strip ── */}
      <div className="flex flex-col gap-4">
        <Tile tint="sky" className="flex flex-wrap items-center gap-3 border border-line p-4">
          <div className="flex h-11 flex-1 min-w-56 items-center gap-2 rounded-pill border border-line bg-card px-4">
            <User className="size-3.5 shrink-0 text-ink-faint" aria-hidden />
            <label htmlFor="invite-email" className="sr-only">Staff email to invite</label>
            <input
              id="invite-email"
              type="email"
              value={inviteEmail}
              onChange={(e) => {
                setInviteEmail(e.target.value);
                setInviteError(null);
              }}
              placeholder="name@slix.gg"
              className="w-full bg-transparent text-[13px] text-ink placeholder:text-ink-faint focus-visible:outline-hidden"
            />
          </div>
          <label htmlFor="invite-role" className="sr-only">Role for new invitee</label>
          <select
            id="invite-role"
            value={inviteRole}
            onChange={(e) => setInviteRole(e.target.value as Role)}
            className="h-11 cursor-pointer rounded-pill border border-line bg-card px-4 text-[13px] text-ink focus-visible:border-accent focus-visible:outline-hidden"
          >
            {(Object.keys(ROLE_LABEL) as Role[]).map((r) => (
              <option key={r} value={r}>{ROLE_LABEL[r]}</option>
            ))}
          </select>
          <button
            type="button"
            onClick={invite}
            className="flex h-11 cursor-pointer items-center gap-2 rounded-pill bg-ink px-5 text-xs font-semibold text-canvas transition-colors hover:bg-ink/85 active:scale-[0.98]"
          >
            <Plus className="size-3.5" aria-hidden /> Send invite
          </button>
          {inviteError && (
            <p className="flex w-full items-center gap-1.5 text-xs font-semibold text-danger">
              <AlertTriangle className="size-3.5" aria-hidden /> {inviteError}
            </p>
          )}
        </Tile>

        <Tile tint="card" className="overflow-hidden border border-line">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line px-4 py-3">
            <h2 className="font-display text-base font-bold text-ink">Staff directory</h2>
            <span className="tnum text-2xs text-ink-soft">{rows.length} accounts · {rows.filter((r) => r.status === "active").length} active</span>
          </div>
          <div className="overflow-x-auto" tabIndex={0} role="region" aria-label="Staff directory table">
            <table className="w-full min-w-[700px] text-[13px]">
              <caption className="sr-only">Staff accounts with role, 2FA enforcement and last-active stamps</caption>
              <thead>
                <tr className="text-start text-2xs uppercase tracking-widest text-ink-faint">
                  <th scope="col" className="px-4 py-2 text-start font-semibold">Staff</th>
                  <th scope="col" className="px-3 py-2 text-start font-semibold">Role</th>
                  <th scope="col" className="px-3 py-2 text-center font-semibold">2FA enforced</th>
                  <th scope="col" className="px-3 py-2 text-start font-semibold">Last active</th>
                  <th scope="col" className="px-3 py-2 text-center font-semibold">State</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((s) => (
                  <tr key={s.id} className="h-11 border-b border-line/60 last:border-0 hover:bg-card-muted/60">
                    <td className="px-4 py-2">
                      <div className="flex items-center gap-2.5">
                        <span className="tnum flex size-8 shrink-0 items-center justify-center rounded-pill bg-sand text-2xs font-bold text-ink" aria-hidden>
                          {initials(s.name)}
                        </span>
                        <div className="min-w-0">
                          <p className="truncate font-semibold text-ink">{s.name}</p>
                          <p className="truncate text-2xs text-ink-faint">{s.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-3 py-2">
                      <label className="sr-only" htmlFor={`role-${s.id}`}>Role for {s.name}</label>
                      <select
                        id={`role-${s.id}`}
                        value={s.role}
                        disabled={s.status === "invited"}
                        onChange={(e) => patchRole(s.id, e.target.value as Role)}
                        className="h-9 w-40 cursor-pointer rounded-pill border border-line bg-card px-3 text-xs text-ink focus-visible:border-accent focus-visible:outline-hidden disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        {(Object.keys(ROLE_LABEL) as Role[]).map((r) => (
                          <option key={r} value={r}>{ROLE_LABEL[r]}</option>
                        ))}
                      </select>
                    </td>
                    <td className="px-3 py-2">
                      <div className="flex justify-center">
                        <button
                          type="button"
                          role="switch"
                          aria-checked={s.twofa}
                          aria-label={`Two-factor enforcement for ${s.name}`}
                          disabled={s.role === "SUPER_ADMIN" || s.status === "invited"}
                          onClick={() => patchTwofa(s.id, !s.twofa)}
                          className={`relative h-6 w-11 cursor-pointer rounded-pill border border-line transition-colors disabled:cursor-not-allowed ${
                            s.twofa ? "bg-ok" : "bg-card-muted"
                          } ${s.role === "SUPER_ADMIN" ? "opacity-80" : ""}`}
                        >
                          <span
                            aria-hidden
                            className={`absolute top-0.5 size-4.5 rounded-pill bg-canvas shadow-tile transition-transform ${
                              s.twofa ? "translate-x-5.5" : "translate-x-0.5"
                            }`}
                          />
                        </button>
                      </div>
                    </td>
                    <td className="px-3 py-2">
                      {s.status === "invited" ? (
                        <span className="text-2xs text-ink-faint">invite pending</span>
                      ) : (
                        <span className="tnum text-ink-soft">{timeAgo(s.lastActiveMin)}</span>
                      )}
                    </td>
                    <td className="px-3 py-2">
                      <div className="flex justify-center gap-1.5">
                        <Badge tone={STATUS_TONE[s.status]}>{s.status}</Badge>
                        {!s.twofa && s.status === "active" && (
                          <span title="Active admin without enforced 2FA">
                            <AlertTriangle className="size-3.5 text-warn" aria-label="2FA gap" />
                          </span>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Tile>
      </div>

      {/* ── Side: enforcement policy + role legend ── */}
      <div className="flex flex-col gap-4">
        <Tile tint="blush" className="border border-line p-5">
          <h2 className="flex items-center gap-2 font-display text-base font-bold text-ink">
            <Fingerprint className="size-4" aria-hidden /> Mandatory 2FA
          </h2>
          <div className="mt-3 flex flex-col gap-2 text-[13px]">
            <p className="flex items-center justify-between rounded-tile-md bg-card/70 px-3 py-2.5">
              <span className="font-semibold text-ink">Perimeter 2FA</span>
              <Badge tone="ok">required · locked</Badge>
            </p>
            <p className="rounded-tile-md bg-card/70 px-3 py-2.5 text-2xs text-ink-soft">
              All nine perimeter pages (Phase 8) already demand a second factor before issuance. The directory
              additionally enforces scoped 2FA per console session.
            </p>
            {missingTwofa.length > 0 && (
              <p className="flex items-start gap-2 rounded-tile-md bg-warn-soft px-3 py-2 text-2xs font-semibold text-warn">
                <AlertTriangle className="mt-0.5 size-3.5 shrink-0" aria-hidden />
                <span className="tnum">{missingTwofa.length}</span>&nbsp;active admin
                {missingTwofa.length === 1 ? "" : "s"} without 2FA enrolment — {missingTwofa.map((m) => m.name).join(", ")}
              </p>
            )}
          </div>
        </Tile>

        <Tile tint="card" className="border border-line p-5">
          <h2 className="flex items-center gap-2 font-display text-base font-bold text-ink">
            <ShieldCheck className="size-4" aria-hidden /> Role legend
          </h2>
          <ul className="mt-3 flex flex-col gap-2">
            {ROLE_SUMMARY.map((r) => (
              <li key={r.role} className="rounded-tile-md bg-card-muted px-3 py-2">
                <p className="text-xs font-bold text-ink">{ROLE_LABEL[r.role]}</p>
                <p className="mt-0.5 text-2xs text-ink-soft">{r.blurb}</p>
              </li>
            ))}
          </ul>
        </Tile>
      </div>
    </div>
  );
}
