/* PAGE-043 done — /auth/login */

import { Tile } from "@/components/ui/tile";
import { AuthShellLayout, bentoDelay } from "@/components/auth/auth-shell";
import { AuAuthHeading } from "@/components/auth/auth-heading";
import { AuTrustPanel } from "@/components/auth/trust-panel";
import { LoginForm } from "./login-form";

export const metadata = {
  title: "Sign in",
  description: "Secure Slix sign-in with credentials, WebAuthn passkeys and social providers.",
};

export default function LoginPage() {
  return (
    <AuthShellLayout>
      <div className="grid gap-3 md:grid-cols-12 md:gap-4">
        <Tile
          tint="card"
          className="bento-in col-span-12 p-6 md:col-span-7 md:p-8"
          style={bentoDelay(0)}
        >
          <AuAuthHeading
            eyebrow="Welcome back"
            title="Sign in to Slix"
            sub="Credentials, a passkey or a social account — your top-up history, wallet and orders in one place."
          />
          <LoginForm />
        </Tile>

        <div className="col-span-12 flex flex-col gap-3 md:col-span-5">
          <div className="bento-in" style={bentoDelay(1)}>
            <AuTrustPanel />
          </div>
          <Tile
            tint="butter"
            className="bento-in flex items-start gap-4 p-5"
            style={bentoDelay(2)}
          >
            <div>
              <p className="font-display font-bold text-ink">Stuck out there?</p>
              <p className="mt-1 text-sm text-ink-soft">
                Reset help takes one email, and signing in never reveals whether an address is registered.
              </p>
            </div>
          </Tile>
        </div>
      </div>
    </AuthShellLayout>
  );
}
