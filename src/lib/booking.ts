import "server-only";
import { and, eq, sql } from "drizzle-orm";
import { db, schema } from "./db";
import { addDays, makeRef, randomToken, usdCents, fmtDate } from "./utils";
import { amountDue, depositFor } from "./pricing";
import { advanceLead, addActivity } from "./crm";
import { sendEmail, notifyStaff } from "./email";
import { getBusinessSettings, getSiteConfig } from "./settings";
import {
  airwallexCreateIntent,
  availableProviders,
  devSimulatorAllowed,
  paypalCreateOrder,
  stripeCreateCheckout,
  type ProviderId,
} from "./payments";

export type Booking = typeof schema.bookings.$inferSelect;

export async function getBookingByRef(ref: string) {
  const [b] = await db.select().from(schema.bookings).where(eq(schema.bookings.ref, ref));
  return b ?? null;
}

export async function bookingUrl(b: Pick<Booking, "ref" | "accessToken">, path: "checkout" | "booking/confirmation" = "checkout") {
  const site = await getSiteConfig();
  return `${site.siteUrl}/${path}/${b.ref}?t=${b.accessToken}`;
}

export async function createBooking(data: Omit<typeof schema.bookings.$inferInsert, "ref" | "accessToken">) {
  const [b] = await db
    .insert(schema.bookings)
    .values({ ...data, ref: makeRef("B"), accessToken: randomToken(24) })
    .returning();
  return b;
}

/** Advisor confirms the final price; the traveler is then asked for the deposit. */
export async function confirmBookingPrice(
  bookingId: number,
  input: { totalCents: number; depositPercent: number; balanceDueDate: string | null; startDate?: string | null; endDate?: string | null; staffId: number; sendEmail: boolean },
) {
  const [b] = await db.select().from(schema.bookings).where(eq(schema.bookings.id, bookingId));
  if (!b) throw new Error("Booking not found");
  const biz = await getBusinessSettings();
  const start = input.startDate ?? b.startDate;
  const balanceDue = input.balanceDueDate ?? (start ? addDays(start, -biz.balanceDueDaysBeforeDeparture) : null);
  const depositCents = depositFor(input.totalCents, input.depositPercent);
  const nextStatus = b.paidCents >= depositCents && b.paidCents > 0 ? b.status : "awaiting_deposit";
  const [updated] = await db
    .update(schema.bookings)
    .set({
      totalCents: input.totalCents,
      depositPercent: input.depositPercent,
      depositCents,
      balanceDueDate: balanceDue,
      startDate: start,
      endDate: input.endDate ?? b.endDate,
      priceConfirmed: true,
      status: nextStatus,
      updatedAt: new Date(),
    })
    .where(eq(schema.bookings.id, bookingId))
    .returning();
  await addActivity({
    leadId: b.leadId,
    customerId: b.customerId,
    staffId: input.staffId,
    kind: "quote",
    body: `Price confirmed for ${b.ref}: ${usdCents(input.totalCents)} (deposit ${input.depositPercent}% = ${usdCents(depositCents)})`,
  });
  await advanceLead(b.leadId, "quoted");
  if (input.sendEmail) await sendPaymentRequest(updated);
  return updated;
}

export async function sendPaymentRequest(b: Booking) {
  const [c] = await db.select().from(schema.customers).where(eq(schema.customers.id, b.customerId));
  const due = amountDue(b);
  if (due.kind === "none") return;
  const url = await bookingUrl(b);
  const biz = await getBusinessSettings();
  await sendEmail({
    to: c.email,
    template: due.kind === "deposit" ? "deposit_request" : "balance_request",
    subject: due.kind === "deposit" ? `Your trip is ready to confirm — ${b.ref}` : `Balance payment for your trip — ${b.ref}`,
    heading: due.kind === "deposit" ? "Confirm your trip with a deposit" : "Your balance payment",
    paragraphs: [
      `Hi ${c.firstName || "there"},`,
      due.kind === "deposit"
        ? `Your advisor has confirmed the itinerary and price for ${b.tourTitle}. The total is ${usdCents(b.totalCents)}. To secure your guides, hotels and tickets, please pay the ${b.depositPercent}% deposit of ${usdCents(due.cents)}.`
        : `Thank you for your deposit. The remaining balance of ${usdCents(due.cents)} for ${b.tourTitle} is due by ${fmtDate(b.balanceDueDate)}.`,
      "Payment is made on a secure hosted page. We never see or store your card details.",
      biz.depositDueHours ? `This payment link stays valid — if your plans change, just reply to this email.` : "",
    ].filter(Boolean),
    cta: { label: due.kind === "deposit" ? `Pay deposit ${usdCents(due.cents)}` : `Pay balance ${usdCents(due.cents)}`, url },
    bookingId: b.id,
    leadId: b.leadId ?? undefined,
  });
}

/** Creates a pending payment and returns where to send the traveler. */
export async function startPayment(b: Booking, provider: ProviderId, origin: string) {
  const due = amountDue(b);
  if (due.kind === "none") throw new Error("Nothing is due on this booking.");
  if (!b.priceConfirmed) {
    const biz = await getBusinessSettings();
    if (!biz.allowInstantDeposit || due.kind !== "deposit") throw new Error("Your advisor needs to confirm the final price before payment.");
  }
  if (b.status === "cancelled") throw new Error("This booking is cancelled.");
  const providers = await availableProviders();
  if (!providers.some((p) => p.id === provider)) throw new Error("This payment method is not available.");
  const [c] = await db.select().from(schema.customers).where(eq(schema.customers.id, b.customerId));
  const [p] = await db
    .insert(schema.payments)
    .values({ bookingId: b.id, kind: due.kind, provider, amountCents: due.cents, status: "pending", testMode: provider !== "bank_transfer" })
    .returning();

  const q = `t=${b.accessToken}`;
  const req = {
    paymentId: p.id,
    amountCents: due.cents,
    description: `${due.kind === "deposit" ? "Deposit" : "Balance"} — ${b.tourTitle} (${b.ref})`,
    bookingRef: b.ref,
    customerEmail: c.email,
    successUrl: `${origin}/booking/confirmation/${b.ref}?${q}&payment=${p.id}`,
    cancelUrl: `${origin}/checkout/${b.ref}?${q}&cancelled=1`,
  };

  let redirectUrl: string;
  let providerRef: string | null = null;
  switch (provider) {
    case "stripe": {
      const r = await stripeCreateCheckout(req);
      redirectUrl = r.redirectUrl;
      providerRef = r.providerRef;
      break;
    }
    case "paypal": {
      const r = await paypalCreateOrder(req, `${origin}/api/payments/paypal/return?payment=${p.id}&ref=${b.ref}&${q}`);
      redirectUrl = r.redirectUrl;
      providerRef = r.providerRef;
      break;
    }
    case "airwallex": {
      const r = await airwallexCreateIntent(req);
      providerRef = r.providerRef;
      await db.update(schema.payments).set({ raw: { clientSecret: r.clientSecret } }).where(eq(schema.payments.id, p.id));
      redirectUrl = `${origin}/checkout/${b.ref}/airwallex?${q}&payment=${p.id}`;
      break;
    }
    case "bank_transfer":
      redirectUrl = `${origin}/checkout/${b.ref}/bank-transfer?${q}&payment=${p.id}`;
      break;
    case "dev_simulator":
      if (!devSimulatorAllowed()) throw new Error("Simulator disabled");
      redirectUrl = `${origin}/checkout/${b.ref}/simulate?${q}&payment=${p.id}`;
      break;
  }
  await db.update(schema.payments).set({ providerRef, checkoutUrl: redirectUrl }).where(eq(schema.payments.id, p.id));
  return redirectUrl;
}

/** Idempotent: safe to call from webhooks, return URLs and admin. */
export async function markPaymentSucceeded(paymentId: number, opts: { providerRef?: string | null; raw?: Record<string, unknown>; recordedBy?: number; testMode?: boolean }) {
  const result = await db.transaction(async (tx) => {
    const [p] = await tx.select().from(schema.payments).where(eq(schema.payments.id, paymentId)).for("update");
    if (!p) throw new Error("Payment not found");
    if (p.status === "succeeded") return null;
    await tx
      .update(schema.payments)
      .set({
        status: "succeeded",
        paidAt: new Date(),
        providerRef: opts.providerRef ?? p.providerRef,
        raw: opts.raw ?? p.raw,
        recordedBy: opts.recordedBy ?? p.recordedBy,
        testMode: opts.testMode ?? p.testMode,
      })
      .where(eq(schema.payments.id, p.id));
    const [b] = await tx.select().from(schema.bookings).where(eq(schema.bookings.id, p.bookingId)).for("update");
    const paid = b.paidCents + p.amountCents;
    let status = b.status;
    if (paid - b.refundedCents >= b.totalCents && b.totalCents > 0) status = "paid_in_full";
    else if (paid - b.refundedCents >= b.depositCents && ["pending_review", "awaiting_deposit"].includes(b.status)) status = "deposit_paid";
    const [nb] = await tx.update(schema.bookings).set({ paidCents: paid, status, updatedAt: new Date() }).where(eq(schema.bookings.id, b.id)).returning();
    if (b.couponCode && b.paidCents === 0)
      await tx.update(schema.coupons).set({ uses: sql`${schema.coupons.uses} + 1` }).where(eq(schema.coupons.code, b.couponCode));
    return { p, b: nb };
  });
  if (!result) return;
  const { p, b } = result;
  await addActivity({ leadId: b.leadId, customerId: b.customerId, kind: "payment", body: `Payment received: ${usdCents(p.amountCents)} (${p.kind}, ${p.provider}${p.testMode ? ", TEST" : ""})` });
  await advanceLead(b.leadId, "deposit_paid");
  const [c] = await db.select().from(schema.customers).where(eq(schema.customers.id, b.customerId));
  const remaining = amountDue(b);
  await sendEmail({
    to: c.email,
    template: "payment_received",
    subject: `Payment received — ${b.ref}`,
    heading: "Thank you — we've received your payment",
    paragraphs: [
      `Hi ${c.firstName || "there"},`,
      `We have received ${usdCents(p.amountCents)} for ${b.tourTitle} (booking ${b.ref}).`,
      remaining.kind === "balance"
        ? `Your remaining balance is ${usdCents(remaining.cents)}, due by ${fmtDate(b.balanceDueDate)}. We'll send a reminder before then.`
        : remaining.kind === "none"
          ? "Your trip is now paid in full."
          : "",
      "Your advisor will now confirm all hotels, guides and tickets and send your final travel documents.",
    ].filter(Boolean),
    cta: { label: "View my trip", url: await bookingUrl(b, "booking/confirmation") },
    bookingId: b.id,
  });
  await notifyStaff(`Payment received ${usdCents(p.amountCents)} — ${b.ref}`, [`${c.firstName} ${c.lastName} <${c.email}>`, `${p.kind} via ${p.provider}${p.testMode ? " (TEST MODE)" : ""}`], `/admin/bookings/${b.id}`, undefined, b.id);
}

export async function markPaymentFailed(paymentId: number, raw?: Record<string, unknown>) {
  await db
    .update(schema.payments)
    .set({ status: "failed", raw })
    .where(and(eq(schema.payments.id, paymentId), eq(schema.payments.status, "pending")));
}
