/* PAGE-087 done — /admin/auth/rotate-credentials */

import { AcAuthSplit, AcAuthStrip } from "@/components/admin-catalog/AcAuthShell";
import { AcAuthRotate } from "@/components/admin-catalog/AcAuthRotate";

export const metadata = { title: "Rotate credentials" };

export default function AdminRotatePage() {
  return (
    <>
      <AcAuthStrip verification="Enforced 90-day rotation + hardware re-attestation gate" />
      <AcAuthSplit
        aside={
          <>
            <div>
              <p className="mb-1 text-2xs font-semibold tracking-widest text-ink-faint uppercase">
                Credential hygiene · in-session
              </p>
              <p className="font-display text-lg font-bold text-ink">90 days, then a new secret</p>
              <p className="mt-2 text-sm text-ink-soft">
                Long-lived secrets go stale. Rotation closes the window for a leaked password to be
                quietly useful, and re-binds your hardware key in the same motion.
              </p>
            </div>
            <div className="rounded-tile-md bg-sage p-4">
              <p className="text-[13px] font-semibold text-ink">History guard</p>
              <p className="mt-1 text-xs text-ink-soft">
                The last <span className="font-semibold text-ink">12</span> hashes stay visible to
                the checker. Similar-but-different twists count as reuse — password1 → password2 is a
                known criminal.
              </p>
            </div>
            <p className="text-2xs text-ink-faint">
              Expiry countdown uses UTC. Delegated rotations are not permitted — the rotation binds
              the human, not the workstation.
            </p>
          </>
        }
      >
        <AcAuthRotate />
      </AcAuthSplit>
    </>
  );
}
