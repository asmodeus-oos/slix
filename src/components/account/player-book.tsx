"use client";

/* PAGE-058 view — saved player cards with local CRUD state (Phase 0:
   persists in memory only; Phase 1 wires auth.user_player_book).         */

import { useState } from "react";
import Link from "next/link";
import { Check, Star, X } from "@/components/icon";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/empty-state";
import { getCatalogItem, GAMES, detailHrefOf } from "@/lib/catalog";
import { AC_PLAYER_SEED, type AcPlayerCard } from "@/components/account/demo-data";

const GAME_OPTIONS = GAMES.filter((g) => g.idPattern);

export function AcPlayerBook() {
  const [cards, setCards] = useState<AcPlayerCard[]>(AC_PLAYER_SEED);
  const [adding, setAdding] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  const [gameSlug, setGameSlug] = useState(GAME_OPTIONS[0]?.slug ?? "");
  const [gameId, setGameId] = useState("");
  const [server, setServer] = useState("");
  const [nickname, setNickname] = useState("");
  const [error, setError] = useState("");
  const [deleted, setDeleted] = useState<string | null>(null);

  function resetForm() {
    setAdding(false);
    setEditingId(null);
    setGameId(""); setServer(""); setNickname(""); setError("");
  }

  function startAdd() {
    setAdding(true); setEditingId(null);
    setGameId(""); setServer(""); setNickname("");
  }

  function startEdit(card: AcPlayerCard) {
    setAdding(false);
    setEditingId(card.id);
    setGameSlug(card.gameSlug); setGameId(card.gameId);
    setServer(card.server ?? ""); setNickname(card.nickname);
  }

  function submit(ev: React.FormEvent) {
    ev.preventDefault();
    const game = getCatalogItem(gameSlug);
    if (!game) { setError("Pick a game"); return; }
    if (!gameId.trim() || !nickname.trim()) {
      setError("Player ID and nickname are required");
      return;
    }
    if (editingId) {
      setCards((cs) => cs.map((c) => c.id === editingId ? { ...c, gameId: gameId.trim(), server: server.trim() || undefined, nickname: nickname.trim() } : c));
    } else {
      const isDupe = cards.some((c) => c.gameSlug === gameSlug && c.gameId === gameId.trim());
      if (isDupe) { setError("This player ID is already saved for that game"); return; }
      setCards((cs) => [{ id: `p${Date.now()}`, gameSlug, gameId: gameId.trim(), server: server.trim() || undefined, nickname: nickname.trim(), favorite: false }, ...cs]);
    }
    setDeleted(null);
    resetForm();
  }

  function toggleFav(id: string) {
    setCards((cs) => cs.map((c) => (c.id === id ? { ...c, favorite: !c.favorite } : c)));
  }

  function remove(id: string) {
    setCards((cs) => cs.filter((c) => c.id !== id));
    setDeleted(id);
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="tnum text-sm text-ink-soft">{cards.length} saved player {cards.length === 1 ? "card" : "cards"}</p>
        <Button size="sm" onClick={startAdd} aria-expanded={adding}>Add new player ID</Button>
      </div>

      {deleted && (
        <p role="status" className="rounded-tile-md bg-ok-soft px-4 py-2.5 text-sm font-medium text-ok">
          Player card removed — undone learning: it will drop out of quick checkout immediately.
        </p>
      )}

      {(adding || editingId) && (
        <form onSubmit={submit} aria-label={editingId ? "Edit player card" : "Add player card"} className="grid gap-3 rounded-tile bg-card-muted p-5 sm:grid-cols-2">
          <div className="flex flex-col gap-1.5">
            <label htmlFor="ac-pb-game" className="text-sm font-medium text-ink-soft">Game</label>
            <select
              id="ac-pb-game"
              value={gameSlug}
              onChange={(e) => setGameSlug(e.target.value)}
              className="h-12 cursor-pointer rounded-tile-md border border-line bg-card px-3 text-ink focus-visible:border-accent focus-visible:outline-hidden"
              disabled={!!editingId}
            >
              {GAME_OPTIONS.map((g) => (
                <option key={g.slug} value={g.slug}>{g.name} ({g.currency})</option>
              ))}
            </select>
            <p className="text-2xs text-ink-faint">{getCatalogItem(gameSlug)?.idPattern}</p>
          </div>
          <div className="flex flex-col gap-1.5">
            <label htmlFor="ac-pb-id" className="text-sm font-medium text-ink-soft">Player ID</label>
            <input
              id="ac-pb-id"
              value={gameId}
              onChange={(e) => { setGameId(e.target.value); setError(""); }}
              className="h-12 rounded-tile-md border border-line bg-card px-4 text-ink placeholder:text-ink-faint focus-visible:border-accent focus-visible:outline-hidden"
              placeholder={getCatalogItem(gameSlug)?.idPattern}
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <label htmlFor="ac-pb-server" className="text-sm font-medium text-ink-soft">Server (if the game has one)</label>
            <input id="ac-pb-server" value={server} onChange={(e) => setServer(e.target.value)} className="h-12 rounded-tile-md border border-line bg-card px-4 text-ink placeholder:text-ink-faint focus-visible:border-accent focus-visible:outline-hidden" placeholder="e.g. EU (Server 1)" />
          </div>
          <div className="flex flex-col gap-1.5">
            <label htmlFor="ac-pb-nick" className="text-sm font-medium text-ink-soft">Nickname label</label>
            <input id="ac-pb-nick" value={nickname} onChange={(e) => { setNickname(e.target.value); setError(""); }} className="h-12 rounded-tile-md border border-line bg-card px-4 text-ink placeholder:text-ink-faint focus-visible:border-accent focus-visible:outline-hidden" placeholder="e.g. Main account" />
          </div>
          {error && <p id="ac-pb-error" role="alert" className="text-xs font-medium text-danger sm:col-span-2">{error}</p>}
          <div className="flex gap-2 sm:col-span-2">
            <Button type="submit" size="sm"><Check className="size-4" aria-hidden /> {editingId ? "Save changes" : "Save player card"}</Button>
            <Button type="button" variant="secondary" size="sm" onClick={resetForm}><X className="size-4" aria-hidden /> Cancel</Button>
            {editingId && (
              <Button type="button" variant="danger" size="sm" className="ms-auto" onClick={() => { remove(editingId); resetForm(); }}>
                Delete this card
              </Button>
            )}
          </div>
        </form>
      )}

      {cards.length === 0 ? (
        <EmptyState
          icon={<Star className="size-6" />}
          title="No saved player cards yet"
          body="Save an ID once and every future top-up is one click — no more retyping 10-digit IDs before a lobby."
          action={<Button size="sm" onClick={startAdd}>Add your first player ID</Button>}
        />
      ) : (
        <ul className="grid gap-3 sm:grid-cols-2">
          {cards.map((card) => {
            const game = getCatalogItem(card.gameSlug);
            const tintBg: Record<string, string> = { sand: "bg-sand", sage: "bg-sage", sky: "bg-sky", blush: "bg-blush", butter: "bg-butter" };
            return (
              <li
                key={card.id}
                className={`${game ? tintBg[game.tint] : "bg-card"} rounded-tile p-5 shadow-tile transition-shadow hover:shadow-lift`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="truncate font-display font-bold text-ink">{game?.name ?? card.gameSlug}</p>
                    <p className="tnum truncate text-xs text-ink-soft">{card.gameId}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => toggleFav(card.id)}
                    aria-pressed={card.favorite}
                    aria-label={card.favorite ? `Unfavorite ${card.nickname}` : `Favorite ${card.nickname}`}
                    className="flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-tile-md text-ink-faint transition-colors hover:bg-card hover:text-ink"
                  >
                    <Star className={`size-5 ${card.favorite ? "fill-current text-warn" : ""}`} />
                  </button>
                </div>
                <div className="mt-3 flex flex-wrap items-center gap-2">
                  {game && <Badge tone="neutral" dot={false}>{game.currency}</Badge>}
                  {card.server && <Badge tone="neutral" dot={false}>{card.server}</Badge>}
                  <Badge tone="accent" dot={false}>{card.nickname}</Badge>
                </div>
                <div className="mt-4 flex gap-2">
                  <ButtonLinkish href={game ? detailHrefOf(game) : "/games"} label="Top up" />
                  <Button variant="secondary" size="sm" onClick={() => startEdit(card)}>Edit</Button>
                  <Button variant="danger" size="sm" className="ms-auto" onClick={() => remove(card.id)}>Delete</Button>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

/* Tiny internal link styled as a button (client leaf). */
function ButtonLinkish({ href, label }: { href: string; label: string }) {
  return (
    <Link
      href={href}
      className="inline-flex h-9 cursor-pointer items-center justify-center gap-2 rounded-pill bg-ink px-4 text-xs font-medium text-canvas transition-colors duration-150 ease-expo hover:bg-ink/85 [&_svg]:size-4"
    >
      {label}
    </Link>
  );
}
