"use client";

import { useRef, useState, type KeyboardEvent, type ReactElement } from "react";
import { Check, Copy, FileText, Plus, Send } from "@/components/icon";
import { Badge } from "@/components/ui/badge";
import { Tile } from "@/components/ui/tile";
import type { Channel } from "./ag-demo";
import { CHANNELS, MERGE_TAGS, TEMPLATES } from "./ag-demo";

/* PAGE-148 — omnichannel notification & template builder.
   Roving-tabindex tablist (channels), template list, merge-tag chips,
   edit form and a per-channel preview pane.                               */

function MailIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden className="size-4">
      <path d="M3 5h18a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2Z" />
      <path d="m3 7 9 6 9-6" />
    </svg>
  );
}

function ChatBubbleIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden className="size-4">
      <path d="M21 11.5a8.38 8.38 0 0 1-8.5 8.5 8.5 8.5 0 0 1-3.8-.9L3 21l1.9-5.7A8.5 8.5 0 0 1 4 11.5a8.38 8.38 0 0 1 8.5-8.5A8.38 8.38 0 0 1 21 11.5Z" />
    </svg>
  );
}

function BellIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden className="size-4">
      <path d="M18 8a6 6 0 1 0-12 0c0 7-3 9-3 9h18s-3-2-3-9" />
      <path d="M13.73 21a2 2 0 0 1-3.46 0" />
    </svg>
  );
}

function SmsIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden className="size-4">
      <path d="M7 2h10a2 2 0 0 1 2 2v16a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2Z" />
      <path d="M10 5h4M9 12h6M9 16h3" />
    </svg>
  );
}

const CHANNEL_ICON: Record<Channel, () => ReactElement> = {
  email: MailIcon,
  sms: SmsIcon,
  whatsapp: ChatBubbleIcon,
  push: BellIcon,
};

export function AgTemplateEditor() {
  const [channel, setChannel] = useState<Channel>("email");
  const [editing, setEditing] = useState<Record<Channel, string>>({
    email: "tp-01",
    sms: "tp-04",
    whatsapp: "tp-07",
    push: "tp-10",
  });
  const [drafts, setDrafts] = useState<Record<string, { subject: string; body: string }>>({});
  const tabRefs = useRef<Record<Channel, HTMLButtonElement | null>>({
    email: null,
    sms: null,
    whatsapp: null,
    push: null,
  });

  const list = TEMPLATES.filter((t) => t.channel === channel);
  const current = list.find((t) => t.id === editing[channel]) ?? list[0];
  const cur = drafts[current.id] ?? { subject: current.subject, body: current.body };

  const setCur = (patch: Partial<{ subject: string; body: string }>) =>
    setDrafts((prev) => ({ ...prev, [current.id]: { ...cur, ...patch } }));

  const onTabKeys = (e: KeyboardEvent<HTMLButtonElement>) => {
    const order: Channel[] = ["email", "sms", "whatsapp", "push"];
    const i = order.indexOf(channel);
    if (e.key === "ArrowRight" || e.key === "ArrowDown") {
      const next = order[(i + 1) % order.length];
      setChannel(next);
      tabRefs.current[next]!.focus();
      e.preventDefault();
    } else if (e.key === "ArrowLeft" || e.key === "ArrowUp") {
      const next = order[(i - 1 + order.length) % order.length];
      setChannel(next);
      tabRefs.current[next]!.focus();
      e.preventDefault();
    } else if (e.key === "Home") {
      setChannel("email");
      tabRefs.current.email!.focus();
      e.preventDefault();
    } else if (e.key === "End") {
      setChannel("push");
      tabRefs.current.push!.focus();
      e.preventDefault();
    }
  };

  const insertTag = (tag: string) => setCur({ body: `${cur.body}{{${tag}}}` });

  return (
    <div className="flex flex-col gap-4">
      {/* ── channel tablist ── */}
      <Tile
        as="div"
        tint="card"
        className="border border-line p-2"
        role="tablist"
        aria-label="Message channels"
      >
        <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-4">
          {CHANNELS.map((c) => {
            const Icon = CHANNEL_ICON[c.key];
            const selected = channel === c.key;
            return (
              <button
                key={c.key}
                ref={(el) => {
                  tabRefs.current[c.key] = el;
                }}
                type="button"
                role="tab"
                id={`tab-${c.key}`}
                aria-selected={selected}
                aria-controls={`panel-${c.key}`}
                tabIndex={selected ? 0 : -1}
                onClick={() => setChannel(c.key)}
                onKeyDown={onTabKeys}
                className={`flex cursor-pointer items-center justify-center gap-2 rounded-tile-md px-3 py-2.5 text-[13px] font-semibold transition-colors ${
                  selected ? "bg-accent-soft text-accent" : "text-ink-soft hover:bg-card-muted hover:text-ink"
                }`}
              >
                <Icon />
                {c.label}
              </button>
            );
          })}
        </div>
      </Tile>

      <div
        role="tabpanel"
        id={`panel-${channel}`}
        aria-labelledby={`tab-${channel}`}
      >
        <div className="grid gap-4 xl:grid-cols-[minmax(0,260px)_minmax(0,1fr)_minmax(0,360px)]">
          {/* ── template list ── */}
          <Tile tint="card" className="h-max overflow-hidden border border-line">
            <div className="border-b border-line px-4 py-3">
              <h2 className="font-display text-sm font-bold text-ink">{CHANNELS.find((c) => c.key === channel)?.label} templates</h2>
              <p className="text-2xs text-ink-faint">{CHANNELS.find((c) => c.key === channel)?.note}</p>
            </div>
            <ul className="p-2" aria-label="Template list">
              {list.map((t) => (
                <li key={t.id}>
                  <button
                    type="button"
                    onClick={() => setEditing({ ...editing, [channel]: t.id })}
                    aria-current={current.id === t.id ? "true" : undefined}
                    className={`flex w-full cursor-pointer flex-col items-start gap-0.5 rounded-tile-md px-3 py-2.5 text-start transition-colors ${
                      current.id === t.id ? "bg-accent-soft text-accent" : "text-ink-soft hover:bg-card-muted hover:text-ink"
                    }`}
                  >
                    <span className="text-[13px] font-semibold">{t.label}</span>
                    <code className="tnum font-mono text-2xs opacity-75">{t.key}</code>
                  </button>
                </li>
              ))}
            </ul>
            <div className="border-t border-line px-4 py-2.5">
              <button
                type="button"
                className="flex cursor-pointer items-center gap-1.5 text-xs font-semibold text-ink-soft hover:text-ink"
                onClick={() => {
                  /* New template is a stub until DB-backed templates land. */
                }}
              >
                <Plus className="size-3.5" aria-hidden /> New template
              </button>
            </div>
          </Tile>

          {/* ── editor form ── */}
          <Tile tint="card" className="border border-line p-5">
            <div className="mb-3 flex items-center justify-between gap-2">
              <h2 className="font-display text-base font-bold text-ink">{current.label}</h2>
              <code className="tnum rounded-pill bg-card-muted px-2.5 py-1 font-mono text-2xs text-ink-soft">{current.key}</code>
            </div>

            <div className="flex flex-col gap-3">
              {(channel === "email" || channel === "push") && (
                <div className="flex flex-col gap-1.5">
                  <label htmlFor={`t-subject-${current.id}`} className="text-sm font-medium text-ink-soft">
                    {channel === "email" ? "Subject line" : "Notification title"}
                  </label>
                  <input
                    id={`t-subject-${current.id}`}
                    value={cur.subject}
                    onChange={(e) => setCur({ subject: e.target.value })}
                    className="h-12 w-full cursor-text rounded-tile-md border border-line bg-card px-4 text-sm text-ink focus-visible:border-accent focus-visible:outline-hidden"
                  />
                </div>
              )}
              <div className="flex flex-col gap-1.5">
                <label htmlFor={`t-body-${current.id}`} className="text-sm font-medium text-ink-soft">
                  Body {channel === "sms" && <span className="text-2xs text-ink-faint">({cur.body.length} chars)</span>}
                </label>
                <textarea
                  id={`t-body-${current.id}`}
                  value={cur.body}
                  onChange={(e) => setCur({ body: e.target.value })}
                  rows={7}
                  className={`w-full rounded-tile-md border border-line bg-card px-4 py-3 text-[13px] leading-relaxed text-ink focus-visible:border-accent focus-visible:outline-hidden ${
                    channel === "sms" || channel === "push" ? "font-mono text-xs" : ""
                  }`}
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <span className="text-sm font-medium text-ink-soft">Merge tags · click to append</span>
                <div className="flex flex-wrap gap-1.5">
                  {MERGE_TAGS.map((tag) => (
                    <button
                      key={tag}
                      type="button"
                      onClick={() => insertTag(tag)}
                      className="tnum cursor-pointer rounded-pill bg-sky px-2.5 py-1 font-mono text-2xs font-semibold text-ink transition-colors hover:brightness-95"
                    >
                      {`{{${tag}}}`}
                    </button>
                  ))}
                </div>
              </div>

              <div className="mt-1 flex items-center gap-2">
                <button
                  type="button"
                  className="flex cursor-pointer items-center gap-2 rounded-pill bg-ink px-4 py-2 text-xs font-semibold text-canvas hover:bg-ink/85"
                  onClick={() => {
                    setDrafts((prev) => ({ ...prev, [current.id]: cur }));
                  }}
                >
                  <Send className="size-3.5" aria-hidden /> Save template
                </button>
                <span className="tnum text-2xs text-ink-faint">last synced 12m ago · audit-logged</span>
              </div>
            </div>
          </Tile>

          {/* ── preview pane ── */}
          <div className="flex h-max flex-col gap-4">
            <Tile tint="card" className="border border-line p-5">
              <div className="mb-3 flex items-center justify-between">
                <h2 className="flex items-center gap-2 font-display text-sm font-bold text-ink">
                  <FileText className="size-3.5" aria-hidden /> Preview
                </h2>
                <Badge tone="accent">{CHANNELS.find((c) => c.key === channel)?.label}</Badge>
              </div>
              {channel === "email" && (
                <div className="overflow-hidden rounded-tile-md border border-line bg-card">
                  <div className="space-y-1 border-b border-line bg-card-muted px-3 py-2 text-2xs text-ink-soft">
                    <p><span className="font-semibold text-ink">Subject:</span> {cur.subject || "(empty subject)"}</p>
                    <p><span className="font-semibold text-ink">From:</span> codes@slix.gg</p>
                  </div>
                  <div className="whitespace-pre-wrap px-3 py-3 text-[13px] leading-relaxed text-ink">{cur.body}</div>
                </div>
              )}
              {channel === "sms" && (
                <div className="rounded-tile-md bg-sage px-3 py-3">
                  <div className="max-w-56 rounded-tile-md bg-card p-3 shadow-tile">
                    <p className="font-mono text-xs leading-relaxed text-ink">{cur.body}</p>
                    <p className="tnum mt-1 text-end text-2xs text-ink-faint">12:41</p>
                  </div>
                  {cur.body.length > 160 && (
                    <p className="mt-2 flex items-center gap-1 text-2xs font-semibold text-warn">
                      <Copy className="size-3" aria-hidden /> splits into {Math.ceil(cur.body.length / 160)} segments
                    </p>
                  )}
                </div>
              )}
              {channel === "whatsapp" && (
                <div className="rounded-tile-md bg-butter px-3 py-3">
                  <div className="max-w-56 rounded-tile-md rounded-bl-sm bg-card p-3 shadow-tile">
                    <p className="text-xs leading-relaxed text-ink">{cur.body}</p>
                    <p className="tnum mt-1 text-end text-2xs text-ink-faint">12:41 ✓✓</p>
                  </div>
                </div>
              )}
              {channel === "push" && (
                <div className="rounded-tile-md bg-sand px-3 py-3">
                  <div className="flex gap-3 rounded-tile-md border border-line bg-card p-3 shadow-tile">
                    <span className="flex size-9 shrink-0 items-center justify-center rounded-tile-md bg-ink text-canvas">
                      <Check className="size-4" aria-hidden />
                    </span>
                    <div className="min-w-0">
                      <p className="truncate text-[13px] font-semibold text-ink">{cur.subject || "(no title)"}</p>
                      <p className="text-xs text-ink-soft">{cur.body}</p>
                      <p className="mt-1 text-2xs text-ink-faint">now · slix.gg</p>
                    </div>
                  </div>
                </div>
              )}
            </Tile>

            <Tile tint="card" className="border border-line px-4 py-3">
              <h3 className="text-2xs font-semibold uppercase tracking-widest text-ink-faint">Render variables</h3>
              <p className="mt-1 text-2xs text-ink-soft">
                Unmatched tags render literally and trigger a preview-side warning. OTP tags are masked in push preview
                and rate-limited per device.
              </p>
            </Tile>
          </div>
        </div>
      </div>
    </div>
  );
}
