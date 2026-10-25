import { Pool, type QueryResult, type QueryResultRow, type PoolClient } from "pg";

let pool: Pool | null = null;

function sanitizeConnectionString(uri: string): string {
  // Strip strict sslmode query parameter so pg-connection-string does not override rejectUnauthorized: false
  return uri.replace(/([?&])sslmode=[^&]+(&|$)/, (_, prefix, suffix) => {
    return suffix === "&" ? prefix : "";
  }).replace(/\?$/, "");
}

export function getPool(): Pool {
  if (!pool) {
    const rawConnectionString =
      process.env.POSTGRES_URL ||
      process.env.POSTGRES_PRISMA_URL ||
      process.env.POSTGRES_URL_NON_POOLING;

    if (!rawConnectionString) {
      throw new Error(
        "Missing database connection string. Please set POSTGRES_URL or POSTGRES_PRISMA_URL in environment variables."
      );
    }

    const connectionString = sanitizeConnectionString(rawConnectionString);

    pool = new Pool({
      connectionString,
      ssl: {
        rejectUnauthorized: false,
      },
      max: process.env.NODE_ENV === "production" ? 5 : 10,
      idleTimeoutMillis: 30000,
      connectionTimeoutMillis: 8000,
    });

    pool.on("error", (err) => {
      console.error("Unexpected error on idle PostgreSQL client:", err);
    });
  }

  return pool;
}

export async function query<T extends QueryResultRow = QueryResultRow>(
  text: string,
  params?: unknown[]
): Promise<QueryResult<T>> {
  const p = getPool();
  return p.query<T>(text, params);
}

export async function withTransaction<T>(
  callback: (client: PoolClient) => Promise<T>
): Promise<T> {
  const p = getPool();
  const client = await p.connect();
  try {
    await client.query("BEGIN;");
    const result = await callback(client);
    await client.query("COMMIT;");
    return result;
  } catch (err) {
    await client.query("ROLLBACK;");
    throw err;
  } finally {
    client.release();
  }
}
