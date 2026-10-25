"use client";

import { useState } from "react";
import { buttonClass } from "@/components/ui/button";
import { Check } from "@/components/icon";

/* PAGE-080 — "Was this article helpful?" one-shot poll. */

export function SpHelpfulPoll({ articleSlug }: { articleSlug: string }) {
  const [voted, setVoted] = useState<"yes" | "no" | null>(null);
  const [comment, setComment] = useState("");

  const demoCounts = (seed: number, votedNo: boolean) => ({
    yes: 1180 + (seed % 120) + (votedNo ? 0 : 1),
    no: 42 + (seed % 11),
  });
  const counts = demoCounts(articleSlug.length, voted === "no");

  return (
    <section aria-label="Was this article helpful?" className="rounded-tile-md bg-card-muted p-5">
      <h2 className="mb-3 font-display text-lg font-bold text-ink">Was this article helpful?</h2>
      <p className="mb-4 text-sm text-ink-soft">
        {voted === null ? "Every vote tunes what Slix agents cite first." : "Thanks — your vote is counted."}
      </p>
      {voted === null ? (
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setVoted("yes")}
            className={buttonClass("primary", "md")}
          >
            Yes, it helped
          </button>
          <button
            type="button"
            onClick={() => setVoted("no")}
            className={buttonClass("secondary", "md")}
          >
            Not really
          </button>
        </div>
      ) : (
        <div className="flex flex-col gap-4">
          <ul className="flex flex-wrap items-center gap-2 text-xs font-semibold">
            <li className="tnum flex items-center gap-2 rounded-pill bg-ok-soft px-3.5 py-2 text-ok">
              <Check className="size-3.5" aria-hidden />
              Helpful · {counts.yes.toLocaleString("en-US")}
            </li>
            <li className="tnum rounded-pill bg-card px-3.5 py-2 text-ink-soft">
              Not helpful · {counts.no.toLocaleString("en-US")}
            </li>
          </ul>
          {voted === "no" && (
            <div className="flex flex-wrap items-end gap-2">
              <div className="min-w-56 flex-1">
                <label htmlFor={`poll-${articleSlug}`} className="text-sm font-medium text-ink-soft">
                  What was missing?
                </label>
                <input
                  id={`poll-${articleSlug}`}
                  type="text"
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  placeholder="E.g. no screenshots, wrong platform…"
                  className="h-12 w-full cursor-text rounded-tile-md border border-line bg-card px-4 text-sm text-ink outline-hidden placeholder:text-ink-faint focus-visible:border-accent"
                />
              </div>
              <button
                type="button"
                onClick={() => setComment("")}
                className={buttonClass("secondary", "md")}
              >
                Send note
              </button>
            </div>
          )}
          <button
            type="button"
            onClick={() => {
              setVoted(null);
              setComment("");
            }}
            className="w-fit cursor-pointer rounded-pill px-3 py-2 text-xs font-semibold text-accent transition-colors hover:bg-accent-soft"
          >
            Change my vote
          </button>
        </div>
      )}
    </section>
  );
}
