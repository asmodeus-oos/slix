-- ── Slix PostgreSQL 16 DDL (Phase 1 — huge_plan §Data Layer) ────────────────
-- Conventions: kebab-free snake_case, UUID PKs (gen_random_uuid()), timestamptz
-- everywhere, money ALWAYS integer cents (bigint) + currency char(3).
-- Order model is RANGE-partitioned on month_id for archival trim.

-- Extensions
CREATE EXTENSION IF NOT EXISTS citext;
CREATE EXTENSION IF NOT EXISTS pgcrypto;

CREATE SCHEMA IF NOT EXISTS auth;
CREATE SCHEMA IF NOT EXISTS catalog;
CREATE SCHEMA IF NOT EXISTS orders;
CREATE SCHEMA IF NOT EXISTS fulfillment;
CREATE SCHEMA IF NOT EXISTS finance;
CREATE SCHEMA IF NOT EXISTS fraud;
CREATE SCHEMA IF NOT EXISTS support;
CREATE SCHEMA IF NOT EXISTS cms;
CREATE SCHEMA IF NOT EXISTS audit;

-- ── profiles (public schema, linked to Supabase auth.users) ───────────────────
CREATE TABLE IF NOT EXISTS public.profiles (
  id            uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email         citext,
  phone         text,
  tier          text NOT NULL DEFAULT 'standard' CHECK (tier IN ('standard','verified','merchant')),
  locale        text NOT NULL DEFAULT 'en',
  status        text NOT NULL DEFAULT 'active' CHECK (status IN ('active','locked','closed')),
  created_at    timestamptz NOT NULL DEFAULT now(),
  updated_at    timestamptz NOT NULL DEFAULT now()
);

-- ── auth (custom auth schema when running self-hosted) ────────────────────────
CREATE TABLE IF NOT EXISTS auth.users (
  id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  email         citext NOT NULL UNIQUE,
  email_verified_at timestamptz,
  phone         text UNIQUE,
  password_hash text NOT NULL,                    -- argon2id encoded
  tier          text NOT NULL DEFAULT 'standard' CHECK (tier IN ('standard','verified','merchant')),
  locale        text NOT NULL DEFAULT 'en',
  status        text NOT NULL DEFAULT 'active' CHECK (status IN ('active','locked','closed')),
  created_at    timestamptz NOT NULL DEFAULT now(),
  updated_at    timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE auth.passkeys (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id     uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  credential_id bytea NOT NULL UNIQUE,
  public_key  bytea NOT NULL,
  sign_count  bigint NOT NULL DEFAULT 0,
  transports  text[],
  created_at  timestamptz NOT NULL DEFAULT now(),
  last_used_at timestamptz
);

CREATE TABLE auth.totp_secrets (
  user_id       uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  secret_b32    text NOT NULL,          -- encrypted at rest via vault envelope
  confirmed_at  timestamptz,
  recovery_codes_hmac bytea[] NOT NULL DEFAULT '{}',
  consumed_pbk  bytea[] NOT NULL DEFAULT '{}'
);

CREATE TABLE auth.devices (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id     uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  fingerprint text NOT NULL,
  label       text NOT NULL,
  trusted     boolean NOT NULL DEFAULT false,
  last_ip     inet,
  last_seen_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_id, fingerprint)
);

CREATE TABLE auth.sessions (
  id         uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id    uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  scope      text NOT NULL DEFAULT 'storefront' CHECK (scope IN ('storefront','admin')), -- admin uses separate cookie space
  token_hash bytea NOT NULL UNIQUE,           -- blind HMAC of session token
  ip         inet,
  ua         text,
  expires_at timestamptz NOT NULL,
  revoked_at timestamptz
);

-- ── catalog ──────────────────────────────────────────────────────────────────
CREATE TABLE catalog.categories (
  id   smallint PRIMARY KEY,
  slug text NOT NULL UNIQUE,
  label text NOT NULL
);

CREATE TABLE catalog.products (
  id           uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug         text NOT NULL UNIQUE,
  kind         text NOT NULL CHECK (kind IN ('game','gift_card','streaming_app')),
  name         text NOT NULL,
  publisher    text NOT NULL,
  category_id  smallint NOT NULL REFERENCES catalog.categories(id),
  currency     text NOT NULL,                  -- display currency (UC, Diamonds…)
  id_pattern   text,                           -- player-id hint shown in studios
  delivery_target_s int NOT NULL DEFAULT 60,
  featured     boolean NOT NULL DEFAULT false,
  rating       numeric(3,2) CHECK (rating BETWEEN 0 AND 5),
  is_active    boolean NOT NULL DEFAULT true,
  created_at   timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE catalog.denominations (
  id             uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id     uuid NOT NULL REFERENCES catalog.products(id) ON DELETE CASCADE,
  supplier_sku   text NOT NULL,                -- _UC120 triple
  label          text NOT NULL,
  amount         numeric NOT NULL,
  unit           text NOT NULL,
  price_cents    bigint NOT NULL CHECK (price_cents >= 0),
  compare_at_cents bigint,
  bonus_label    text,
  sort_tag       text CHECK (sort_tag IN ('hot','best value','new')),
  stock_state    text NOT NULL DEFAULT 'in-stock' CHECK (stock_state IN ('in-stock','low','restocking')),
  is_active      boolean NOT NULL DEFAULT true,
  UNIQUE (product_id, supplier_sku)
);

CREATE TABLE catalog.supplier_routes (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id  uuid NOT NULL REFERENCES catalog.products(id),
  priority    smallint NOT NULL DEFAULT 10,    -- lower wins
  gateway     text NOT NULL CHECK (gateway IN ('smile_one','unipin','codashop','razergold','vault_direct')),
  region      text NOT NULL DEFAULT 'GLOBAL',
  status      text NOT NULL DEFAULT 'active' CHECK (status IN ('active','degraded','disabled')),
  circuit_state text NOT NULL DEFAULT 'closed' CHECK (circuit_state IN ('closed','open','half-open')),
  last_failure_at timestamptz
);

CREATE TABLE catalog.price_rules (            -- flash deals / regional pricing
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  denomination_id uuid NOT NULL REFERENCES catalog.denominations(id) ON DELETE CASCADE,
  region      text NOT NULL DEFAULT 'GLOBAL',
  price_cents bigint NOT NULL,
  starts_at   timestamptz NOT NULL DEFAULT now(),
  ends_at     timestamptz,
  CHECK (ends_at IS NULL OR ends_at > starts_at)
);

-- ── orders (partitioned by month) ─────────────────────────────────────────────
CREATE TABLE orders.orders (
  id            uuid NOT NULL DEFAULT gen_random_uuid(),
  order_number  text NOT NULL,               -- SLX-YYYY-NNNNNN
  user_id       uuid REFERENCES auth.users(id),
  guest_email   citext,
  status        text NOT NULL DEFAULT 'pending'
      CHECK (status IN ('pending','awaiting_payment','paid','processing','delivering','delivered','failed','cancelled','refunded','under_review')),
  subtotal_cents bigint NOT NULL,
  fee_cents     bigint NOT NULL DEFAULT 0,
  tax_cents     bigint NOT NULL DEFAULT 0,
  total_cents   bigint NOT NULL,
  currency      char(3) NOT NULL DEFAULT 'USD',
  region        text NOT NULL DEFAULT 'GLOBAL',
  idempotency_key text,
  created_at    timestamptz NOT NULL DEFAULT now(),
  month_id      smallint NOT NULL,          -- date-partition key 2600+mm (2026-01 → 2601)
  CONSTRAINT orders_pk PRIMARY KEY (id, month_id),
  CONSTRAINT orders_number_uq UNIQUE (order_number, month_id),
  CONSTRAINT orders_guest_required CHECK (user_id IS NOT NULL OR guest_email IS NOT NULL)
) PARTITION BY RANGE (month_id);

CREATE TABLE IF NOT EXISTS orders.orders_default PARTITION OF orders.orders DEFAULT;
CREATE TABLE IF NOT EXISTS orders.orders_2601 PARTITION OF orders.orders FOR VALUES FROM (2601) TO (2602);
CREATE TABLE IF NOT EXISTS orders.orders_2610 PARTITION OF orders.orders FOR VALUES FROM (2610) TO (2611);
CREATE INDEX orders_orders_user_ctime_idx ON orders.orders (user_id, created_at DESC);
CREATE INDEX orders_orders_status_idx     ON orders.orders (status, created_at DESC);

CREATE TABLE orders.order_items (
  id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id        uuid NOT NULL,
  month_id        smallint NOT NULL,
  item_number     text NOT NULL UNIQUE,      -- SLX-…-0n per unit
  denomination_id uuid NOT NULL REFERENCES catalog.denominations(id),
  qty             int NOT NULL DEFAULT 1 CHECK (qty BETWEEN 1 AND 20),
  unit_price_cents bigint NOT NULL,
  delivery_kind   text NOT NULL CHECK (delivery_kind IN ('direct_topup','code_voucher','link_claim')),
  player_ref      jsonb,                     -- { playerId, zoneId, serverRegion }
  gift_token_hash bytea,                     -- set when gifted
  receipt_at      timestamptz,
  FOREIGN KEY (order_id, month_id) REFERENCES orders.orders (id, month_id)
);

-- ── fulfillment (voucher vault + engine) ──────────────────────────────────────
CREATE TABLE fulfillment.vouchers (
  id             uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  supplier_sku   text NOT NULL,
  region         text NOT NULL DEFAULT 'GLOBAL',
  supplier       text NOT NULL CHECK (supplier IN ('vault_direct','smile_one','unipin','codashop','razergold')),
  -- Encrypted payload: AES-256-GCM envelope; HMAC code provides O(1) blind lookup
  payload_enc    bytea NOT NULL,             -- secrets: never in plaintext
  code_hmac      bytea NOT NULL UNIQUE,      -- blind index for dedup/consume
  expires_at     timestamptz,
  state          text NOT NULL DEFAULT 'available'
      CHECK (state IN ('available','reserved','delivered','quarantined','expired','burned')),
  reserved_by_order uuid,
  reserved_at    timestamptz,
  delivered_at   timestamptz,
  imported_batch text,
  created_at     timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX vouchers_lookup_idx ON fulfillment.vouchers (supplier_sku, region, state, expires_at NULLS LAST);

CREATE TABLE fulfillment.fulfillment_jobs (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  item_number text NOT NULL UNIQUE REFERENCES orders.order_items(item_number),
  attempt     smallint NOT NULL DEFAULT 0 CHECK (attempt < 5),
  state       text NOT NULL DEFAULT 'queued' CHECK (state IN ('queued','running','succeeded','retrying','needs_manual','dead')),
  route_id    uuid REFERENCES catalog.supplier_routes(id),
  error_class text,
  detail      jsonb,
  lease_until timestamptz,                   -- SKIP-LOCKED worker leasing
  updated_at  timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE fulfillment.audit_log (
  id          bigserial PRIMARY KEY,
  item_number text NOT NULL,
  event       text NOT NULL,
  actor       text NOT NULL DEFAULT 'system',  -- system | admin:<id> | supplier:<name>
  detail      jsonb NOT NULL DEFAULT '{}',
  at          timestamptz NOT NULL DEFAULT now()
);

-- ── finance: immutable double-entry ledger ────────────────────────────────────
CREATE TABLE finance.accounts (
  id     text PRIMARY KEY,                    -- e.g. 'revenue:gaming', 'liability:wallet', 'asset:smileone'
  kind   text NOT NULL CHECK (kind IN ('asset','liability','revenue','expense','equity')),
  name   text NOT NULL,
  currency char(3) NOT NULL DEFAULT 'USD'
);

CREATE TABLE finance.journals (
  id           uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  entry_type   text NOT NULL CHECK (entry_type IN ('normal','adjustment','claim','void')),
  related_kind text,                          -- order | payout | deposit | refund | …
  related_id   text,
  memo         text NOT NULL,
  posted_at    timestamptz NOT NULL DEFAULT now(),
  -- posting is append-only: no UPDATE privilege granted on journals in prod role
  posted_by    text NOT NULL DEFAULT 'system',
  locked       boolean NOT NULL DEFAULT false
);

CREATE TABLE finance.ledger_lines (
  id          bigserial PRIMARY KEY,
  journal_id  uuid NOT NULL REFERENCES finance.journals(id) ON DELETE CASCADE,
  account_id  text NOT NULL REFERENCES finance.accounts(id),
  direction   char NOT NULL CHECK (direction IN ('D','C')),   -- debit/credit
  amount_cents bigint NOT NULL CHECK (amount_cents > 0),
  currency    char(3) NOT NULL DEFAULT 'USD',
  fx_rate     numeric(18,8) NOT NULL DEFAULT 1
);
CREATE INDEX ledger_lines_account_idx ON finance.ledger_lines (account_id, id);
-- Invariant enforced at write time in src/lib/ledger.ts: Σdebit = Σcredit per journal.

CREATE TABLE finance.gateway_transactions (
  id           text PRIMARY KEY,              -- provider txn ref
  gateway      text NOT NULL,
  order_id     uuid,
  status       text NOT NULL CHECK (status IN ('authorized','captured','failed','refunded','disputed')),
  amount_cents bigint NOT NULL,
  captured_at  timestamptz,
  failure_code text,
  webhook_verified boolean NOT NULL DEFAULT false
);

-- ── fraud & compliance ────────────────────────────────────────────────────────
CREATE TABLE fraud.velocity_counters (
  user_id   uuid,
  ip        inet,
  kind      text NOT NULL,                    -- V01 hourly order count, …
  window_id smallint NOT NULL,                -- e.g. hour bucket
  count     int NOT NULL DEFAULT 0,
  PRIMARY KEY (user_id, ip, kind, window_id)
);

CREATE TABLE fraud.events (
  id        bigserial PRIMARY KEY,
  user_id   uuid,
  order_id  uuid,
  rule      text NOT NULL,                    -- V-01…V-04
  severity  text NOT NULL CHECK (severity IN ('low','medium','high','block')),
  detail    jsonb NOT NULL DEFAULT '{}',
  at        timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE fraud.blocklist (
  kind text NOT NULL CHECK (kind IN ('email','email_domain','ip','player_id','fingerprint','card')),
  value bytea NOT NULL,                       -- HMAC blind index (PII never stored)
  reason text,
  until  timestamptz,
  UNIQUE (kind, value)
);

CREATE TABLE auth.kyc_cases (                  -- lives in auth schema by domain
  id        uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id   uuid NOT NULL REFERENCES auth.users(id),
  tier      smallint NOT NULL CHECK (tier IN (1,2)),
  state     text NOT NULL DEFAULT 'pending' CHECK (state IN ('pending','in_review','approved','rejected','more_info')),
  docs      jsonb NOT NULL DEFAULT '[]',      -- [{kind, storage_key, checked}]
  decided_at timestamptz,
  notes     text
);

-- ── support ───────────────────────────────────────────────────────────────────
CREATE TABLE support.tickets (
  id          text PRIMARY KEY,               -- SP-XXXXXX
  user_id     uuid REFERENCES auth.users(id),
  topic       text NOT NULL,
  priority    text NOT NULL DEFAULT 'p3' CHECK (priority IN ('p1','p2','p3','p4')),
  status      text NOT NULL DEFAULT 'open' CHECK (status IN ('open','pending_customer','agent_reply','solved','closed')),
  order_number text,
  created_at  timestamptz NOT NULL DEFAULT now(),
  updated_at  timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE support.messages (
  id         bigserial PRIMARY KEY,
  ticket_id  text NOT NULL REFERENCES support.tickets(id) ON DELETE CASCADE,
  author     text NOT NULL CHECK (author IN ('customer','agent','system')),
  body       text NOT NULL,
  at         timestamptz NOT NULL DEFAULT now()
);

-- ── cms & audit ───────────────────────────────────────────────────────────────
CREATE TABLE cms.banners (
  id        uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slot      text NOT NULL,
  title     text NOT NULL,
  subtitle  text,
  href      text NOT NULL,
  tint      text CHECK (tint IN ('sand','sage','sky','blush','butter')),
  starts_at timestamptz,
  ends_at   timestamptz,
  is_active boolean NOT NULL DEFAULT true
);

CREATE TABLE cms.coupons (
  code        text PRIMARY KEY,
  kind        text NOT NULL CHECK (kind IN ('pct','fixed','bonus_units')),
  value       int NOT NULL,
  min_total_cents bigint NOT NULL DEFAULT 0,
  max_redemptions int,
  redeemed    int NOT NULL DEFAULT 0,
  starts_at   timestamptz NOT NULL DEFAULT now(),
  ends_at     timestamptz,
  is_active   boolean NOT NULL DEFAULT true
);

CREATE TABLE audit.log (
  id      bigserial PRIMARY KEY,
  actor   text NOT NULL,
  action  text NOT NULL,
  subject text,
  detail  jsonb NOT NULL DEFAULT '{}',
  at      timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE audit.idempotency (
  key        text PRIMARY KEY,
  scope      text NOT NULL DEFAULT 'order_create',
  request_hash bytea NOT NULL,
  response   jsonb NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  expires_at timestamptz NOT NULL
);

-- Post-create: grant no UPDATE/DELETE on finance.journals / ledger_lines to app role
-- (enforced in deployment, see /Slix/deploy/roles.sql when Phase 1 completes).
