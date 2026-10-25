# Slix Design System — "Warm Bento"

Derived from the KVIST bento-grid store aesthetic (user-selected reference), merged with the
brand-design-system contract (semantic tokens, full state matrix, WCAG 2.2 AA), impeccable-taste
rules (tabular numerics, nested radii, no muddy gradients), and ui-ux-pro-max checklist.

SURFACES: storefront, top-up studios, checkout, account, support, admin backoffice.
Both dark and light themes are first-class. Density is calm in storefront, tighter in admin.

## 1. Foundations (implemented in `src/app/globals.css`)

| Token | Light | Dark | Role |
|---|---|---|---|
| `--background` (canvas) | `#f2efe9` | `#161511` | Page canvas |
| `--card` | `#fbfaf7` | `#211f1b` | Tile / panel face |
| `--card-muted` | `#f4f1ea` | `#2a2721` | Section-difference faces |
| `--foreground` (ink) | `#1c1b18` | `#f2efe8` | Primary text |
| `--ink-soft` | `#57544c` | `#b7b2a6` | Secondary text |
| `--ink-faint` | `#7d796f` | `#8d887c` | Metadata |
| `--line` | `#e2ddd2` | `#38342c` | Hairlines |
| `--accent` | `#2f47d0` | `#93a2ff` | Primary actions/links |
| `--accent-soft` | `#e2e6fa` | `rgba(147,162,255,0.14)` | Accent fills |
| `--sand/sage/sky/blush/butter` | KVIST pastels | muted 12% warm tints | Bento tile tints |
| `--ok/warn/danger` | `#23784b / #9a6512 / #b23a27` | `#6fca8e / #e5b45c / #ff907d` | Status (always + text/icon) |
| `--radius-tile` | `1.75rem` | same | Bento tiles |
| `--radius-tile-md` | `1rem` | same | Small cards/inputs |
| `--radius-pill` | `9999px` | same | Buttons, chips |
| `--shadow-tile` | `0 1px 0 ink/4%, 0 14px 34px -20px ink/20%` | deepened | Resting tiles |
| `--ease-out-expo` | `cubic-bezier(.16,1,.3,1)` | same | default motion |

Type: display **Bricolage Grotesque** (`--font-display`), body **Geist**, data **Geist Mono**.
Scale: 11/12/13(df:14)/16/17/20 + fluid display `clamp(2.25rem, 5vw+1rem, 4.5rem)`.
User-choice prices, counts, timers use `font-variant-numeric: tabular-nums` (Geist Mono in dashboards).

## 2. Motion
- durations: instant 150ms / fast 250ms / normal 400ms; easing `--ease-out-expo`; exits linear 60%.
- Only transform/opacity animate. `prefers-reduced-motion: reduce` → 1ms fades everywhere.
- Marquee ticker uses translateX loop (linear, `border-t-2 border-dashed` divider styling allowed).

## 3. Components (state matrix REQUIRED: default/hover/focus-visible/active/disabled/loading/error)
- **Button**: pill; heights 36/44/52; variants: `primary` (ink fill, canvas text), `accent` (accent fill), `secondary` (card face + hairline), `danger`. Focus = 2px outline + 2px offset canvas ring. Hover = faint lift + face shift; no scale-induced layout shift (≤2% translate OK with reduced-motion guard).
- **Tile**: `radius-tile` card, `shadow-tile`, padding `1.25–2rem`, optional tint background (`bg-sand` etc.), hover lifts media `scale(1.02)` only under `(hover:hover)`.
- **Badge/Chip**: pill, `text-xs` semibold, tinted soft fills, never color-only (dot + label).
- **PriceTag**: `--font-display` semibold + tabular; strike-through old price + "was" sr text.
- **Input**: label above, `radius-tile-md`, 48px min, error via `--danger` + `aria-describedby`.
- **Grid**: bento rows `grid gap-3 md:gap-4`, container `max-w-6xl` (~72rem) unless admin: `max-w-[1400px]`.
- **Admin**: same tokens, higher density (13px cells, 44px rows), sidebar + topbar, one primary button/page.

## 4. Accessibility (WCAG 2.2 AA — gates in Phase 15)
- Skip link first, landmarks unique, one h1 per page, focus never obscured (`scroll-pt-24`).
- Contrast: ink/canvas ≈ 14:1, ink-soft ≈ 7:1 (light) / 6:1 (dark) — verified pair set.
- Dark-mode glass must stay ≥ bg-white/80-equivalent opacity; borders must be visible in both modes.
- Targets ≥44px (24px WCAG floor honored as 44 for consistency); data-table scroll regions keyboard-focusable.
- Status never color-only. `cursor-pointer` on all clickables. Alt text on every informative image.

## 5. Content & icons
- Sentence case everywhere; buttons name the verb ("Add to cart" → toast "Added to cart").
- SVG icons only (Lucide set inlined in `src/components/icon.tsx`) — NEVER emoji as UI icons.
- Gaming copy: energetic but fraud-aware. Legal pages get plain-language summaries at top.

## 6. Theme engine
`src/components/theme.tsx`: class-based `.dark`, default = system, persisted localStorage, inline
anti-flash script in root layout. `color-scheme` set per theme via CSS. Toggle must be 44px target.
