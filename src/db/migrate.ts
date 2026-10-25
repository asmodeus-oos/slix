/**
 * Slix Database Migration & Seed Script for Supabase PostgreSQL
 * Runs DDL to set up schemas, tables, partitions, indexes, and initial seed data.
 */

import { Client } from "pg";
import { GAMES, GIFT_CARDS, STREAMING_APPS } from "../lib/catalog";

const connectionString =
  process.env.POSTGRES_URL_NON_POOLING ||
  process.env.POSTGRES_URL ||
  "postgres://postgres.juxanxtarueelnrrfowq:zHd14HgaF2kTheUX@aws-0-us-east-1.pooler.supabase.com:5432/postgres";

async function runMigration() {
  console.log("Connecting to Supabase PostgreSQL...");
  const client = new Client({
    connectionString,
    ssl: { rejectUnauthorized: false },
  });

  await client.connect();
  console.log("Connected successfully!");

  try {
    await client.query("BEGIN;");

    console.log("1. Enabling extensions...");
    await client.query("CREATE EXTENSION IF NOT EXISTS citext;");
    await client.query("CREATE EXTENSION IF NOT EXISTS pgcrypto;");

    console.log("2. Creating schemas...");
    const schemas = [
      "catalog",
      "orders",
      "fulfillment",
      "finance",
      "fraud",
      "support",
      "cms",
      "audit",
    ];
    for (const schema of schemas) {
      await client.query(`CREATE SCHEMA IF NOT EXISTS ${schema};`);
    }

    console.log("3. Creating tables...");

    // Profiles table in public schema linked to Supabase auth.users
    await client.query(`
      CREATE TABLE IF NOT EXISTS public.profiles (
        id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
        email citext,
        phone text,
        tier text NOT NULL DEFAULT 'standard' CHECK (tier IN ('standard','verified','merchant')),
        locale text NOT NULL DEFAULT 'en',
        status text NOT NULL DEFAULT 'active' CHECK (status IN ('active','locked','closed')),
        created_at timestamptz NOT NULL DEFAULT now(),
        updated_at timestamptz NOT NULL DEFAULT now()
      );

      CREATE TABLE IF NOT EXISTS public.kyc_cases (
        id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
        user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
        tier smallint NOT NULL CHECK (tier IN (1,2)),
        state text NOT NULL DEFAULT 'pending' CHECK (state IN ('pending','in_review','approved','rejected','more_info')),
        docs jsonb NOT NULL DEFAULT '[]',
        decided_at timestamptz,
        notes text
      );
    `);

    // Catalog tables
    await client.query(`
      CREATE TABLE IF NOT EXISTS catalog.categories (
        id smallint PRIMARY KEY,
        slug text NOT NULL UNIQUE,
        label text NOT NULL
      );

      CREATE TABLE IF NOT EXISTS catalog.products (
        id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
        slug text NOT NULL UNIQUE,
        kind text NOT NULL CHECK (kind IN ('game','gift_card','streaming_app')),
        name text NOT NULL,
        publisher text NOT NULL,
        category_id smallint NOT NULL REFERENCES catalog.categories(id),
        currency text NOT NULL,
        id_pattern text,
        delivery_target_s int NOT NULL DEFAULT 60,
        featured boolean NOT NULL DEFAULT false,
        rating numeric(3,2) CHECK (rating BETWEEN 0 AND 5),
        is_active boolean NOT NULL DEFAULT true,
        created_at timestamptz NOT NULL DEFAULT now()
      );

      CREATE TABLE IF NOT EXISTS catalog.denominations (
        id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
        product_id uuid NOT NULL REFERENCES catalog.products(id) ON DELETE CASCADE,
        supplier_sku text NOT NULL,
        label text NOT NULL,
        amount numeric NOT NULL,
        unit text NOT NULL,
        price_cents bigint NOT NULL CHECK (price_cents >= 0),
        compare_at_cents bigint,
        bonus_label text,
        sort_tag text CHECK (sort_tag IN ('hot','best value','new')),
        stock_state text NOT NULL DEFAULT 'in-stock' CHECK (stock_state IN ('in-stock','low','restocking')),
        is_active boolean NOT NULL DEFAULT true,
        UNIQUE (product_id, supplier_sku)
      );

      CREATE TABLE IF NOT EXISTS catalog.supplier_routes (
        id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
        product_id uuid NOT NULL REFERENCES catalog.products(id) ON DELETE CASCADE,
        priority smallint NOT NULL DEFAULT 10,
        gateway text NOT NULL CHECK (gateway IN ('smile_one','unipin','codashop','razergold','vault_direct')),
        region text NOT NULL DEFAULT 'GLOBAL',
        status text NOT NULL DEFAULT 'active' CHECK (status IN ('active','degraded','disabled')),
        circuit_state text NOT NULL DEFAULT 'closed' CHECK (circuit_state IN ('closed','open','half-open')),
        last_failure_at timestamptz
      );

      CREATE TABLE IF NOT EXISTS catalog.price_rules (
        id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
        denomination_id uuid NOT NULL REFERENCES catalog.denominations(id) ON DELETE CASCADE,
        region text NOT NULL DEFAULT 'GLOBAL',
        price_cents bigint NOT NULL,
        starts_at timestamptz NOT NULL,
        ends_at timestamptz,
        CHECK (ends_at IS NULL OR ends_at > starts_at)
      );
    `);

    // Orders partitioned table
    await client.query(`
      CREATE TABLE IF NOT EXISTS orders.orders (
        id uuid NOT NULL DEFAULT gen_random_uuid(),
        order_number text NOT NULL,
        user_id uuid REFERENCES auth.users(id),
        guest_email citext,
        status text NOT NULL DEFAULT 'pending'
            CHECK (status IN ('pending','awaiting_payment','paid','processing','delivering','delivered','failed','cancelled','refunded','under_review')),
        subtotal_cents bigint NOT NULL,
        fee_cents bigint NOT NULL DEFAULT 0,
        tax_cents bigint NOT NULL DEFAULT 0,
        total_cents bigint NOT NULL,
        currency char(3) NOT NULL DEFAULT 'USD',
        region text NOT NULL DEFAULT 'GLOBAL',
        idempotency_key text,
        created_at timestamptz NOT NULL DEFAULT now(),
        month_id smallint NOT NULL,
        CONSTRAINT orders_pk PRIMARY KEY (id, month_id),
        CONSTRAINT orders_number_uq UNIQUE (order_number, month_id),
        CONSTRAINT orders_guest_required CHECK (user_id IS NOT NULL OR guest_email IS NOT NULL)
      ) PARTITION BY RANGE (month_id);

      CREATE TABLE IF NOT EXISTS orders.orders_default PARTITION OF orders.orders DEFAULT;
      CREATE TABLE IF NOT EXISTS orders.orders_2601 PARTITION OF orders.orders FOR VALUES FROM (2601) TO (2602);
      CREATE TABLE IF NOT EXISTS orders.orders_2610 PARTITION OF orders.orders FOR VALUES FROM (2610) TO (2611);

      CREATE INDEX IF NOT EXISTS orders_orders_user_ctime_idx ON orders.orders (user_id, created_at DESC);
      CREATE INDEX IF NOT EXISTS orders_orders_status_idx     ON orders.orders (status, created_at DESC);

      CREATE TABLE IF NOT EXISTS orders.order_items (
        id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
        order_id uuid NOT NULL,
        month_id smallint NOT NULL,
        item_number text NOT NULL UNIQUE,
        denomination_id uuid NOT NULL REFERENCES catalog.denominations(id),
        qty int NOT NULL DEFAULT 1 CHECK (qty BETWEEN 1 AND 20),
        unit_price_cents bigint NOT NULL,
        delivery_kind text NOT NULL CHECK (delivery_kind IN ('direct_topup','code_voucher','link_claim')),
        player_ref jsonb,
        gift_token_hash bytea,
        receipt_at timestamptz,
        FOREIGN KEY (order_id, month_id) REFERENCES orders.orders (id, month_id) ON DELETE CASCADE
      );
    `);

    // Fulfillment tables
    await client.query(`
      CREATE TABLE IF NOT EXISTS fulfillment.vouchers (
        id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
        supplier_sku text NOT NULL,
        region text NOT NULL DEFAULT 'GLOBAL',
        supplier text NOT NULL CHECK (supplier IN ('vault_direct','smile_one','unipin','codashop','razergold')),
        payload_enc bytea NOT NULL,
        code_hmac bytea NOT NULL UNIQUE,
        expires_at timestamptz,
        state text NOT NULL DEFAULT 'available'
            CHECK (state IN ('available','reserved','delivered','quarantined','expired','burned')),
        reserved_by_order uuid,
        reserved_at timestamptz,
        delivered_at timestamptz,
        imported_batch text,
        created_at timestamptz NOT NULL DEFAULT now()
      );

      CREATE INDEX IF NOT EXISTS vouchers_lookup_idx ON fulfillment.vouchers (supplier_sku, region, state, expires_at NULLS LAST);

      CREATE TABLE IF NOT EXISTS fulfillment.fulfillment_jobs (
        id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
        item_number text NOT NULL UNIQUE REFERENCES orders.order_items(item_number) ON DELETE CASCADE,
        attempt smallint NOT NULL DEFAULT 0 CHECK (attempt < 5),
        state text NOT NULL DEFAULT 'queued' CHECK (state IN ('queued','running','succeeded','retrying','needs_manual','dead')),
        route_id uuid REFERENCES catalog.supplier_routes(id),
        error_class text,
        detail jsonb,
        lease_until timestamptz,
        updated_at timestamptz NOT NULL DEFAULT now()
      );

      CREATE TABLE IF NOT EXISTS fulfillment.audit_log (
        id bigserial PRIMARY KEY,
        item_number text NOT NULL,
        event text NOT NULL,
        actor text NOT NULL DEFAULT 'system',
        detail jsonb NOT NULL DEFAULT '{}',
        at timestamptz NOT NULL DEFAULT now()
      );
    `);

    // Finance tables
    await client.query(`
      CREATE TABLE IF NOT EXISTS finance.accounts (
        id text PRIMARY KEY,
        kind text NOT NULL CHECK (kind IN ('asset','liability','revenue','expense','equity')),
        name text NOT NULL,
        currency char(3) NOT NULL DEFAULT 'USD'
      );

      CREATE TABLE IF NOT EXISTS finance.journals (
        id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
        entry_type text NOT NULL CHECK (entry_type IN ('normal','adjustment','claim','void')),
        related_kind text,
        related_id text,
        memo text NOT NULL,
        posted_at timestamptz NOT NULL DEFAULT now(),
        posted_by text NOT NULL DEFAULT 'system',
        locked boolean NOT NULL DEFAULT false
      );

      CREATE TABLE IF NOT EXISTS finance.ledger_lines (
        id bigserial PRIMARY KEY,
        journal_id uuid NOT NULL REFERENCES finance.journals(id) ON DELETE CASCADE,
        account_id text NOT NULL REFERENCES finance.accounts(id),
        direction char NOT NULL CHECK (direction IN ('D','C')),
        amount_cents bigint NOT NULL CHECK (amount_cents > 0),
        currency char(3) NOT NULL DEFAULT 'USD',
        fx_rate numeric(18,8) NOT NULL DEFAULT 1
      );

      CREATE INDEX IF NOT EXISTS ledger_lines_account_idx ON finance.ledger_lines (account_id, id);

      CREATE TABLE IF NOT EXISTS finance.gateway_transactions (
        id text PRIMARY KEY,
        gateway text NOT NULL,
        order_id uuid,
        status text NOT NULL CHECK (status IN ('authorized','captured','failed','refunded','disputed')),
        amount_cents bigint NOT NULL,
        captured_at timestamptz,
        failure_code text,
        webhook_verified boolean NOT NULL DEFAULT false
      );
    `);

    // Fraud tables
    await client.query(`
      CREATE TABLE IF NOT EXISTS fraud.velocity_counters (
        user_id uuid,
        ip inet,
        kind text NOT NULL,
        window_id smallint NOT NULL,
        count int NOT NULL DEFAULT 0,
        PRIMARY KEY (user_id, ip, kind, window_id)
      );

      CREATE TABLE IF NOT EXISTS fraud.events (
        id bigserial PRIMARY KEY,
        user_id uuid REFERENCES auth.users(id),
        order_id uuid,
        rule text NOT NULL,
        severity text NOT NULL CHECK (severity IN ('low','medium','high','block')),
        detail jsonb NOT NULL DEFAULT '{}',
        at timestamptz NOT NULL DEFAULT now()
      );

      CREATE TABLE IF NOT EXISTS fraud.blocklist (
        kind text NOT NULL CHECK (kind IN ('email','email_domain','ip','player_id','fingerprint','card')),
        value bytea NOT NULL,
        reason text,
        until timestamptz,
        UNIQUE (kind, value)
      );
    `);

    // Support tables
    await client.query(`
      CREATE TABLE IF NOT EXISTS support.tickets (
        id text PRIMARY KEY,
        user_id uuid REFERENCES auth.users(id),
        topic text NOT NULL,
        priority text NOT NULL DEFAULT 'p3' CHECK (priority IN ('p1','p2','p3','p4')),
        status text NOT NULL DEFAULT 'open' CHECK (status IN ('open','pending_customer','agent_reply','solved','closed')),
        order_number text,
        created_at timestamptz NOT NULL DEFAULT now(),
        updated_at timestamptz NOT NULL DEFAULT now()
      );

      CREATE TABLE IF NOT EXISTS support.messages (
        id bigserial PRIMARY KEY,
        ticket_id text NOT NULL REFERENCES support.tickets(id) ON DELETE CASCADE,
        author text NOT NULL CHECK (author IN ('customer','agent','system')),
        body text NOT NULL,
        at timestamptz NOT NULL DEFAULT now()
      );
    `);

    // CMS & Audit tables
    await client.query(`
      CREATE TABLE IF NOT EXISTS cms.banners (
        id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
        slot text NOT NULL,
        title text NOT NULL,
        subtitle text,
        href text NOT NULL,
        tint text CHECK (tint IN ('sand','sage','sky','blush','butter')),
        starts_at timestamptz,
        ends_at timestamptz,
        is_active boolean NOT NULL DEFAULT true
      );

      CREATE TABLE IF NOT EXISTS cms.coupons (
        code text PRIMARY KEY,
        kind text NOT NULL CHECK (kind IN ('pct','fixed','bonus_units')),
        value int NOT NULL,
        min_total_cents bigint NOT NULL DEFAULT 0,
        max_redemptions int,
        redeemed int NOT NULL DEFAULT 0,
        starts_at timestamptz NOT NULL DEFAULT now(),
        ends_at timestamptz,
        is_active boolean NOT NULL DEFAULT true
      );

      CREATE TABLE IF NOT EXISTS audit.log (
        id bigserial PRIMARY KEY,
        actor text NOT NULL,
        action text NOT NULL,
        subject text,
        detail jsonb NOT NULL DEFAULT '{}',
        at timestamptz NOT NULL DEFAULT now()
      );

      CREATE TABLE IF NOT EXISTS audit.idempotency (
        key text PRIMARY KEY,
        scope text NOT NULL DEFAULT 'order_create',
        request_hash bytea NOT NULL,
        response jsonb NOT NULL,
        created_at timestamptz NOT NULL DEFAULT now(),
        expires_at timestamptz NOT NULL
      );
    `);

    console.log("4. Seeding initial data...");

    // Seed Categories
    const categories = [
      { id: 1, slug: "battle-royale", label: "Battle Royale" },
      { id: 2, slug: "moba", label: "MOBA" },
      { id: 3, slug: "rpg", label: "RPG & Adventure" },
      { id: 4, slug: "sandbox", label: "Sandbox & Open World" },
      { id: 5, slug: "social", label: "Social & Streaming" },
      { id: 6, slug: "gift-card", label: "Digital Gift Cards" },
    ];
    for (const c of categories) {
      await client.query(
        `INSERT INTO catalog.categories (id, slug, label)
         VALUES ($1, $2, $3)
         ON CONFLICT (id) DO UPDATE SET slug = EXCLUDED.slug, label = EXCLUDED.label;`,
        [c.id, c.slug, c.label]
      );
    }

    // Seed Finance Accounts
    const accounts = [
      { id: "revenue:gaming", kind: "revenue", name: "Gaming Top-up Revenue" },
      { id: "revenue:gift_cards", kind: "revenue", name: "Gift Card Revenue" },
      { id: "liability:unearned", kind: "liability", name: "Unearned Customer Receipts" },
      { id: "liability:wallet", kind: "liability", name: "Customer Wallet Balance" },
      { id: "asset:cash:stripe", kind: "asset", name: "Stripe Settlement" },
      { id: "asset:smileone", kind: "asset", name: "SmileOne Floating Float" },
      { id: "asset:unipin", kind: "asset", name: "UniPin Floating Float" },
      { id: "expense:cogs", kind: "expense", name: "Cost of Goods Sold" },
      { id: "expense:processing_fees", kind: "expense", name: "Payment Gateway Fees" },
      { id: "equity:retained", kind: "equity", name: "Retained Earnings" },
    ];
    for (const a of accounts) {
      await client.query(
        `INSERT INTO finance.accounts (id, kind, name)
         VALUES ($1, $2, $3)
         ON CONFLICT (id) DO UPDATE SET name = EXCLUDED.name, kind = EXCLUDED.kind;`,
        [a.id, a.kind, a.name]
      );
    }

    // Map category string to category ID
    const catMap: Record<string, number> = {
      "battle-royale": 1,
      moba: 2,
      rpg: 3,
      sandbox: 4,
      social: 5,
      "gift-card": 6,
    };

    // Seed Catalog Items and Denominations
    const allItems = [...GAMES, ...GIFT_CARDS, ...STREAMING_APPS];
    for (const item of allItems) {
      const kind =
        item.category === "gift-card"
          ? "gift_card"
          : item.category === "social"
          ? "streaming_app"
          : "game";
      const catId = catMap[item.category] || 1;

      const prodRes = await client.query(
        `INSERT INTO catalog.products (slug, kind, name, publisher, category_id, currency, id_pattern, delivery_target_s, featured, rating)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
         ON CONFLICT (slug) DO UPDATE SET
           name = EXCLUDED.name,
           publisher = EXCLUDED.publisher,
           category_id = EXCLUDED.category_id,
           currency = EXCLUDED.currency,
           id_pattern = EXCLUDED.id_pattern,
           delivery_target_s = EXCLUDED.delivery_target_s,
           featured = EXCLUDED.featured,
           rating = EXCLUDED.rating
         RETURNING id;`,
        [
          item.slug,
          kind,
          item.name,
          item.publisher,
          catId,
          item.currency,
          item.idPattern || null,
          item.deliverySeconds,
          item.featured || false,
          item.rating,
        ]
      );

      const productId = prodRes.rows[0].id;

      // Seed denominations
      for (const d of item.denominations) {
        await client.query(
          `INSERT INTO catalog.denominations (product_id, supplier_sku, label, amount, unit, price_cents, compare_at_cents, bonus_label, sort_tag, stock_state)
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
           ON CONFLICT (product_id, supplier_sku) DO UPDATE SET
             label = EXCLUDED.label,
             amount = EXCLUDED.amount,
             unit = EXCLUDED.unit,
             price_cents = EXCLUDED.price_cents,
             compare_at_cents = EXCLUDED.compare_at_cents,
             bonus_label = EXCLUDED.bonus_label,
             sort_tag = EXCLUDED.sort_tag,
             stock_state = EXCLUDED.stock_state;`,
          [
            productId,
            d.sku,
            d.label,
            d.amount,
            d.unit,
            d.priceCents,
            d.compareAtCents || null,
            d.bonus || null,
            d.tag || null,
            d.stock,
          ]
        );
      }
    }

    // Seed default coupons
    const coupons = [
      { code: "SLIX10", kind: "pct", value: 10, min: 1000 },
      { code: "WELCOME5", kind: "fixed", value: 500, min: 2000 },
      { code: "BONUS50", kind: "bonus_units", value: 50, min: 1500 },
    ];
    for (const c of coupons) {
      await client.query(
        `INSERT INTO cms.coupons (code, kind, value, min_total_cents, starts_at)
         VALUES ($1, $2, $3, $4, now())
         ON CONFLICT (code) DO NOTHING;`,
        [c.code, c.kind, c.value, c.min]
      );
    }

    // Seed hero banners
    const banners = [
      {
        slot: "home_hero",
        title: "PUBG Mobile Season 38: Royal Pass UC Fast Delivery",
        subtitle: "Instant credit via official player ID. Up to 15% bonus UC.",
        href: "/topup/pubg-mobile",
        tint: "sand",
      },
      {
        slot: "home_flash",
        title: "Steam Summer Deals: 10% Extra Balance",
        subtitle: "Digital code delivered straight to your email within 60s.",
        href: "/gift-cards/steam-wallet",
        tint: "sky",
      },
    ];
    for (const b of banners) {
      await client.query(
        `INSERT INTO cms.banners (slot, title, subtitle, href, tint)
         VALUES ($1, $2, $3, $4, $5);`,
        [b.slot, b.title, b.subtitle, b.href, b.tint]
      );
    }

    await client.query("COMMIT;");
    console.log("Migration and seeding committed successfully!");

    // Verification check
    const counts = await client.query(`
      SELECT 
        (SELECT count(*) FROM catalog.categories) AS categories,
        (SELECT count(*) FROM catalog.products) AS products,
        (SELECT count(*) FROM catalog.denominations) AS denominations,
        (SELECT count(*) FROM finance.accounts) AS accounts,
        (SELECT count(*) FROM cms.coupons) AS coupons,
        (SELECT count(*) FROM cms.banners) AS banners;
    `);
    console.log("Database verification counts:", counts.rows[0]);
  } catch (error) {
    await client.query("ROLLBACK;");
    console.error("Migration failed, transaction rolled back:", error);
    throw error;
  } finally {
    await client.end();
  }
}

runMigration().catch((err) => {
  console.error("Migration error:", err);
  process.exit(1);
});
