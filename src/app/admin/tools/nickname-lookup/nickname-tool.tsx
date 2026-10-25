"use client";

/* nickname-tool.tsx — book-first lookup with deterministic pseudo-resolve (demo). */

import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { fmtDateTime } from "@/components/admin-ops/format";
import type { NicknameHit } from "@/components/admin-ops/admin-data";

const GAMES = ["PUBG Mobile", "Mobile Legends", "Free Fire", "Valorant", "Genshin Impact", "Roblox"];

/* Deterministic pseudo-nickname so the demo always shows the same name per ID. */
const SYL_A = ["Rafa", "Sova", "Night", "Kev", "Yuki", "Mara", "Void", "Kart"];
const SYL_B = ["MataBR", "Primer", "Owl88", "toon", "Ammar", "Storm", "Prime", "Boss"];

function pseudoNick(id: string): string {
  const seed = [...id].reduce((a, c) => a + c.charCodeAt(0), 0);
  return `${SYL_A[seed % SYL_A.length]}${SYL_B[seed % SYL_B.length]}#${id.slice(-4)}`;
}

export function NicknameTool({
  book,
  rate,
}: {
  book: Record<string, NicknameHit>;
  rate: { used: number; limit: number; windowMin: number };
}) {
  const [game, setGame] = useState(GAMES[0]);
  const [playerId, setPlayerId] = useState("");
  const [result, setResult] = useState<
    | { kind: "book"; hit: NicknameHit }
    | { kind: "live"; playerId: string; nickname: string; ttlMin: 5 }
    | null
  >(null);
  const [used, setUsed] = useState(rate.used);

  const lookup = () => {
    const id = playerId.trim();
    if (id === "") return;
    const hit = book[id];
    if (hit) {
      setResult({ kind: "book", hit });
    } else {
      setUsed((u) => Math.min(u + 1, rate.limit));
      setResult({ kind: "live", playerId: id, nickname: pseudoNick(id + game), ttlMin: 5 });
    }
  };

  const over = used >= rate.limit;

  return (
    <div className="space-y-4">
      <div className="rounded-tile bg-card p-5 shadow-tile">
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="flex flex-col gap-1.5">
            <span className="text-sm font-medium text-ink-soft">Game</span>
            <select
              value={game}
              onChange={(e) => setGame(e.target.value)}
              className="h-11 w-full rounded-tile-md border border-line bg-card px-3 text-[13px] text-ink focus-visible:border-accent focus-visible:outline-hidden"
            >
              {GAMES.map((g) => (
                <option key={g} value={g}>{g}</option>
              ))}
            </select>
          </label>
          <label className="flex flex-col gap-1.5">
            <span className="text-sm font-medium text-ink-soft">Player ID / UID</span>
            <div className="flex gap-2">
              <input
                value={playerId}
                onChange={(e) => setPlayerId(e.target.value)}
                placeholder="e.g. 982194"
                disabled={over}
                className="h-11 w-full rounded-tile-md border border-line bg-card px-3 text-[13px] text-ink placeholder:text-ink-faint focus-visible:border-accent focus-visible:outline-hidden disabled:opacity-50"
              />
              <Button className="shrink-0" size="md" disabled={playerId.trim() === "" || over} onClick={lookup}>
                Lookup
              </Button>
            </div>
          </label>
        </div>
        {over && (
          <p className="mt-2 text-[13px] font-medium text-warn">
            Rate limit exhausted for this window — next reset at the top of the hour.
          </p>
        )}
        <p className="tnum mt-2 text-2xs text-ink-faint">
          Games verified server-side before any top-up arc — a wrong-ID order fails before payment capture.
        </p>
      </div>

      {result && (
        <div className="rounded-tile bg-sage p-5 shadow-tile">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-2xs font-semibold uppercase tracking-wider text-ink-soft">Resolved nickname</p>
              <p className="tnum font-display mt-1 text-2xl font-bold text-ink">
                {result.kind === "book" ? result.hit.nickname : result.nickname}
              </p>
            </div>
            {result.kind === "book" ? (
              <Badge tone="ok">book · verified {fmtDateTime(result.hit.verifiedAt)}</Badge>
            ) : (
              <Badge tone="warn">live fetched · cache TTL 300 s</Badge>
            )}
          </div>
          <dl className="tnum mt-4 grid gap-x-6 text-[13px] sm:grid-cols-2">
            <div className="flex justify-between border-b border-line py-1.5">
              <dt className="text-ink-soft">Player ID</dt>
              <dd className="font-mono font-semibold text-ink">{result.kind === "book" ? result.hit.playerId : result.playerId}</dd>
            </div>
            <div className="flex justify-between border-b border-line py-1.5">
              <dt className="text-ink-soft">Region</dt>
              <dd className="font-semibold text-ink">{result.kind === "book" ? result.hit.region : "GLOBAL"}</dd>
            </div>
            <div className="flex justify-between py-1.5">
              <dt className="text-ink-soft">Source</dt>
              <dd className="text-ink-soft">{result.kind === "book" ? result.hit.source : `${game} API (demo)`}</dd>
            </div>
            <div className="flex justify-between py-1.5">
              <dt className="text-ink-soft">Cache state</dt>
              <dd className="text-ink-soft">{result.kind === "book" && result.hit.cached ? `cached · TTL ${result.hit.ttlMin} min left` : "just cached · TTL 5 min"}</dd>
            </div>
          </dl>
        </div>
      )}
    </div>
  );
}
