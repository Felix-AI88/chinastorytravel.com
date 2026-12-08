import Link from "next/link";
import { notFound } from "next/navigation";
import { and, desc, eq } from "drizzle-orm";
import { CheckCircle2, Clock } from "lucide-react";
import { db, schema } from "@/lib/db";
import { loadBookingForTraveler } from "@/lib/booking-access";
import { markPaymentSucceeded, getBookingByRef } from "@/lib/booking";
import { stripeRetrieveSession } from "@/lib/payments";
import { amountDue } from "@/lib/pricing";
import { PlainHeader } from "@/components/site/PageHero";
import { BookingSummary } from "@/components/site/BookingSummary";
import { Purchase } from "@/components/tracking/BeginCheckout";
import { fmtDate, fmtDateTime, usdCents } from "@/lib/utils";

export const dynamic = "force-dynamic";
export const metadata = { title: "Booking confirmation", robots: { index: false } };

export default async function Confirmation({
  params,
  searchParams,
}: {
  params: Promise<{ ref: string }>;
  searchParams: Promise<{ t?: string; payment?: string; session_id?: string }>;
}) {
  const [{ ref }, sp] = await Promise.all([params, searchParams]);
  const row = await loadBookingForTraveler(ref, sp.t);
  if (!row) notFound();

  // Stripe return: verify the Checkout Session server-side (the webhook is the primary source of truth).
  if (sp.session_id && sp.payment && process.env.STRIPE_SECRET_KEY) {
    const [p] = await db.select().from(schema.payments).where(and(eq(schema.payments.id, Number(sp.payment)), eq(schema.payments.bookingId, row.b.id)));
    if (p && p.provider === "stripe" && p.providerRef === sp.session_id && p.status === "pending") {
      try {
        const s = await stripeRetrieveSession(sp.session_id);
        if (s.payment_status === "paid" && s.amount_total === p.amountCents)
          await markPaymentSucceeded(p.id, { providerRef: s.payment_intent ?? s.id, raw: { session: s.id }, testMode: !s.livemode });
      } catch (e) {
        console.error("stripe session verify", e);
      }
    }
  }

  const b = (await getBookingByRef(ref))!;
  const payments = await db.select().from(schema.payments).where(eq(schema.payments.bookingId, b.id)).orderBy(desc(schema.payments.createdAt));
  const justPaid = sp.payment ? payments.find((p) => p.id === Number(sp.payment)) : undefined;
  const due = amountDue(b);
  const t = sp.t ?? "";

  let heading = "Booking request received";
  let message = "Your advisor is confirming availability and the final price. We'll email you a secure payment link — usually within 24 hours. No payment has been taken.";
  if (justPaid?.status === "succeeded") {
    heading = "Payment received — thank you!";
    message = `We've received ${usdCents(justPaid.amountCents)}. A confirmation email is on its way and your advisor will now finalize hotels, guides and tickets.`;
  } else if (justPaid?.status === "pending") {
    heading = "Payment processing";
    message =
      justPaid.provider === "bank_transfer"
        ? "We'll update your booking once your bank transfer arrives."
        : "We're waiting for confirmation from the payment provider. This page will update — refresh in a minute. You will not be charged twice.";
  } else if (b.priceConfirmed && due.kind !== "none") {
    heading = due.kind === "deposit" ? "Your trip is ready to confirm" : "Balance payment";
    message = `${due.kind === "deposit" ? "Deposit" : "Balance"} due: ${usdCents(due.cents)}.`;
  } else if (due.kind === "none" && b.totalCents > 0) {
    heading = "Your trip is paid in full";
    message = "Thank you! We look forward to welcoming you to China.";
  }

  return (
    <>
      {justPaid?.status === "succeeded" && <Purchase value={justPaid.amountCents / 100} id={`${b.ref}-${justPaid.id}`} />}
      <PlainHeader title={heading} eyebrow={`Booking ${b.ref}`} />
      <div className="container-x grid gap-12 py-12 lg:grid-cols-[1fr_380px]">
        <div>
          <p className="flex gap-3 text-[17px]">
            {justPaid?.status === "succeeded" ? <CheckCircle2 className="mt-0.5 shrink-0 text-ok" /> : <Clock className="mt-0.5 shrink-0 text-gold" />}
            {message}
          </p>
          {justPaid?.testMode && justPaid.status === "succeeded" && (
            <p className="mt-4 border border-gold/50 bg-gold/10 p-3 text-[14px]">This was a TEST MODE payment — no real money was charged.</p>
          )}
          {b.priceConfirmed && due.kind !== "none" && b.status !== "cancelled" && (
            <Link href={`/checkout/${b.ref}?t=${t}`} className="btn-primary mt-6">Pay {due.kind} {usdCents(due.cents)}</Link>
          )}
          <h2 className="mt-12 text-[24px]">Payment history</h2>
          {payments.length ? (
            <table className="mt-4 w-full text-[14px]">
              <thead><tr className="border-b border-ink/20 text-left"><th className="py-2">Date</th><th>Type</th><th>Method</th><th>Amount</th><th>Status</th></tr></thead>
              <tbody>
                {payments.map((p) => (
                  <tr key={p.id} className="border-b border-line">
                    <td className="py-2">{fmtDateTime(p.paidAt ?? p.createdAt)}</td>
                    <td className="capitalize">{p.kind}</td>
                    <td>{p.provider.replace("_", " ")}{p.testMode && p.provider !== "bank_transfer" ? " (test)" : ""}</td>
                    <td>{usdCents(p.amountCents)}</td>
                    <td className="capitalize">{p.status}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <p className="mt-2 text-stone">No payments yet.</p>
          )}
          <div className="mt-12 bg-rice p-6 text-[15px]">
            <p className="font-semibold">What happens next</p>
            <ul className="mt-2 list-disc space-y-1 pl-5 text-ink/80">
              <li>Your advisor confirms every hotel, guide and ticket.</li>
              <li>We&apos;ll ask for passport details through a secure channel to book trains and sights.</li>
              <li>The balance is due by {fmtDate(b.balanceDueDate)}; we&apos;ll remind you beforehand.</li>
              <li>About two weeks before travel you receive your final travel documents.</li>
            </ul>
            <p className="mt-4">Bookmark this page, or find your booking any time in <Link href="/my-trips" className="link">My Trips</Link>.</p>
          </div>
        </div>
        <aside><BookingSummary b={b} /></aside>
      </div>
    </>
  );
}
