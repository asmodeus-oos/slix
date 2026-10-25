# Slix Build Conventions (agents MUST follow)

1. **Read `docs/DESIGN.md` + `docs/PHASES.md` first.** Tokens live in `src/app/globals.css`; never introduce raw hex/px outside that file (except via token definitions). Tailwind v4 `@theme inline` exposes `bg-canvas`, `bg-card`, `text-ink`, `text-ink-soft`, `border-line`, `bg-accent`, `bg-sand/sage/sky/blush/butter`, `font-display/sans/mono`, `rounded-tile/-md/-pill`, `shadow-tile`, `ease-expo`.

2. **Next 16 Cache Components rules:**
   - Pages default to server components. Add `'use cache'` + `cacheLife('minutes'|'hours')` at top of cached data functions (`src/lib/catalog.ts` etc.), and to jobs-like catalog pages.
   - Any uncached async read → wrap in `<Suspense fallback={skeleton}>` matching final dimensions.
   - `params`/`searchParams` are Promises in server components: `const { slug } = await params`.
   - Route type shorthand `LayoutProps<"/route">` / `PageProps<"/route">` are generated; prefer them.
   - Client components need `'use client'`; keep them leaf-small.

3. **File map**
   - Shared UI: `src/components/ui/*` (button, tile, badge, input, price, header, footer, theme, icon, bento, section, skeleton, status-pill, empty-state).
   - Icons: `src/components/icon.tsx` (inline Lucide paths; add a name to `Icons` map, never emoji).
   - Catalog data: `src/lib/catalog.ts` (`GAMES`, `GIFT_CARDS`, `STREAMING_APPS`, helpers `getGame(slug)`, `denominationsFor(game)`, `featuredGames()`), shared by storefront pages until Phase 1 DB is wired.
   - Page copy/patterns per page spec in `/home/vlad/huge_plan.md` (search "PAGE-0XX").
   - Route naming must match plan (e.g. `/topup/pubg-mobile`, `/orders/[orderNumber]/status`).

4. **Every page must include:** `export const metadata` (title `"<Page> — Slix"`), one `h1`, skip-link-friendly layout inside `<main class="...">`, footer via the app shell. No unique headers/footers per page.
   State handling: implement loading skeleton + empty + error sections where the plan calls them out.

5. **Do not modify** `src/app/globals.css`, `src/app/layout.tsx`, `src/components/ui/*` except to ADD new exports; coordinate via `docs/PHASES.md` ledger comments (`/* PAGE-000 done */` markers at top of page files).

6. **Lint/type gate:** `npm run lint` and `npx tsc --noEmit` must pass before declaring a page done. Run `npm run build` if touching config.
