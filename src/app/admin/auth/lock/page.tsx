/* PAGE-088 done — /admin/auth/lock */

import { AcAuthSplit, AcAuthStrip } from "@/components/admin-catalog/AcAuthShell";
import { AcAuthLock } from "@/components/admin-catalog/AcAuthLock";

export const metadata = { title: "Screen lock" };

export default function AdminLockPage() {
  return (
    <>
      <AcAuthStrip verification="15-minute inactivity lock — console state frozen, never discarded" />
      <AcAuthSplit
        aside={
          <>
            <div>
              <p className="mb-1 text-2xs font-semibold tracking-widest text-ink-faint uppercase">
                Session guard · auto-lock
              </p>
              <p className="font-display text-lg font-bold text-ink">Walk away without regret</p>
              <p className="mt-2 text-sm text-ink-soft">
                Fifteen minutes idle and the workstation locks itself. Cart drafts, stock overrides
                and payout reviews survive unchanged; returning takes a PIN or a biometric tap.
              </p>
            </div>
            <ul className="space-y-3">
              {[
                { t: "State snapshotting", b: "The freeze captures scroll, open forms and unsaved notes in the session key." },
                { t: "Audit on lock", b: "Lock and unlock events land in the security trail with device + timestamp." },
                { t: "No shoulder-surfing", b: "Content redacts to tiles; nothing readable renders until re-auth succeeds." },
              ].map((r) => (
                <li key={r.t} className="rounded-tile-md bg-sage p-4">
                  <p className="text-[13px] font-semibold text-ink">{r.t}</p>
                  <p className="mt-0.5 text-xs text-ink-soft">{r.b}</p>
                </li>
              ))}
            </ul>
            <p className="text-2xs text-ink-faint">
              Farther than your lunch break? Break-glass exists, but the honest move is simply
              signing in again.
            </p>
          </>
        }
      >
        <AcAuthLock />
      </AcAuthSplit>
    </>
  );
}
