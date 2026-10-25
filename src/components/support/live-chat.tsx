"use client";

import { FormEvent, useEffect, useRef, useState } from "react";
import { Chat } from "@/components/icon";

/* PAGE-078 — live chat mock client.
   Transcript uses role="log" (implicit aria-live: polite), timestamps in
   tabular numerics, and a typing indicator that respects reduced motion. */

type ChatMsg = { id: string; from: "bot" | "you"; at: string; text: string };

const SEED: ChatMsg[] = [
  { id: "s1", from: "bot", at: "now", text: "SlixBot here — I can look up orders, resend receipts, or hand you to a human. What do you need?" },
  { id: "s2", from: "bot", at: "now", text: "Tip: paste an order number like SLX-4821 and I can show its live status instantly." },
];

const BOT_REPLIES = [
  "Scanning your order against the distributor relay… nothing flagged. Want me to escalate to a human agent?",
  "That order is Delivered 04:52 UTC. If the in-game mailbox is still empty, the fastest path is the top-up dispute wizard.",
  "Connecting you to the next available agent — current queue is about 90 seconds.",
  "I can resend the receipt to your email. Anything else?",
];

function clockNow() {
  const d = new Date();
  return `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
}

export function SpLiveChat() {
  const [messages, setMessages] = useState<ChatMsg[]>(SEED);
  const [typing, setTyping] = useState(false);
  const [draft, setDraft] = useState("");
  const replyIndex = useRef(0);
  const logRef = useRef<HTMLDivElement>(null);
  const timer = useRef<number | undefined>(undefined);

  useEffect(() => {
    logRef.current?.scrollTo({ top: logRef.current.scrollHeight });
  }, [messages, typing]);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  const send = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const text = draft.trim();
    if (!text) return;
    const at = clockNow();
    setMessages((prev) => [...prev, { id: `y-${prev.length + 1}`, from: "you", at, text }]);
    setDraft("");
    setTyping(true);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => {
      setTyping(false);
      setMessages((prev) => [
        ...prev,
        {
          id: `b-${prev.length + 1}`,
          from: "bot",
          at: clockNow(),
          text: BOT_REPLIES[replyIndex.current % BOT_REPLIES.length],
        },
      ]);
      replyIndex.current += 1;
    }, 1300);
  };

  return (
    <div className="flex flex-col overflow-hidden rounded-tile bg-card shadow-tile">
      {/* transcript */}
      <div
        ref={logRef}
        role="log"
        aria-label="Chat transcript"
        className="flex max-h-[420px] min-h-[360px] flex-col gap-3 overflow-y-auto bg-card-muted p-5"
      >
        <ol className="flex flex-col gap-3">
          {messages.map((m) =>
            m.from === "you" ? (
              <li key={m.id} className="flex justify-end">
                <div className="max-w-[85%] rounded-tile-md bg-accent px-4 py-2.5 text-sm leading-relaxed text-accent-foreground sm:max-w-[70%]">
                  <p className="tnum mb-1 text-right text-2xs opacity-80">{m.at}</p>
                  <p>{m.text}</p>
                </div>
              </li>
            ) : (
              <li key={m.id} className="flex justify-start">
                <div className="max-w-[85%] rounded-tile-md bg-card px-4 py-2.5 text-sm leading-relaxed text-ink shadow-tile sm:max-w-[70%]">
                  <p className="mb-1 flex items-baseline gap-2 text-2xs font-semibold text-ink-faint">
                    <span>SlixBot</span>
                    <span className="tnum font-normal">{m.at}</span>
                    <Chat className="size-3" aria-hidden />
                  </p>
                  <p>{m.text}</p>
                </div>
              </li>
            )
          )}
          {typing && (
            <li className="flex" aria-hidden>
              <span className="flex items-center gap-2 rounded-tile-md bg-card px-4 py-2.5 shadow-tile">
                {[0, 1, 2].map((i) => (
                  <span
                    key={i}
                    className="size-2 rounded-pill bg-ink-faint motion-safe:animate-pulse"
                    style={{ animationDelay: `${i * 160}ms`, animationDuration: "0.9s" }}
                  />
                ))}
              </span>
            </li>
          )}
        </ol>
      </div>

      {/* composer */}
      <form onSubmit={send} className="flex flex-wrap items-end gap-2 border-t border-line p-4">
        <label htmlFor="chat-input" className="sr-only">
          Message SlixBot
        </label>
        <input
          id="chat-input"
          type="text"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          placeholder="Ask about an order, refund or code…"
          className="h-11 min-w-48 flex-1 cursor-text rounded-tile-md border border-line bg-card-muted px-4 text-sm text-ink outline-hidden placeholder:text-ink-faint focus-visible:border-accent"
        />
        <button
          type="submit"
          disabled={draft.trim() === ""}
          className="inline-flex h-11 cursor-pointer items-center justify-center rounded-pill bg-ink px-6 text-sm font-medium text-canvas transition-all duration-150 ease-expo active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-45"
        >
          Send
        </button>
      </form>
    </div>
  );
}
