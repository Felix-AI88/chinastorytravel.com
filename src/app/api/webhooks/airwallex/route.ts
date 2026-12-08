import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { db, schema } from "@/lib/db";
import { airwallexVerifySignature } from "@/lib/payments";
import { markPaymentFailed, markPaymentSucceeded } from "@/lib/booking";

/** Airwallex webhook (interface reserved — verify event names/payload against your Airwallex account docs). */
export async function POST(req: Request) {
  const payload = await req.text();
  if (!airwallexVerifySignature(payload, req.headers.get("x-timestamp"), req.headers.get("x-signature")))
    return NextResponse.json({ error: "Invalid signature" }, { status: 400 });
  const event = JSON.parse(payload) as { name: string; data: { object: any } };
  const obj = event.data?.object;
  const paymentId = Number(obj?.metadata?.payment_id);
  if (!paymentId) return NextResponse.json({ received: true });
  const [p] = await db.select().from(schema.payments).where(eq(schema.payments.id, paymentId));
  if (!p || p.provider !== "airwallex") return NextResponse.json({ received: true });
  if (event.name === "payment_intent.succeeded") {
    if (Math.round(Number(obj.amount) * 100) !== p.amountCents) return NextResponse.json({ error: "Amount mismatch" }, { status: 400 });
    await markPaymentSucceeded(p.id, { providerRef: obj.id, raw: { intent: obj.id }, testMode: process.env.AIRWALLEX_ENV !== "prod" });
  } else if (event.name === "payment_intent.cancelled") {
    await markPaymentFailed(p.id, { event: event.name });
  }
  return NextResponse.json({ received: true });
}
