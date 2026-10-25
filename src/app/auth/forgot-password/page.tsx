/* PAGE-046 done — /auth/forgot-password */

import { Tile } from "@/components/ui/tile";
import { AuthShellLayout, bentoDelay } from "@/components/auth/auth-shell";
import { AuAuthHeading } from "@/components/auth/auth-heading";
import { AuForgotForm } from "./forgot-form";

export const metadata = {
  title: "Forgot password",
  description:
    "Request a time-limited password reset link by email or SMS — with anti-enumeration protection.",
};

/* Narrow request column + a process explainer. Replies are deliberately
   identical whether or not the address exists (anti-enumeration).         */
export default function ForgotPasswordPage() {
  return (
    <AuthShellLayout>
      <div className="grid gap-3 md:grid-cols-12 md:gap-4">
        <Tile
          tint="card"
          className="bento-in col-span-12 p-6 md:col-span-7 md:p-8"
          style={bentoDelay(0)}
        >
          <AuAuthHeading
            eyebrow="Password recovery"
            title="Reset your password"
            sub="Enter the email or phone on your Slix account. If it is registered, a single-use reset link goes out immediately."
          />
          <div className="mt-8 max-w-md">
            <AuForgotForm />
          </div>
        </Tile>

        <div className="col-span-12 flex flex-col gap-3 md:col-span-5">
          <Tile tint="sky" className="bento-in h-full p-6 md:p-7" style={bentoDelay(1)}>
            <p className="text-2xs font-semibold tracking-widest text-ink-faint uppercase">
              What happens next
            </p>
            <ol className="mt-4 space-y-4">
              {[
                {
                  t: "A signed link is sent",
                  x: "One cryptographic token, tied to your account and this request only.",
                },
                {
                  t: "You set a new password",
                  x: "Links expire after 15 minutes; a fresh request issues a new token.",
                },
                {
                  t: "Sessions are revoked",
                  x: "On the reset page you can sign every other browser and device out in one checkbox.",
                },
              ].map((s, i) => (
                <li key={s.t} className="flex gap-3">
                  <span
                    aria-hidden
                    className="tnum flex size-7 shrink-0 items-center justify-center rounded-tile-md bg-card text-xs font-bold text-accent"
                  >
                    {i + 1}
                  </span>
                  <div>
                    <p className="text-sm font-semibold text-ink">{s.t}</p>
                    <p className="mt-0.5 text-2xs leading-relaxed text-ink-soft">{s.x}</p>
                  </div>
                </li>
              ))}
            </ol>
          </Tile>

          <Tile tint="card-muted" className="bento-in p-5 md:p-6" style={bentoDelay(2)}>
            <h2 className="font-display text-lg font-bold text-ink">Anti-enumeration, explained</h2>
            <p className="mt-2 text-sm leading-relaxed text-ink-soft">
              {"The reply is worded identically whether or not the address is registered. Attackers gain nothing by probing it — no account lists can be built from this page."}
            </p>
            <p className="mt-3 rounded-tile-md bg-card px-4 py-3 text-xs leading-relaxed text-ink-soft">
              {"If an account exists, we sent a link. If it does not, silence is the same confirmation you would get for your own inbox."}
            </p>
          </Tile>
        </div>
      </div>
    </AuthShellLayout>
  );
}
