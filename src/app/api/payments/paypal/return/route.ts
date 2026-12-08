import { NextResponse } from "next/server";
import { and, eq } from "drizzle-orm";
import { db, schema } from "@/lib/db";
import { loadBookingForTraveler } from "@/lib/booking-access";
import { markPaymentFailed, markPaymentSucceeded } from "@/lib/booking";
import { paypalCapture } from "@/lib/payments";
import { publicOrigin } from "@/lib/origin";

/** PayPal redirects here after the buyer approves; we capture server-side. */
export async function GET(req: Request) {
  const origin = await publicOrigin(req);
  const u = new URL(req.url);
  const ref = u.searchParams.get("ref") ?? "";
  const t = u.searchParams.get("t") ?? "";
  const paymentId = Number(u.searchParams.get("payment"));
  const orderId = u.searchParams.get("token") ?? "";
  const row = await loadBookingForTraveler(ref, t);
  if (!row || !paymentId) return NextResponse.redirect(`${origin}/`, 303);
  const [p] = await db.select().from(schema.payments).where(and(eq(schema.payments.id, paymentId), eq(schema.payments.bookingId, row.b.id)));
  if (!p || p.provider !== "paypal" || p.providerRef !== orderId) return NextResponse.redirect(`${origin}/checkout/${ref}?t=${t}&error=${encodeURIComponent("Payment could not be verified.")}`, 303);
  try {
    const r = await paypalCapture(orderId);
    if (!r.completed) {
      await markPaymentFailed(p.id, r.raw);
      return NextResponse.redirect(`${origin}/checkout/${ref}?t=${t}&error=${encodeURIComponent("PayPal did not complete the payment.")}`, 303);
    }
    await markPaymentSucceeded(p.id, { providerRef: r.captureId ?? orderId, raw: { orderId, captureId: r.captureId }, testMode: process.env.PAYPAL_ENV !== "live" });
  } catch (e) {
    console.error("paypal capture", e);
    return NextResponse.redirect(`${origin}/checkout/${ref}?t=${t}&error=${encodeURIComponent("PayPal capture failed. You have not been charged twice — please contact us.")}`, 303);
  }
  return NextResponse.redirect(`${origin}/booking/confirmation/${ref}?t=${t}&payment=${p.id}`, 303);
}
