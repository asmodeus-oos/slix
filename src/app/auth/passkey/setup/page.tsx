/* PAGE-048 done — /auth/passkey/setup */

import { Tile } from "@/components/ui/tile";
import { AuthShellLayout, bentoDelay } from "@/components/auth/auth-shell";
import { AuAuthHeading } from "@/components/auth/auth-heading";
import { AuTrustPanel } from "@/components/auth/trust-panel";
import { AuPasskeyPanel } from "./passkey-panel";

export const metadata = {
  title: "Passkeys",
  description:
    "Register FIDO2/WebAuthn biometric authenticators — Touch ID, Face ID, Windows Hello — for phishing-resistant sign-in.",
};

/* Passkey registration surface: naming + platform-authenticator prompt on
   the left, a live passkey list and phishing explainer on the right.      */
export default function PasskeySetupPage() {
  return (
    <AuthShellLayout>
      <div className="grid gap-3 md:grid-cols-12 md:gap-4">
        <Tile
          tint="card"
          className="bento-in col-span-12 p-6 md:col-span-7 md:p-8"
          style={bentoDelay(0)}
        >
          <AuAuthHeading
            eyebrow="Account security"
            title="Add a passkey"
            sub="A passkey lives in your device's secure hardware — there is no password to phish, reuse or leak. Next sign-in becomes one tap."
          />
          <div className="mt-8 max-w-md">
            <AuPasskeyPanel />
          </div>
        </Tile>

        <div className="col-span-12 flex flex-col gap-3 md:col-span-5">
          <AuTrustPanel
            badge="FIDO2 / WebAuthn standard"
            eyebrow="Why passkeys"
            title="Phishing-resistant by design"
            items={[
              {
                t: "Bound to this site only",
                x: "The key pair is scoped to slix.gg — fake look-alike domains simply cannot ask your device to sign.",
              },
              {
                t: "Nothing to intercept",
                x: "The private key never leaves your secure enclave; servers only ever see a signed challenge.",
              },
              {
                t: "Fallbacks stay alive",
                x: "Passwords and social sign-in keep working — a passkey is an upgrade, not a lock-out.",
              },
              {
                t: "Recovery handled",
                x: "Lose every device? Password recovery re-issues access and you re-enroll in seconds.",
              },
            ]}
          />
        </div>
      </div>
    </AuthShellLayout>
  );
}
