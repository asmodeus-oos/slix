/* PAGE-085 done — /admin/auth/totp */

import { AcAuthSplit, AcAuthStrip } from "@/components/admin-catalog/AcAuthShell";
import { AcAuthTotp } from "@/components/admin-catalog/AcAuthTotp";

export const metadata = { title: "Authenticator challenge" };

export default function AdminTotpPage() {
  return (
    <>
      <AcAuthStrip verification="Multi-factor defense in depth — depth two" />
      <AcAuthSplit
        aside={
          <>
            <div>
              <p className="mb-1 text-2xs font-semibold tracking-widest text-ink-faint uppercase">
                Zero-trust perimeter · step 3 of 3
              </p>
              <p className="font-display text-lg font-bold text-ink">Something only you hold</p>
              <p className="mt-2 text-sm text-ink-soft">
                A hardware key proves possession; the rotating code proves a live human is steering.
                Recovery codes are the audited seatbelt if the authenticator is gone.
              </p>
            </div>
            <div className="rounded-tile-md bg-butter p-4 text-xs text-ink-soft">
              <p className="text-[13px] font-semibold text-ink">Recovery posture</p>
              <p className="mt-1">
                Sheets print with 8 single-use codes. Every burn is logged with operator, device and
                window; the sheet re-issues automatically at rotation.
              </p>
            </div>
            <p className="text-2xs text-ink-faint">
              Need hardware alternatives? Officer-mediated break-glass exists for exactly this —
              the regular lane does not bend.
            </p>
          </>
        }
      >
        <AcAuthTotp />
      </AcAuthSplit>
    </>
  );
}
