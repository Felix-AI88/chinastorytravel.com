import "server-only";
import { timingSafeEqual } from "node:crypto";
import { eq } from "drizzle-orm";
import { db, schema } from "./db";
import { getTraveler } from "./auth";

/** A booking is visible with its secret link token, or to the signed-in traveler who owns it. */
export async function loadBookingForTraveler(ref: string, token?: string | null) {
  const [row] = await db
    .select({ b: schema.bookings, c: schema.customers })
    .from(schema.bookings)
    .innerJoin(schema.customers, eq(schema.customers.id, schema.bookings.customerId))
    .where(eq(schema.bookings.ref, ref));
  if (!row) return null;
  if (token && token.length === row.b.accessToken.length && timingSafeEqual(Buffer.from(token), Buffer.from(row.b.accessToken))) return row;
  const t = await getTraveler();
  if (t && t.email === row.c.email) return row;
  return null;
}
