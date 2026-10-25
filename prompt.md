# The Master Production eCommerce Prompt & Architecture Blueprint

> **How to use this document**:
> Copy the prompt in **Section 1 ("The Master Prompt")** and pass it to an advanced AI coding agent (e.g. Antigravity, Claude Code, Cursor, Codex) to scaffold, architect, and deliver a best-in-class, production-grade eCommerce web application from zero to deployment.

---

## Section 1: The Master Prompt (Copy & Paste Ready)

```markdown
You are a Staff Full-Stack Software Engineer, Principal Product Designer, and Security Architect specializing in high-performance eCommerce systems.

Your objective is to design, architect, and build a world-class, production-ready, full-stack eCommerce platform from scratch. The application must feature high-converting Scandinavian Bento aesthetics, an escrow-grade financial ledger, high-concurrency inventory allocation, native digital fulfillment, an intuitive customer account hub, and an enterprise backoffice dashboard.

Follow the specifications below strictly. Do NOT provide placeholders, truncated code, or pseudo-implementations. Every component, API route, database migration, and test must be complete, idiomatic, and production-ready.

---

### 1. TECH STACK & SYSTEM FOUNDATION
- **Framework**: Next.js 16+ (App Router, Turbopack, Partial Prerendering / Cache Components, Server Actions, React 19).
- **Language**: Strict TypeScript (`strict: true`, no `any`, complete interface declarations for every entity).
- **Styling**: Tailwind CSS v4 with custom design tokens, container queries, and native View Transitions.
- **Database & Auth**: PostgreSQL 16/17 (Supabase or Neon) with connection pooling, strict relational schemas, domain enums, and foreign keys.
- **ORM / Driver**: Raw typed SQL pool (`pg`) or Prisma/Drizzle with connection recycling and parameterized queries.
- **Security & Cryptography**: Node.js `node:crypto` (AES-256-GCM authenticated encryption for sensitive vault credentials + HMAC-SHA256 blind indexing for searchable ciphertexts).
- **Testing & Verification**: Node.js native test runner (`node --test`), Playwright E2E testing, ESLint 9, zero TypeScript errors (`tsc --noEmit`).

---

### 2. DESIGN SYSTEM: SCANDINAVIAN BENTO LUXURY (KVIST SPEC)
The UI must deliver a calm, tactile, editorial Scandinavian luxury feel inspired by KVIST (`demo.codeandchill.store/kvist/`). Avoid generic corporate dashboard styling or cluttered retail templates.

#### A. Bento Geometry & Elevation
- **Outer Containers & Drawers**: `rounded-[28px]` or `rounded-[32px]` with subtle hairline borders (`border border-line/70`).
- **Inner Content Tiles**: `rounded-[24px]` with dual-layer shadows:
  - Base: `box-shadow: 0 1px 3px 0 rgba(0,0,0,0.02), 0 4px 12px 0 rgba(0,0,0,0.03)` (`shadow-tile`).
  - Hover Lift: `box-shadow: 0 8px 24px -4px rgba(0,0,0,0.08), 0 2px 6px -1px rgba(0,0,0,0.04)` (`shadow-lift`) with `hover:-translate-y-1`.
- **Controls & Navigation**: `rounded-full` pill badges, search bars, category tags, and buttons.

#### B. Color Tokens & Nordic Pastel System
- **Surfaces**: Canvas (`#F7F6F2` Light / `#0D0E11` Dark), Cards (`#FFFFFF` Light / `#131418` Dark), Lines (`rgba(0,0,0,0.08)` / `rgba(255,255,255,0.08)`).
- **Inks**: Foreground Headline (`#111110`), Muted Body (`#666560`), Fine Print (`#9E9C96`).
- **Pastel Canvas Accents (Used for Product & Feature Canvases)**:
  - **Sand**: `#F7F6F2` (Border `#E8E6DF`)
  - **Sage**: `#E6F3E6` (Border `#B9E0BA`)
  - **Sky**: `#E3EFFB` (Border `#B2D3F5`)
  - **Blush**: `#FBE8E5` (Border `#F2C5BD`)
  - **Butter**: `#FEF5D9` (Border `#FBE599`)

#### C. Fluid Full-Screen Architecture
- **Full Viewport Width**: Never box the entire application into narrow `max-w-5xl` or `max-w-6xl` containers with giant empty side gutters. All layouts must be **fluid full-screen width** (`w-full`), using responsive breathing gutters (`px-4 sm:px-6 lg:px-8 xl:px-12 2xl:px-16`).
- **Grids**: Product and category grids must responsively scale across viewports: `grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-6`.

#### D. Motion Physics & Springs
- Exponential easing: `cubic-bezier(0.16, 1, 0.3, 1)`.
- Active interaction feedback: `active:scale-95` on buttons, pills, and steppers.
- View Transitions: Slide-and-fade route transitions using `::view-transition-old(root)` and `::view-transition-new(root)`.
- Live Pulse Telemetry: Dual-ring pulsing green radar dots (`animate-ping` + solid inner core) for live feeds and worker health.
- Accessibility: Automatic `prefers-reduced-motion` overrides reducing animations to `1ms`.

---

### 3. FRONTEND ARCHITECTURE & USER JOURNEY

#### A. Navigation & Storefront Header
- **Floating Pill Navbar**: `sticky top-0 z-40 w-full` with glassmorphism backdrop blur (`backdrop-blur-lg bg-card/85 border border-line/60 rounded-full`).
- Includes monogram logo, category nav links, expand-on-focus search input, dark/light theme toggle, user account trigger, and interactive cart pill badge with animated count scaler.

#### B. Storefront Sections (KVIST 8-Stage Hierarchy)
1. **Hero Bento Grid**:
   - 7-col Manifesto Tile: Status badge with live pulse, high-contrast headline (*"Calm objects for slow homes"* / *"Calm gaming credits. Delivered instantly"*), primary dark action pill, secondary border pill, and verified user avatar rating pill.
   - 5-col Bestseller Showcase: Pastel canvas backdrop, floating badge artwork, glassmorphism bottom quick-card with price and direct top-up action.
   - Flash Lot Tile: Highlighted deal with animated countdown or bonus lot banner.
   - Highway Dispatch Tile: Real-time SLA commitment with moving dashed-road and vehicle animation.
2. **Infinite Marquee Ticker**: Continuous seamless linear banner highlighting trust badges, SLA, and payment methods.
3. **Category Bento Grid ("Find your game / Find your corner")**: Asymmetric layout featuring one 2×2 prominent hero category card + quadrant cards with circular rotating arrow buttons (`group-hover:-rotate-45`).
4. **Interactive Favourites Showcase ("This week's favourites")**: Category filter pills with active sliding pill backdrops and an 8-card responsive pastel product grid.
5. **Brand Manifesto Split Bento**: Left quote & live statistics (e.g. 2.9M+ delivered, 99.7% automated, <25s SLA) + right verified carrier visual card.
6. **The Promise (4 Pastel Bento Tiles)**: 4 distinct pastel tiles (`Sky`, `Blush`, `Butter`, `Sage`) outlining fulfillment speed, authenticity, warranties, and 24/7 human support.
7. **Social Proof & Reviews**: 3 customer review figures with 5 gold stars, authentic feedback quotes, and player avatars.
8. **The Letter / VIP Drop Bento**: Full-width inky container with email subscription pill and instant optimistic confirmation.
9. **Architectural Footer**: Deep inky container (`#0D0E11`) with oversized brand watermark typography, multi-column navigation, and live worker cluster ping.

#### C. Catalog & Shop Desk (`/shop`)
- Search by keyword with instant clear button.
- Dynamic sorting: Featured, Price (Low to High), Price (High to Low), Rating.
- Horizontal category pill tabs with URL query sync (`?c=...`).
- Fast empty state with clear-filters trigger.

#### D. Quick Cart & Slide-In Bento Drawer
- Slide-out sheet (`rounded-[28px]`, `w-[min(560px,calc(100vw-24px))]` on desktop; 100% full-screen edge-to-edge on mobile).
- Header with rotating close button (`hover:rotate-90`).
- Free shipping / bonus progress bar.
- Item rows with image thumbnail, title, price, and pill quantity steppers (`+` / `-` / delete).
- Real-time subtotal, tax estimation, and prominent checkout action.

#### E. Customer Account Hub (`/account`)
- **Left 4-Col Tile**: Avatar monogram badge, user greeting, verification score pill, wallet balance display with deposit action, backoffice launcher, and sign-out.
- **Right 8-Col Tile**: Order history feed with item badges, order numbers, placed timestamps, total amounts, status chips, and **4-step horizontal progress steppers** (*Confirmed → Routing → Carrier Dispatched → Delivered*).

---

### 4. BACKEND, DATABASE & FINANCIAL ENGINE

#### A. Database Schema Blueprint
Implement the following relational tables in PostgreSQL:
1. `users` & `profiles`: Roles (`customer`, `support_agent`, `finance_manager`, `super_admin`), verification tiers (1-3), wallet balances.
2. `catalog_categories`: Slugs, display names, pastel tint tokens, sort orders.
3. `catalog_items`: Products, titles, descriptions, publishers, category IDs, status (`active`, `draft`, `archived`).
4. `catalog_denominations`: SKUs, labels, amounts, prices (integer cents), compare-at prices, stock lanes (`in_stock`, `low`, `restocking`).
5. `orders`: Unique order numbers (`SLX-YYYY-NNNNNN`), user IDs, customer emails, status (`pending`, `processing`, `delivering`, `delivered`, `failed`, `refunded`, `disputed`), gross cents, tax cents, fee cents, payment gateways, risk scores.
6. `order_items`: Order ID, SKU, quantity, unit price cents, payload recipient info.
7. `vault_inventory`: Encrypted digital keys/vouchers (`ciphertext`, `iv`, `auth_tag`, `aad`, `blind_index`), SKU, expiry date, status (`available`, `reserved`, `delivered`, `quarantined`, `burned`).
8. `finance_accounts`: Double-entry chart of accounts (Assets: Cash, Gateway Receivables; Liabilities: Unearned Revenue, Customer Wallet; Revenue: Gross Sales; Expenses: COGS, Gateway Fees).
9. `finance_journal_entries`: Transaction timestamps, references (`order_id`, `refund_id`), balanced debits and credits.
10. `finance_journal_lines`: Entry ID, account ID, debit cents, credit cents (must enforce `SUM(debit) == SUM(credit)` via trigger or validation).
11. `idempotency_keys`: Key string, request path, request body hash, response status, response body, expiration timestamp.
12. `audit_logs`: User ID, IP address, user agent, action, resource, diff changes (JSONB).

#### B. Concurrency & Allocation Safety
- Vault code reservation must use atomic row locking to prevent double-spending under concurrent traffic:
  ```sql
  SELECT id, ciphertext, iv, auth_tag, aad 
  FROM vault_inventory 
  WHERE sku = $1 AND status = 'available' 
  ORDER BY id ASC 
  LIMIT 1 
  FOR UPDATE SKIP LOCKED;
  ```
- Wrap multi-step allocation and order creation in serializable transactions.

#### C. Idempotency Protocol
- All mutation endpoints (`/api/checkout`, `/api/orders/[id]/refund`, webhook listeners) must require an `Idempotency-Key` header.
- If a request with the same key and identical payload arrives: return the cached response immediately.
- If a request with the same key but different body arrives: return `409 Conflict`.
- Concurrent duplicate requests must serialize safely without double-charging.

#### D. Zero-Loss Digital Key Encryption
- Use AES-256-GCM authenticated encryption for all voucher codes and digital serials:
  - Generate a cryptographic 12-byte IV for each secret.
  - Compute a 16-byte authentication tag.
  - Bind Associated Authenticated Data (AAD) containing the SKU and Order ID to prevent ciphertext relocation attacks.
  - Compute HMAC-SHA256 blind indices of the plaintexts for O(1) indexed lookups without exposing unencrypted secrets.

---

### 5. OPERATIONAL BACKOFFICE (`/admin` & `/dashboard`)

#### A. Layout Architecture
- Desktop: Standalone floating sidebar bento tile (`fixed inset-y-3 left-3 w-64 rounded-[28px]`) with navigation grouped into Overview, Orders, Catalog, Suppliers, Finance, Fraud, and Telemetry.
- Offset canvas (`lg:pl-[18rem]`) spanning **100% full-screen width** with no rigid max-width wrappers.

#### B. Core Dashboard Pages
1. **Overview Dashboard (`/admin`)**:
   - 4 KPI Bento Tiles with pastel tints (Total 24h Revenue, Delivered Orders, Active Cart Sessions, Fulfillment SLA).
   - Real-time live dispatch event feed with streaming pulse badges.
   - Supplier route circuit-breaker telemetry cards (SmileOne, UniPin, CodaShop, Vault Direct).
   - Operational recent orders table.
2. **Orders Console (`/admin/orders`)**:
   - Pill status filter bar with live count badges (*All, Processing, Delivering, Delivered, Flagged, Failed*).
   - Real-time search bar (order ID, customer, email, player ID).
   - Dense table with risk scoring indicators.
   - **Slide-Out Inspection Drawer**: Clicking any order slides out a `480px` panel showing order chronology, connected 4-step vertical stepper, player credentials, and status advance actions (*"Mark as Delivering"*, *"Mark as Delivered"*).
3. **Catalog & Taxonomy (`/admin/catalog` & `/admin/catalog/categories`)**:
   - SKU management, pricing overrides, live vs. draft toggles.
   - Category editor with inline rename, sort order, and safe category deletion with product re-assignment.
4. **Suppliers & Circuit Breakers (`/admin/inventory/suppliers`)**:
   - Route health tracking (error rate %, P99 latency ms, active circuit state: `closed`, `half_open`, `open`).

---

### 6. QUALITY, SECURITY & VERIFICATION GATES
Before considering the implementation complete, you must verify that:
1. `npx tsc --noEmit` exits with **0 errors**.
2. `npm run lint` exits with **0 errors and 0 warnings**.
3. All unit and accounting tests pass with **0 failures** (including balanced double-entry journals, concurrent inventory locking, AES-256-GCM roundtrip, and fraud verdicts).
4. `npm run build` succeeds in Turbopack with all routes compiling as static or partial prerendered targets.
5. All interactive targets meet WCAG 2.2 AA standards (minimum 44×44px touch targets, visible focus rings, valid ARIA labels).
```

---

## Section 2: Architectural Blueprints & Code Contracts

### 1. Double-Entry Accounting Ledger (Immutable Proof of Funds)

```
                       ┌──────────────────────┐
                       │ Customer Pays $50.00 │
                       └──────────┬───────────┘
                                  │
         ┌────────────────────────┴────────────────────────┐
         ▼                                                 ▼
┌──────────────────┐                              ┌──────────────────┐
│ DEBIT (Asset)    │                              │ CREDIT (Liab)    │
│ Gateway Clearing │                              │ Unearned Revenue │
│      $50.00      │                              │      $50.00      │
└────────┬─────────┘                              └────────┬─────────┘
         │                                                 │
         │ Fulfillment Clears (<60s)                       │
         ▼                                                 ▼
┌──────────────────┐                              ┌──────────────────┐
│ DEBIT (Liab)     │                              │ CREDIT (Rev)     │
│ Unearned Revenue │                              │ Gross Sales      │
│      $50.00      │                              │      $50.00      │
└──────────────────┘                              └──────────────────┘
```

#### Journal Validation Rule:
Every transaction recorded in the database must enforce:
$$\sum \text{Debit Cents} = \sum \text{Credit Cents}$$
Transactions with fractional cents, single lines, or unbalanced sums must be atomically rejected.

---

### 2. High-Concurrency Vault Allocation Contract

To prevent race conditions where multiple customers purchase the same voucher code simultaneously during flash sales:

```typescript
// src/lib/vault-allocator.ts
import { PoolClient } from "pg";

export async function allocateVaultItem(client: PoolClient, sku: string, orderId: string) {
  // 1. Atomically lock and claim exactly one available code
  const result = await client.query(
    `UPDATE vault_inventory
     SET status = 'reserved',
         order_id = $2,
         reserved_at = NOW()
     WHERE id = (
       SELECT id 
       FROM vault_inventory
       WHERE sku = $1 AND status = 'available'
       ORDER BY id ASC
       LIMIT 1
       FOR UPDATE SKIP LOCKED
     )
     RETURNING id, ciphertext, iv, auth_tag, aad;`,
    [sku, orderId]
  );

  if (result.rowCount === 0) {
    throw new Error(`INVENTORY_DEPLETED: No available codes for SKU ${sku}`);
  }

  return result.rows[0];
}
```

---

### 3. AES-256-GCM Authenticated Encryption with AAD

```typescript
// src/lib/crypto.ts
import { createCipheriv, createDecipheriv, randomBytes, createHmac } from "node:crypto";

const ALGORITHM = "aes-256-gcm";
const KEY = Buffer.from(process.env.VAULT_MASTER_KEY_HEX!, "hex");
const BLIND_KEY = Buffer.from(process.env.BLIND_INDEX_KEY_HEX!, "hex");

export interface EncryptedPayload {
  ciphertext: string;
  iv: string;
  authTag: string;
  aad: string;
  blindIndex: string;
}

export function encryptVaultSecret(secret: string, aadString: string): EncryptedPayload {
  const iv = randomBytes(12);
  const cipher = createCipheriv(ALGORITHM, KEY, iv);
  
  cipher.setAAD(Buffer.from(aadString, "utf8"));
  
  let ciphertext = cipher.update(secret, "utf8", "hex");
  ciphertext += cipher.final("hex");
  const authTag = cipher.getAuthTag().toString("hex");

  // Deterministic HMAC for indexable equality searches without decrypting
  const blindIndex = createHmac("sha256", BLIND_KEY).update(secret).digest("hex");

  return {
    ciphertext,
    iv: iv.toString("hex"),
    authTag,
    aad: aadString,
    blindIndex,
  };
}

export function decryptVaultSecret(payload: { ciphertext: string; iv: string; authTag: string; aad: string }): string {
  const decipher = createDecipheriv(ALGORITHM, KEY, Buffer.from(payload.iv, "hex"));
  decipher.setAAD(Buffer.from(payload.aad, "utf8"));
  decipher.setAuthTag(Buffer.from(payload.authTag, "hex"));

  let decrypted = decipher.update(payload.ciphertext, "hex", "utf8");
  decrypted += decipher.final("utf8");
  return decrypted;
}
```

---

## Section 3: Step-by-Step Execution Phasing Plan

When an agent executes the prompt, it should follow this 5-stage protocol:

| Phase | Focus | Key Deliverables | Verification Milestone |
| :--- | :--- | :--- | :--- |
| **Phase 1** | **Design Primitives & Tokens** | Global CSS variables, `rounded-[28px]`, dual-layer shadows (`shadow-tile`, `shadow-lift`), Bricolage / Geist font pairings, and View Transitions. | Storybook / preview tests render bento geometry. |
| **Phase 2** | **Storefront & Navigation** | Floating pill navbar, 8-section KVIST bento homepage, `/shop` filter desk, responsive 6-col product grids, and slide-in bento cart drawer. | `npm run build` static prerender succeeds. |
| **Phase 3** | **Customer Account Hub** | `/account` profile card, wallet balance, security audit score, order history with 4-stage linear progress steppers. | Client interaction and order status transitions pass. |
| **Phase 4** | **Database, Ledger & Vault** | PostgreSQL schema migrations, double-entry financial ledger journal triggers, AES-256-GCM vault encryption, and concurrency lock tests. | Unit test suite (`npm test`) passes 100%. |
| **Phase 5** | **Backoffice Operations** | `/admin` overview telemetry, live dispatch event stream, `/admin/orders` with sliding inspection drawer, and supplier circuit-breaker monitors. | All CLI verification gates green (`tsc`, `lint`, `test`, `build`). |

---

## Section 4: Recommended Slash Commands & Development Workflows

When implementing or iterating on this codebase with an AI assistant:
- `/plan`: Generate a phased atomic checklist before touching complex financial or database logic.
- `/goal`: Run long-running end-to-end execution across all 300+ routes with comprehensive verification.
- `/boost`: Deep research and rigorous verification for cryptographic key management and double-entry accounting.
- `/learn`: Persist custom team patterns and supplier API schemas into project memory.
