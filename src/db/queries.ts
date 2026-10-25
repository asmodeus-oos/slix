/**
 * Slix Database Query Layer
 * Direct PostgreSQL queries for catalog, orders, double-entry ledger, and profiles.
 */

import { query, withTransaction } from "./index";

export interface DbProduct {
  id: string;
  slug: string;
  kind: "game" | "gift_card" | "streaming_app";
  name: string;
  publisher: string;
  category_id: number;
  category_slug?: string;
  category_label?: string;
  currency: string;
  id_pattern: string | null;
  delivery_target_s: number;
  featured: boolean;
  rating: number;
  is_active: boolean;
  denominations?: DbDenomination[];
}

export interface DbDenomination {
  id: string;
  product_id: string;
  supplier_sku: string;
  label: string;
  amount: number;
  unit: string;
  price_cents: number;
  compare_at_cents: number | null;
  bonus_label: string | null;
  sort_tag: string | null;
  stock_state: string;
  is_active: boolean;
}

/**
 * Fetch all active products from Supabase with their denominations and category labels
 */
export async function getCatalogProductsFromDb(): Promise<DbProduct[]> {
  const productsRes = await query<DbProduct>(`
    SELECT 
      p.id,
      p.slug,
      p.kind,
      p.name,
      p.publisher,
      p.category_id,
      c.slug AS category_slug,
      c.label AS category_label,
      p.currency,
      p.id_pattern,
      p.delivery_target_s,
      p.featured,
      p.rating,
      p.is_active
    FROM catalog.products p
    JOIN catalog.categories c ON c.id = p.category_id
    WHERE p.is_active = true
    ORDER BY p.featured DESC, p.rating DESC, p.name ASC;
  `);

  if (productsRes.rows.length === 0) {
    return [];
  }

  const denomsRes = await query<DbDenomination>(`
    SELECT 
      id,
      product_id,
      supplier_sku,
      label,
      amount,
      unit,
      price_cents,
      compare_at_cents,
      bonus_label,
      sort_tag,
      stock_state,
      is_active
    FROM catalog.denominations
    WHERE is_active = true
    ORDER BY price_cents ASC;
  `);

  const denomsByProduct = new Map<string, DbDenomination[]>();
  for (const d of denomsRes.rows) {
    const list = denomsByProduct.get(d.product_id) || [];
    list.push(d);
    denomsByProduct.set(d.product_id, list);
  }

  return productsRes.rows.map((p) => ({
    ...p,
    denominations: denomsByProduct.get(p.id) || [],
  }));
}

/**
 * Fetch a single product by slug from Supabase
 */
export async function getProductBySlugFromDb(slug: string): Promise<DbProduct | null> {
  const res = await query<DbProduct>(
    `
    SELECT 
      p.id,
      p.slug,
      p.kind,
      p.name,
      p.publisher,
      p.category_id,
      c.slug AS category_slug,
      c.label AS category_label,
      p.currency,
      p.id_pattern,
      p.delivery_target_s,
      p.featured,
      p.rating,
      p.is_active
    FROM catalog.products p
    JOIN catalog.categories c ON c.id = p.category_id
    WHERE p.slug = $1 AND p.is_active = true
    LIMIT 1;
  `,
    [slug]
  );

  if (res.rows.length === 0) return null;

  const product = res.rows[0];
  const denoms = await query<DbDenomination>(
    `
    SELECT 
      id,
      product_id,
      supplier_sku,
      label,
      amount,
      unit,
      price_cents,
      compare_at_cents,
      bonus_label,
      sort_tag,
      stock_state,
      is_active
    FROM catalog.denominations
    WHERE product_id = $1 AND is_active = true
    ORDER BY price_cents ASC;
  `,
    [product.id]
  );

  return {
    ...product,
    denominations: denoms.rows,
  };
}

/**
 * Create an order in Supabase with partitioned month_id
 */
export async function createOrderInDb(params: {
  orderNumber: string;
  userId?: string | null;
  guestEmail?: string | null;
  subtotalCents: number;
  feeCents?: number;
  taxCents?: number;
  totalCents: number;
  currency?: string;
  region?: string;
  idempotencyKey?: string;
  items: Array<{
    itemNumber: string;
    denominationId: string;
    qty: number;
    unitPriceCents: number;
    deliveryKind: "direct_topup" | "code_voucher" | "link_claim";
    playerRef?: Record<string, unknown>;
  }>;
}) {
  const now = new Date();
  const yearShort = (now.getUTCFullYear() % 100) * 100;
  const monthNum = now.getUTCMonth() + 1;
  const monthId = yearShort + monthNum; // e.g. 2610 for Oct 2026

  return withTransaction(async (client) => {
    const orderRes = await client.query(
      `
      INSERT INTO orders.orders (
        order_number,
        user_id,
        guest_email,
        subtotal_cents,
        fee_cents,
        tax_cents,
        total_cents,
        currency,
        region,
        idempotency_key,
        month_id
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
      RETURNING id, order_number, status, total_cents, created_at;
    `,
      [
        params.orderNumber,
        params.userId || null,
        params.guestEmail || null,
        params.subtotalCents,
        params.feeCents || 0,
        params.taxCents || 0,
        params.totalCents,
        params.currency || "USD",
        params.region || "GLOBAL",
        params.idempotencyKey || null,
        monthId,
      ]
    );

    const order = orderRes.rows[0];

    for (const item of params.items) {
      await client.query(
        `
        INSERT INTO orders.order_items (
          order_id,
          month_id,
          item_number,
          denomination_id,
          qty,
          unit_price_cents,
          delivery_kind,
          player_ref
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8);
      `,
        [
          order.id,
          monthId,
          item.itemNumber,
          item.denominationId,
          item.qty,
          item.unitPriceCents,
          item.deliveryKind,
          item.playerRef ? JSON.stringify(item.playerRef) : null,
        ]
      );
    }

    return order;
  });
}

/**
 * Get profile for authenticated user
 */
export async function getUserProfileFromDb(userId: string) {
  const res = await query(
    `SELECT * FROM public.profiles WHERE id = $1 LIMIT 1;`,
    [userId]
  );
  return res.rows[0] || null;
}
