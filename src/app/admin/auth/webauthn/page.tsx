/* PAGE-084 done — /admin/auth/webauthn */

import { AcAuthSplit, AcAuthStrip } from "@/components/admin-catalog/AcAuthShell";
import { AcAuthWebauthn } from "@/components/admin-catalog/AcAuthWebauthn";

export const metadata = { title: "Hardware key challenge" };

export default function AdminWebauthnPage() {
  return (
    <>
      <AcAuthStrip verification="Mandatory FIDO2 hardware ceremony for every administrative role" />
      <AcAuthSplit
        aside={
          <>
            <div>
              <p className="mb-1 text-2xs font-semibold tracking-widest text-ink-faint uppercase">
                Zero-trust perimeter · step 2 of 3
              </p>
              <p className="font-display text-lg font-bold text-ink">Keys never leave your pocket</p>
              <p className="mt-2 text-sm text-ink-soft">
                Cryptographic possessions beat knowledge. The RP hash is pinned to
                admin.slix.internal, so a phishing kit cannot replay your tap anywhere else.
              </p>
            </div>
            <ul className="space-y-3">
              {[
                { t: "YubiKey 5 / FIDO2 required", b: "Certified-only policy; magic links forbidden." },
                { t: "Resident credentials", b: "Discoverable keys survive credential wipe re-imaging." },
                { t: "Two enrolled minimum", b: "Primary token plus a vault backup — enrollment requires two live key check-ins." },
              ].map((r) => (
                <li key={r.t} className="rounded-tile-md bg-sky p-4">
                  <p className="text-[13px] font-semibold text-ink">{r.t}</p>
                  <p className="mt-0.5 text-xs text-ink-soft">{r.b}</p>
                </li>
              ))}
            </ul>
          </>
        }
      >
        <AcAuthWebauthn />
      </AcAuthSplit>
    </>
  );
}
