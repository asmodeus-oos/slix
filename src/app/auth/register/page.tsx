/* PAGE-044 done — /auth/register */

import { Tile } from "@/components/ui/tile";
import { AuthShellLayout, bentoDelay } from "@/components/auth/auth-shell";
import { AuAuthHeading } from "@/components/auth/auth-heading";
import { AuTrustPanel } from "@/components/auth/trust-panel";
import { RegisterForm } from "./register-form";

export const metadata = {
  title: "Create account",
  description: "Join Slix with a strength-metered password, referral code and full consent.",
};

export default function RegisterPage() {
  return (
    <AuthShellLayout>
      <div className="grid gap-3 md:grid-cols-12 md:gap-4">
        <Tile
          tint="card"
          className="bento-in col-span-12 p-6 md:col-span-7 md:p-8"
          style={bentoDelay(0)}
        >
          <AuAuthHeading
            eyebrow="New here"
            title="Create your Slix account"
            sub="One account for game top-ups, gift cards, orders and a growing wallet — with fraud-aware guards from the first click."
          />
          <RegisterForm />
        </Tile>

        <div className="col-span-12 flex flex-col gap-3 md:col-span-5">
          <div className="bento-in" style={bentoDelay(1)}>
            <AuTrustPanel
              title="What registration never leaks"
              badge="Anti-enumeration by design"
              items={[
                {
                  t: "No existence reveals",
                  x: "Reset, verify and resend flows answer identically whether the address is registered or not.",
                },
                {
                  t: "Strength-metered passwords",
                  x: "Live entropy checks on length, case, digits and symbols before anything is submitted.",
                },
                {
                  t: "Argon2id from day one",
                  x: "Passwords are hashed with memory-hard Argon2id before they ever touch storage.",
                },
                {
                  t: "Rate-limited everywhere",
                  x: "Sign-up, lookup and resend endpoints throttle by IP velocity and account.",
                },
              ]}
            />
          </div>
        </div>
      </div>
    </AuthShellLayout>
  );
}
