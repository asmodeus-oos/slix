# KVIST Design System & Architecture Specification ("Warm Bento")

> **Version**: 2.0.0 (Slix × KVIST Edition)  
> **Aesthetic Archetype**: Scandinavian Calm Meets Organic Bento-Grid Ergonomics  
> **Reference Architecture**: [KVIST](https://demo.codeandchill.store/kvist) by Hasib (OVERSHOOT)  
> **Surfaces Covered**: Storefront Discovery, Top-Up Studios, Live Cart Drawer, Split Checkout, Customer Account & Identity, Backoffice Operations Dashboard

---

## 1. Design Philosophy: "Calm Objects, Instant Action"

KVIST is rooted in Scandinavian functionalism: warm tactile surfaces, deliberate asymmetric bento grids, oversized pill buttons, organic typography with high optical expressiveness, and buttery ease-out-expo physics. 

When translated to high-velocity gaming commerce (**Slix**), it bridges two worlds:
1. **Calm Tactility**: Warm unbleached paper canvas (`#f2efe9`), soft porcelain cards (`#fbfaf7`), whisper-thin hairline dividers (`#e2ddd2`), and muted earth pastels (`sand`, `sage`, `sky`, `blush`, `butter`).
2. **Instant Micro-Feedback**: 60-frame-per-second ease-out-expo transitions (`cubic-bezier(0.16, 1, 0.3, 1)`), view transitions between views, pulsing real-time delivery telemetry, and pill-shaped interactive anchors that scale smoothly on tap.

### Core Tenets
- **Never Pure Black or Pure White**: Canvas is always warm paper (`#f2efe9` light, `#161511` dark). Cards are off-white parchment (`#fbfaf7` light, `#211f1b` dark). Text is charcoal soot (`#1c1b18` light, `#f2efe8` dark).
- **The Bento Grid as the Primitive**: Every section is composed of rounded-tile cards (`radius-tile: 1.75rem / 28px`) packed into modular 12-column layouts with uniform 12px/16px gaps.
- **Pills for Interaction**: Primary buttons, status badges, category filters, and search inputs are fully pill-shaped (`rounded-full`). Cards are organic tiles (`rounded-[28px]`).
- **Floating Shells**: Both the Storefront Header and the Admin Sidebar float above the canvas on inset margins (`top-4`, `inset-y-3 left-3`) with frosted glass backdrop blurs.

---

## 2. Complete Design Tokens

### 2.1 Surfaces & Canvas

| Token | Light Value | Dark Value | CSS Custom Property | Semantic Role |
|---|---|---|---|---|
| `canvas` / `background` | `#f2efe9` | `#161511` | `var(--color-canvas)` | Root viewport canvas (warm paper / deep charcoal) |
| `card` | `#fbfaf7` | `#211f1b` | `var(--color-card)` | Elevated bento tile surface |
| `card-muted` | `#f4f1ea` | `#2a2721` | `var(--color-card-muted)` | Secondary inset sections, nested lists |
| `line` | `#e2ddd2` | `#38342c` | `var(--color-line)` | Hairline dividers, subtle card borders |
| `ink` / `foreground` | `#1c1b18` | `#f2efe8` | `var(--color-ink)` | Primary titles, bold prices, active states |
| `ink-soft` | `#57544c` | `#b7b2a6` | `var(--color-ink-soft)` | Subtitles, supporting copy, navigation items |
| `ink-faint` | `#7d796f` | `#8d887c` | `var(--color-ink-faint)` | Microcopy, timestamps, breadcrumbs, hints |

### 2.2 Brand & Pastel Accent Palette

| Token | Hex | Dark Shift | CSS Variable | Usage |
|---|---|---|---|---|
| `accent` | `#2f47d0` | `#93a2ff` | `var(--color-accent)` | Vibrant ultramarine blue for key calls-to-action & avatar discs |
| `accent-soft` | `#e2e6fa` | `rgba(147,162,255,0.14)` | `var(--color-accent-soft)` | Soft highlight fills, active chips, icon backdrops |
| `sand` | `#ebe2d4` | `#292519` | `var(--color-sand)` | Warm beige hero tile tint, PUBG / Battle Royale backdrops |
| `sage` | `#dbe4d3` | `#1f271e` | `var(--color-sage)` | Soft botanical green tint, tactical games, vouchers |
| `sky` | `#dbe3ee` | `#1e2733` | `var(--color-sky)` | Soft frost blue tint, Steam / gift cards, streaming apps |
| `blush` | `#efded7` | `#2d211c` | `var(--color-blush)` | Warm terracotta pastel, flash deals, special promos |
| `butter` | `#f1e7c6` | `#2b2414` | `var(--color-butter)` | Soft cream yellow tint, high-value bundles, VIP perks |
| `stone` | `#e5e2db` | `#23211c` | `var(--color-stone)` | Neutral card inset tone |

### 2.3 Semantic Status Colors

| State | Light Fill | Light Text | Dark Fill | Dark Text | Meaning |
|---|---|---|---|---|---|
| **Success / OK** | `#dcefe2` | `#23784b` | `rgba(111,202,142,0.16)` | `#6fca8e` | Delivered order, verified KYC, healthy ping, stock in-stock |
| **Warning** | `#f6e8cc` | `#9a6512` | `rgba(229,180,92,0.14)` | `#e5b45c` | Pending payment, manual verification, restocking stock |
| **Danger** | `#fbe3dd` | `#b23a27` | `rgba(255,144,125,0.14)` | `#ff907d` | Payment failed, chargeback, fraud block, critical alert |

---

## 3. Typography: Expressive Curves & Strict Tabular Figures

KVIST relies on a three-font architecture:
1. **Display Font**: **Bricolage Grotesque** (`font-display`). Used for primary titles, numerical metrics, hero statements, and price tags. Characters feature organic flared terminals, high optical sizing range (12..96), and tight tracking (`-0.03em` to `-0.04em`).
2. **Interface Body**: **Geist** (`font-sans`). Neutral, modern neo-grotesque for UI labels, descriptive copy, button text, and instructions.
3. **Data & Metadata**: **Geist Mono** (`font-mono`). Monospace with `tabular-nums` for timestamps, SKU identifiers, order numbers (`SLX-2026-XXXX`), hash values, and table header labels (`uppercase tracking-[0.12em]`).

### Scale Hierarchy
- **Hero Display**: `clamp(2.5rem, 5vw, 4.5rem)` · Line height `1.08` · `tracking-[-0.04em]` · `font-bold`
- **Section Heading (H2)**: `clamp(1.8rem, 3.2vw, 2.5rem)` · Line height `1.15` · `tracking-[-0.03em]` · `font-semibold`
- **Tile Card Title (H3)**: `1.25rem` – `1.5rem` · Line height `1.25` · `tracking-tight`
- **UI Body Large**: `1.0625rem` (17px) · Line height `1.55` · `font-normal`
- **UI Body Standard**: `0.9375rem` (15px) · Line height `1.5` · `font-normal`
- **UI Fine Print / Metadata**: `0.8125rem` (13px) · Line height `1.4` · `font-medium text-ink-soft`
- **Microchip Tag**: `0.6875rem` (11px) · `uppercase tracking-[0.14em]` · `font-mono`

---

## 4. Geometry, Radii & Shadows

### 4.1 Radii Tokens
- **Bento Tile Corner**: `--radius-tile: 1.75rem (28px)` (`rounded-tile` or `rounded-[28px]`). Large cards use `32px` on desktop.
- **Inner Nested Card**: `--radius-tile-md: 1rem (16px)` (`rounded-2xl`). Always nested inside a tile with ≥12px padding so curvature aligns harmoniously.
- **Pill Primitives**: `--radius-pill: 9999px` (`rounded-full`). Mandatory for all buttons, search bars, category tags, avatar discs, and status badges.

### 4.2 Elevation & Shadow Layers
KVIST avoids harsh drop shadows in favor of a dual-layer ambient occlusion:
- **Resting Tile Shadow (`--shadow-tile`)**:  
  `0 1px 0 rgba(28, 27, 24, 0.04), 0 14px 34px -20px rgba(28, 27, 24, 0.20)`  
  *Dark mode*: `0 1px 0 rgba(0, 0, 0, 0.3), 0 18px 40px -22px rgba(0, 0, 0, 0.6)`
- **Hover Lift Shadow (`--shadow-lift`)**:  
  `0 1px 0 rgba(28, 27, 24, 0.05), 0 22px 44px -20px rgba(28, 27, 24, 0.28)`  
  *Dark mode*: `0 1px 0 rgba(0, 0, 0, 0.3), 0 26px 52px -20px rgba(0, 0, 0, 0.7)`

---

## 5. Motion, Physics & View Transitions

### 5.1 The Expo Easing Contract
All interactive motion in KVIST follows the organic exponential deceleration curve:
```css
--ease-out-expo: cubic-bezier(0.16, 1, 0.3, 1);
```
- **Micro-interactions (tap, hover, toggle)**: `150ms var(--ease-out-expo)`
- **UI Shifts (drawer slide, mobile sheet reveal)**: `300ms var(--ease-out-expo)`
- **Page & View Transitions**: `420ms var(--ease-out-expo)`
- **Hero Image Morphing**: `620ms var(--ease-out-expo)`

### 5.2 View Transitions API
```css
::view-transition-old(root) {
  animation: 0.42s var(--ease-out-expo) both vt-out;
}
::view-transition-new(root) {
  animation: 0.42s var(--ease-out-expo) both vt-in;
}
@keyframes vt-out {
  to { opacity: 0; transform: translateY(-10px); }
}
@keyframes vt-in {
  from { opacity: 0; transform: translateY(14px); }
}
```

### 5.3 Interactive Physics & Feedback
- **Tap Compression**: All buttons and clickable tiles use `active:scale-[0.98]` or `active:scale-[0.99]`.
- **Card Hover Zoom**: Product media zoom `scale-[1.03]` within an `overflow-hidden` container on hover.
- **Button Hover Rotate**: Icon buttons (like drawer close `X`) gently rotate on hover: `hover:rotate-90 transition-transform duration-300`.
- **Sliding Pill Indicator**: Navbars and tab groups place a shared sliding background behind the active link (`relative isolate` + `absolute inset-0 -z-10 rounded-full bg-ink text-canvas`).
- **Live Pulse Dot**: Real-time order and telemetry feeds feature a double-ring pulse:
  ```html
  <span class="relative grid size-2 place-items-center">
    <span class="absolute size-2 animate-ping rounded-full bg-ok/70" />
    <span class="size-2 rounded-full bg-ok" />
  </span>
  ```

---

## 6. Core Component Blueprints

### 6.1 Floating Storefront Header
The signature KVIST navbar floats centered at the top of the viewport:
```tsx
<header className="fixed inset-x-0 top-0 z-40 px-3 pt-[max(0.75rem,env(safe-area-inset-top))] sm:px-5 sm:pt-4">
  <div className="mx-auto flex h-16 max-w-6xl items-center justify-between rounded-full bg-card/85 pl-5 pr-2 shadow-tile backdrop-blur-lg border border-line/60">
    {/* Brand Monogram */}
    <Link href="/" className="inline-flex items-center gap-2 font-display text-[22px] font-bold tracking-[-0.04em] text-ink">
      <span className="grid size-8 place-items-center rounded-full bg-ink text-canvas">
        <Zap className="size-4" />
      </span>
      <span>Slix</span>
    </Link>

    {/* Center Navigation Pills */}
    <nav className="hidden items-center gap-1 lg:flex">
      {navItems.map(item => (
        <Link
          key={item.href}
          href={item.href}
          className="relative isolate block rounded-full px-4 py-2 text-[14px] font-medium transition-colors hover:bg-ink/[0.06] text-ink-soft hover:text-ink"
        >
          {item.active && <span className="absolute inset-0 -z-10 rounded-full bg-ink" />}
          <span className={item.active ? "text-canvas" : ""}>{item.label}</span>
        </Link>
      ))}
    </nav>

    {/* Actions: Theme Toggle, Cart Pill, Avatar */}
    <div className="flex items-center gap-2">
      <ThemeToggle />
      <Link href="/cart" className="relative flex h-12 items-center gap-2 rounded-full bg-ink pl-4 pr-3 text-[14px] font-medium text-canvas">
        <CartIcon className="size-[18px]" />
        <span>Cart</span>
        <span className="grid h-6 min-w-6 place-items-center rounded-full bg-canvas px-1.5 text-[12px] font-semibold text-ink">
          {itemCount}
        </span>
      </Link>
    </div>
  </div>
</header>
```

### 6.2 Bento Tile Card
```tsx
<article className="group relative flex flex-col justify-between overflow-hidden rounded-[28px] bg-card p-6 shadow-tile border border-line/60 transition-all duration-300 ease-expo hover:shadow-lift hover:-translate-y-0.5">
  {/* Content */}
</article>
```

### 6.3 Slide-in Cart Drawer
```tsx
<div className="fixed inset-0 z-50">
  <div className="absolute inset-0 bg-ink/25 backdrop-blur-sm transition-opacity" />
  <div className="fixed inset-y-2 right-2 flex w-[min(480px,calc(100vw-16px))] flex-col overflow-hidden rounded-[28px] bg-card p-6 shadow-lift border border-line">
    {/* Header with rotating close button */}
    <div className="flex items-center justify-between border-b border-line pb-4">
      <h2 className="font-display text-2xl font-bold tracking-tight text-ink">Your Cart</h2>
      <button className="grid size-10 place-items-center rounded-full bg-canvas text-ink transition-transform hover:rotate-90">
        <CloseIcon className="size-4" />
      </button>
    </div>
    {/* Scrollable Items */}
    <div className="flex-1 overflow-y-auto py-4 space-y-3">
      {/* Items */}
    </div>
    {/* Sticky Bottom Summary & CTA */}
    <div className="border-t border-line pt-4 space-y-3">
      <Button variant="accent" size="lg" className="w-full h-14 text-base font-semibold">
        Checkout · $49.99
      </Button>
    </div>
  </div>
</div>
```

### 6.4 Backoffice Operations Dashboard
The KVIST Dashboard replaces generic topbars with a dedicated desktop floating sidebar tile:
```tsx
{/* Floating Desktop Sidebar Tile */}
<aside className="tile fixed inset-y-3 left-3 z-30 hidden w-64 flex-col p-4 lg:flex rounded-[28px] bg-card border border-line shadow-tile">
  {/* Sidebar Header */}
  <div className="flex items-center justify-between px-2">
    <Link href="/admin" className="font-display text-xl font-bold tracking-tight text-ink">
      Slix Admin
    </Link>
    <span className="rounded-full bg-canvas px-2.5 py-1 font-mono text-[11px] uppercase tracking-[0.12em] text-ink-soft">
      LIVE
    </span>
  </div>

  {/* Navigation links with sliding active pill */}
  <nav className="mt-8 space-y-1">
    {navLinks.map(link => (
      <Link
        key={link.href}
        href={link.href}
        className={`relative isolate flex h-11 items-center gap-3 rounded-2xl px-4 text-[14px] font-medium transition-colors ${
          link.active ? "text-canvas" : "text-ink-soft hover:bg-ink/[0.04] hover:text-ink"
        }`}
      >
        {link.active && <span className="absolute inset-0 -z-10 rounded-2xl bg-ink" />}
        <link.icon className="size-4" />
        <span>{link.label}</span>
      </Link>
    ))}
  </nav>

  {/* Real-time Telemetry Card */}
  <div className="mt-auto space-y-3">
    <div className="flex items-center gap-3 rounded-2xl bg-canvas p-3">
      <div className="grid size-10 shrink-0 place-items-center rounded-full bg-accent text-[13px] font-semibold text-white">
        AD
      </div>
      <div className="min-w-0 flex-1">
        <p className="truncate text-[14px] font-medium text-ink">Admin Console</p>
        <p className="truncate font-mono text-[11px] text-ink-soft">operator@slix.gg</p>
      </div>
    </div>
  </div>
</aside>

{/* Offset Canvas Main Area */}
<main className="min-h-dvh bg-canvas lg:pl-[17.5rem] p-3 sm:p-5">
  {/* Dashboard Content */}
</main>
```

---

## 7. Accessibility Contract (WCAG 2.2 AA)

1. **Contrast Compliance**:
   - `ink` on `canvas` (`#1c1b18` on `#f2efe9`): **14.2:1** (exceeds AAA requirement).
   - `ink-soft` on `canvas` (`#57544c` on `#f2efe9`): **6.8:1** (exceeds AA requirement).
   - `accent` (`#2f47d0` on `#ffffff`): **8.6:1** (exceeds AA requirement).
2. **Interactive Target Minimum**: Every button, input, toggle, and tab has a minimum touch target of **44×44px**.
3. **Keyboard Navigation & Focus Ring**:
   Every clickable element features an explicit 2px focus ring:
   ```css
   :focus-visible {
     outline: 2px solid var(--accent);
     outline-offset: 2px;
   }
   ```
4. **Reduced Motion Grace**:
   When `prefers-reduced-motion: reduce` is active, all durations are set to `1ms` to respect user accessibility preferences without breaking state handlers.
