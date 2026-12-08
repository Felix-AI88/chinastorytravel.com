import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { db, schema } from "@/lib/db";
import { stripeVerifySignature } from "@/lib/payments";
import { markPaymentFailed, markPaymentSucceeded } from "@/lib/booking";

export async function POST(req: Request) {
  const payload = await req.text();
  if (!stripeVerifySignature(payload, req.headers.get("stripe-signature"))) return NextResponse.json({ error: "Invalid signature" }, { status: 400 });
  const event = JSON.parse(payload) as { type: string; data: { object: any }; livemode: boolean };
  const obj = event.data.object;
  const paymentId = Number(obj?.metadata?.payment_id);
  if (!paymentId) return NextResponse.json({ received: true });
  const [p] = await db.select().from(schema.payments).where(eq(schema.payments.id, paymentId));
  if (!p || p.provider !== "stripe") return NextResponse.json({ received: true });

  if ((event.type === "checkout.session.completed" || event.type === "checkout.session.async_payment_succeeded") && obj.payment_status === "paid") {
    if (obj.amount_total !== p.amountCents || String(obj.currency).toUpperCase() !== "USD") {
      console.error("Stripe amount mismatch", { paymentId, amount: obj.amount_total });
      return NextResponse.json({ error: "Amount mismatch" }, { status: 400 });
    }
    await markPaymentSucceeded(p.id, { providerRef: obj.payment_intent ?? obj.id, raw: { session: obj.id, payment_intent: obj.payment_intent }, testMode: !event.livemode });
  } else if (event.type === "checkout.session.expired" || event.type === "checkout.session.async_payment_failed") {
    await markPaymentFailed(p.id, { event: event.type });
  }
  return NextResponse.json({ received: true });
}
