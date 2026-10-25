"use client";

import { useState, type MouseEvent } from "react";
import { ButtonLink, buttonClass } from "@/components/ui/button";
import { AuAlert } from "@/components/auth/alert";

/* Device decision — authorize or freeze. Both terminal states are
   simulated locally; authorizing unlocks the session, locking needs the
   reset link from the inbox to reverse.                                 */

type State = "idle" | "authorized" | "locked";

export function AuDeviceDecision() {
  const [state, setState] = useState<State>("idle");

  function act(state: State) {
    return (e: MouseEvent) => {
      e.preventDefault();
      setState(state);
    };
  }

  if (state === "authorized") {
    return (
      <div className="space-y-4">
        <AuAlert tone="ok" title="Device authorized">
          {"This fingerprint is trusted for 30 days from now on. Wallet actions and checkout are unblocked here, and the attempt counts as you."}
        </AuAlert>
        <ButtonLink href="/account" size="sm">
          Continue to your account
        </ButtonLink>
      </div>
    );
  }

  if (state === "locked") {
    return (
      <div className="space-y-4">
        <AuAlert tone="danger" title="Account locked — good call">
          {"New sign-ins are refused everywhere and a notice went to your inbox. The reset link in that message reverses the lock once used — nobody else, not support, not payments, can lift it."}
        </AuAlert>
        <ButtonLink href="/auth/forgot-password" variant="secondary" size="sm">
          Open the unlock flow (password reset)
        </ButtonLink>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-2 sm:flex-row">
      <button type="button" onClick={act("authorized")} className={buttonClass("primary", "lg")}>
        Yes, authorize this device
      </button>
      <button
        type="button"
        onClick={act("locked")}
        className={`${buttonClass("danger", "lg")} sm:flex-1`}
      >
        No, lock my account
      </button>
    </div>
  );
}
