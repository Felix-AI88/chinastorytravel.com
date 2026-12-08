import "server-only";
import { and, eq } from "drizzle-orm";
import { notFound } from "next/navigation";
import { db, schema } from "./db";
import { loadBookingForTraveler } from "./booking-access";

export async function loadPaymentPage(ref: string, t: string | undefined, paymentId: string | undefined, provider: string) {
  const row = await loadBookingForTraveler(ref, t);
  if (!row || !paymentId) notFound();
  const [p] = await db
    .select()
    .from(schema.payments)
    .where(and(eq(schema.payments.id, Number(paymentId)), eq(schema.payments.bookingId, row.b.id), eq(schema.payments.provider, provider)));
  if (!p) notFound();
  return { ...row, p };
}
