import "server-only";
import { eq, sql } from "drizzle-orm";
import { db, schema } from "./db";
import type { CouponRule } from "./pricing";

export async function findCoupon(code: string): Promise<CouponRule | undefined> {
  const [c] = await db.select().from(schema.coupons).where(eq(sql`upper(${schema.coupons.code})`, code.trim().toUpperCase()));
  if (!c) return undefined;
  return { code: c.code, kind: c.kind, value: c.value, minTotalUsd: c.minTotalUsd, validFrom: c.validFrom, validTo: c.validTo, maxUses: c.maxUses, uses: c.uses, active: c.active };
}
