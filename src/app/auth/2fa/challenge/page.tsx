/* PAGE-050 done — /auth/2fa/challenge */

import { Tile } from "@/components/ui/tile";
import { AuthShellLayout, bentoDelay } from "@/components/auth/auth-shell";
import { AuAuthHeading } from "@/components/auth/auth-heading";
import { AuResendButton } from "@/components/auth/cooldown";
import { AuChallengeForm } from "./challenge-form";

export const metadata = {
  title: "Two-factor check",
  description:
    "Confirm a rotating TOTP code — or fall back to a backup recovery code — to finish signing in.",
};

/* Interstitial 2FA gate: second factor after the password step.
   Untrusted-device sign-ins always land here before the account opens. */
export default function TwoFactorChallengePage() {
  return (
    <AuthShellLayout>
      <div className="grid gap-3 md:grid-cols-12 md:gap-4">
        <Tile
          tint="card"
          className="bento-in col-span-12 p-6 md:col-span-7 md:p-8"
          style={bentoDelay(0)}
        >
          <AuAuthHeading
            eyebrow="Almost there"
            title="Two-factor check"
            sub="Your password was accepted and your identity is verified. One rotating code — or a recovery code — completes the sign-in."
          />
          <div className="mt-8 max-w-md">
            <AuChallengeForm />
          </div>
        </Tile>

        <div className="col-span-12 flex flex-col gap-3 md:col-span-5">
          <Tile tint="sky" className="bento-in p-6" style={bentoDelay(1)}>
            <p className="text-2xs font-semibold tracking-widest text-ink-faint uppercase">
              Why this gate exists
            </p>
            <h2 className="mt-1 font-display text-xl font-bold text-ink">
              Passwords leak — second factors do not
            </h2>
            <ul className="mt-4 space-y-3 text-sm leading-relaxed text-ink-soft">
              <li className="flex gap-3">
                <span aria-hidden className="mt-1.5 size-2 shrink-0 rounded-pill bg-accent" />
                {"Codes live 30 seconds and bind to this exact sign-in attempt — replaying an old one fails."}
              </li>
              <li className="flex gap-3">
                <span aria-hidden className="mt-1.5 size-2 shrink-0 rounded-pill bg-accent" />
                {"Each recovery code works exactly once. Using one is usually a sign your app re-enrollment is due."}
              </li>
              <li className="flex gap-3">
                <span aria-hidden className="mt-1.5 size-2 shrink-0 rounded-pill bg-accent" />
                {"If this check surprised you, the password step succeeded from a device you do not know — lock the account from the sign-in page."}
              </li>
            </ul>
          </Tile>

          <Tile tint="card-muted" className="bento-in p-5" style={bentoDelay(2)}>
            <h2 className="font-display text-lg font-bold text-ink">Lost your phone entirely?</h2>
            <p className="mt-2 text-sm leading-relaxed text-ink-soft">
              {"A one-time code can go to the number on file instead. SMS is a slower, weaker channel — TOTP codes from your app are always preferred."}
            </p>
            <div className="mt-4">
              <AuResendButton
                label="Send a one-time code by SMS"
                cooldown={60}
                channelNote="If a phone number is linked to this account, the message went out just now. Otherwise nothing is delivered and nothing is revealed."
              />
            </div>
          </Tile>
        </div>
      </div>
    </AuthShellLayout>
  );
}
