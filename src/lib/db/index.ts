import { drizzle, type NodePgDatabase } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import * as schema from "./schema";

/**
 * One code path for every environment: node-postgres.
 * - Production: DATABASE_URL points at managed PostgreSQL (Supabase / Neon / RDS).
 * - Local development: `npm run db:local` starts an embedded PostgreSQL (PGlite)
 *   that speaks the Postgres wire protocol, so the same driver works.
 */
type DB = NodePgDatabase<typeof schema>;

const globalForDb = globalThis as unknown as { __db?: DB; __pool?: Pool };

function create(): DB {
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error("DATABASE_URL is not set. See .env.example.");
  const isLocal = /127\.0\.0\.1|localhost/.test(url);
  const pool = new Pool({
    connectionString: url,
    max: isLocal ? 4 : Number(process.env.DATABASE_POOL_MAX ?? 5),
    ssl: isLocal || process.env.DATABASE_SSL === "false" ? undefined : { rejectUnauthorized: false },
    idleTimeoutMillis: 10_000,
  });
  globalForDb.__pool = pool;
  return drizzle(pool, { schema });
}

export const db: DB = globalForDb.__db ?? (globalForDb.__db = create());
export { schema };
