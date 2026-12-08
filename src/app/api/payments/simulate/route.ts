import { NextResponse } from "next/server";
import { and, eq } from "drizzle-orm";
import { db, schema } from "@/lib/db";
import { loadBookingForTraveler } from "@/lib/booking-access";
import { markPaymentSucceeded, markPaymentFailed } from "@/lib/booking";
import { devSimulatorAllowed } from "@/lib/payments";
import { publicOrigin } from "@/lib/origin";

/** DEVELOPMENT ONLY. Disabled when NODE_ENV=production. Records a TEST payment; no money moves. */
export async function POST(req: Request) {
  if (!devSimulatorAllowed()) return NextResponse.json({ error: "Not available" }, { status: 404 });
  const origin = await publicOrigin(req);
  const fd = await req.formData();
  const ref = String(fd.get("ref"));
  const t = String(fd.get("t"));
  const paymentId = Number(fd.get("payment"));
  const outcome = String(fd.get("outcome"));
  const row = await loadBookingForTraveler(ref, t);
  if (!row) return NextResponse.json({ error: "Not found" }, { status: 404 });
  const [p] = await db.select().from(schema.payments).where(and(eq(schema.payments.id, paymentId), eq(schema.payments.bookingId, row.b.id), eq(schema.payments.provider, "dev_simulator")));
  if (!p) return NextResponse.json({ error: "Not found" }, { status: 404 });
  if (outcome === "fail") {
    await markPaymentFailed(p.id, { simulated: true });
    return NextResponse.redirect(`${origin}/checkout/${ref}?t=${t}&error=${encodeURIComponent("Simulated payment failure (test mode).")}`, 303);
  }
  await markPaymentSucceeded(p.id, { providerRef: `sim_${p.id}_${Date.now()}`, raw: { simulated: true }, testMode: true });
  return NextResponse.redirect(`${origin}/booking/confirmation/${ref}?t=${t}&payment=${p.id}`, 303);
}
