"use client";

import { FormEvent, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/input";
import type { SpTicketMessage } from "@/components/support/data";

/* PAGE-075 — threaded conversation client island.
   Server renders the seeded thread; this island appends messages
   client-side and plays a "typing" beat before the demo agent reply. */

const AGENT_REPLIES = [
  "Noted — added to the investigation ledger. Expect the next agent reply within your SLA window.",
  "Thanks for the extra context. If you have a screenshot of the in-game recharge history, drop it here as well.",
  "Got it. A human agent takes the next reply; nothing further is needed from you right now.",
];

export function SpTicketComposer({
  ticketId,
  initialMessages,
}: {
  ticketId: string;
  initialMessages: SpTicketMessage[];
}) {
  const [messages, setMessages] = useState<SpTicketMessage[]>(initialMessages);
  const [typing, setTyping] = useState(false);
  const [draft, setDraft] = useState("");
  const replyIndex = useRef(0);
  const timer = useRef<number | undefined>(undefined);

  const send = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const text = draft.trim();
    if (!text) return;
    const now = new Date();
    const at = `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;
    setMessages((prev) => [
      ...prev,
      { id: `local-${prev.length + 1}`, from: "customer", author: "You", at, text },
    ]);
    setDraft("");
    setTyping(true);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => {
      setTyping(false);
      const reply = AGENT_REPLIES[replyIndex.current % AGENT_REPLIES.length];
      replyIndex.current += 1;
      setMessages((prev) => [
        ...prev,
        {
          id: `agent-${prev.length + 1}`,
          from: "agent",
          author: "Rae · Slix Support",
          at,
          text: reply,
        },
      ]);
    }, 1400);
  };

  return (
    <section aria-label={`Message thread for ticket ${ticketId}`} className="flex flex-col gap-5">
      <ol className="flex flex-col gap-4">
        {messages.map((m) => {
          const mine = m.from === "customer";
          return (
            <li key={m.id} className={`flex ${mine ? "justify-end" : "justify-start"}`}>
              <div
                className={`max-w-[85%] rounded-tile-md px-4 py-3 text-sm leading-relaxed sm:max-w-[75%] ${
                  mine ? "bg-accent-soft text-ink" : "bg-card text-ink shadow-tile"
                }`}
              >
                <p className="mb-1 flex items-baseline gap-2 text-2xs font-semibold text-ink-faint">
                  <span>{m.author}</span>
                  <span className="tnum">{m.at}</span>
                </p>
                <p className="whitespace-pre-line">{m.text}</p>
              </div>
            </li>
          );
        })}
        {typing && (
          <li className="flex items-center gap-2 pl-1" aria-hidden>
            <span className="flex items-center gap-1.5 rounded-tile-md bg-card px-4 py-3 shadow-tile">
              {[0, 1, 2].map((i) => (
                <span
                  key={i}
                  className="size-1.5 rounded-pill bg-ink-faint motion-safe:animate-pulse"
                  style={{ animationDelay: `${i * 180}ms`, animationDuration: "0.9s" }}
                />
              ))}
              <span className="ml-1 text-2xs text-ink-faint">Rae is typing</span>
            </span>
          </li>
        )}
      </ol>

      <form onSubmit={send} className="flex flex-col gap-3 rounded-tile-md bg-card-muted p-4">
        <Textarea
          id="tc-message"
          label={`Add a message to ticket ${ticketId}`}
          rows={3}
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          placeholder="Anything more we should know? Screenshots help."
          className="bg-card"
        />
        <div className="flex items-center justify-between gap-3">
          <p className="text-2xs text-ink-faint">Demo thread — replies are simulated in this build.</p>
          <Button type="submit" variant="primary" size="md" disabled={draft.trim() === ""}>
            Send message
          </Button>
        </div>
      </form>
    </section>
  );
}
