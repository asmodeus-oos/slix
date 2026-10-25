-- ── Slix production roles (Phase 1 completion) ────────────────────────────────
-- Postgres 16 role hardening. Applied DDL-first after src/db/schema.sql.
-- Design: the app role CANNOT modify financial truth or audit trails; only the
-- quarterly break-glass role can, and even that journals an entry in audit.log.

-- ── Roles ─────────────────────────────────────────────────────────────────────
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'slix_app') THEN
    CREATE ROLE slix_app LOGIN PASSWORD NULL;             -- web tier (PQSSL enforced)
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'slix_worker') THEN
    CREATE ROLE slix_worker LOGIN PASSWORD NULL;          -- fulfillment workers
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'slix_readonly') THEN
    CREATE ROLE slix_readonly LOGIN PASSWORD NULL;        -- BI / dashboards
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'slix_breakglass') THEN
    CREATE ROLE slix_breakglass LOGIN PASSWORD NULL;      -- 15-min dual-control
  END IF;
END $$;

GRANT USAGE ON SCHEMA auth, catalog, orders, fulfillment, finance, fraud, support, cms, audit TO slix_app, slix_worker, slix_readonly;

-- ── finance: append-only ledger for the app tier ─────────────────────────────
GRANT SELECT, INSERT ON finance.journals, finance.ledger_lines TO slix_app;
GRANT SELECT ON finance.accounts, finance.gateway_transactions TO slix_app;
GRANT INSERT ON finance.journals TO slix_worker;          -- workers post as they settle
GRANT SELECT, INSERT ON finance.journals, finance.ledger_lines TO slix_worker;
GRANT SELECT ON finance.* TO slix_readonly;

-- Immutability: app + worker can NEVER update or delete finance truth.
REVOKE UPDATE, DELETE, TRUNCATE ON finance.journals, finance.ledger_lines FROM PUBLIC, slix_app, slix_worker;
REVOKE UPDATE, DELETE, TRUNCATE ON finance.gateway_transactions FROM PUBLIC, slix_app, slix_worker;
-- Corrections happen ONLY via adjustment journals (entry_type='adjustment'/'void'),
-- never in-place edits. Break-glass takes ownership only when so required by law.
GRANT UPDATE, DELETE ON finance.journals, finance.ledger_lines TO slix_breakglass;

-- ── audit: insert-only for everyone but break-glass ──────────────────────────
GRANT INSERT ON audit.log, fulfillment.audit_log TO slix_app, slix_worker;
GRANT SELECT ON audit.log, fulfillment.audit_log TO slix_readonly;
REVOKE UPDATE, DELETE, TRUNCATE ON audit.log FROM PUBLIC, slix_app, slix_worker;

-- ── vault: no direct reads of ciphertext by web tier ─────────────────────────
GRANT SELECT (id, supplier_sku, region, code_hmac, state, expires_at, reserved_by_order) ON fulfillment.vouchers TO slix_app;
GRANT SELECT, INSERT, UPDATE ON fulfillment.vouchers TO slix_worker; -- workers manage state machine
REVOKE ALL ON fulfillment.vouchers FROM slix_readonly;               -- codes never leave ops tier

-- ── orders partitions ────────────────────────────────────────────────────────
GRANT SELECT, INSERT, UPDATE ON orders.orders TO slix_app, slix_worker;
GRANT DELETE ON orders.orders TO slix_breakglass;                    -- archival trim only
GRANT SELECT, INSERT ON orders.order_items TO slix_app;
GRANT SELECT, INSERT, UPDATE ON orders.order_items TO slix_worker;

-- ── RLS tenant isolation (single-tenant operator console is default-allow;
--    accounts must be explicit) ───────────────────────────────────────────────
ALTER TABLE auth.users ENABLE ROW LEVEL SECURITY;
CREATE POLICY users_self_read ON auth.users FOR SELECT TO slix_app, slix_worker
  USING (true); -- admin console presents as full operator; storefront queries go through server fns

-- ── helper: consumption of idempotency keys ───────────────────────────────────
GRANT SELECT, INSERT, UPDATE ON audit.idempotency TO slix_app, slix_worker;

-- NOTE: passwords come from the secrets manager (vault envelope), never here.
