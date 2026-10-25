# Slix — Enterprise Gaming & Digital Currency Ecosystem

Slix is a high-performance gaming top-up and digital gift card platform built with Next.js 16 (App Router, Turbopack, Cache Components, Partial Prerendering) and Supabase PostgreSQL.

## Architecture & Tech Stack

- **Framework**: Next.js 16.4.3 (App Router with Next 16 `proxy` convention)
- **UI & Design**: React 19.3, Tailwind CSS v4, KVIST bento grid design system (Dark & Light modes)
- **Database & Auth**: Supabase PostgreSQL (PostgreSQL 17+), `@supabase/ssr`, `@supabase/supabase-js`, `pg` connection pool
- **Deployment**: Vercel (Edge-ready, serverless functions, automatic caching)
- **Security & Integrity**: Double-entry ledger (`finance`), voucher vault with AES-256-GCM envelope encryption, rate limiting, and velocity fraud detection (`fraud`)

---

## Supabase & Database Architecture

The PostgreSQL schema is partitioned across core domains:
- `public.profiles`: Application user profiles extending Supabase `auth.users`
- `catalog`: Games, gift cards, streaming apps, denominations, supplier routing, regional pricing
- `orders`: RANGE-partitioned orders (`orders.orders`) with monthly partition tables (`orders_2610`, etc.) and items
- `fulfillment`: Digital voucher vault (encrypted payloads with HMAC blind index) and worker lease queue
- `finance`: Immutable double-entry ledger (`accounts`, `journals`, `ledger_lines`)
- `fraud`: Velocity counters, rule-based fraud scoring, and HMAC-blind blocklists
- `support`: Customer tickets and real-time chat messages
- `cms`: Promotional banners, coupons, and merchandising rules
- `audit`: Immutable event logs and order idempotency

---

## Environment Variables

Copy `.env.example` to `.env.local` and configure your credentials:

```bash
cp .env.example .env.local
```

### Required Variables:
- `NEXT_PUBLIC_SUPABASE_URL`: Your Supabase project URL (`https://<project-ref>.supabase.co`)
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`: Supabase anon/public API key
- `SUPABASE_SERVICE_ROLE_KEY`: Supabase service role key (for background jobs and admin APIs)
- `POSTGRES_URL`: Supabase Transaction Pooler connection string (`port 6543`)
- `POSTGRES_URL_NON_POOLING`: Direct PostgreSQL connection string (`port 5432`)
- `SLIX_VAULT_KEY`: 64-character hex key (AES-256) for voucher payload envelope encryption

---

## Getting Started

### 1. Install Dependencies
```bash
npm install
```

### 2. Run Database Migrations & Seeds
Initialize schemas, tables, partitions, and catalog seed data in Supabase:
```bash
npm run db:migrate
```

### 3. Run Development Server
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) in your browser.

### 4. Run Test Suite
```bash
npm test
```

### 5. Build for Production
```bash
npm run build
```

---

## Deploying to Vercel

1. Push your repository to GitHub (`asmodeus-oos/Slix`).
2. Import the repository in [Vercel](https://vercel.com/new).
3. Connect the Supabase Integration or copy environment variables from `.env.local` to the Vercel Project Settings:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `SUPABASE_SERVICE_ROLE_KEY`
   - `POSTGRES_URL`
   - `POSTGRES_PRISMA_URL`
   - `POSTGRES_URL_NON_POOLING`
   - `SLIX_VAULT_KEY`
4. Deploy! Vercel will build and prerender all routes cleanly with Turbopack.
