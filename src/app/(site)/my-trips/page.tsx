import Link from "next/link";
import { desc, eq } from "drizzle-orm";
import { db, schema } from "@/lib/db";
import { getTraveler } from "@/lib/auth";
import { PlainHeader } from "@/components/site/PageHero";
import { MyTripsLogin } from "@/components/forms/MyTripsLogin";
import { amountDue } from "@/lib/pricing";
import { BOOKING_STATUS_LABEL, LEAD_STATUS_LABEL, type BookingStatus, type LeadStatus } from "@/config/site";
import { fmtDate, usdCents } from "@/lib/utils";

export const dynamic = "force-dynamic";
export const metadata = { title: "My Trips", robots: { index: false } };

export default async function MyTrips({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const sp = await searchParams;
  const me = await getTraveler();
  if (!me)
    return (
      <>
        <PlainHeader title="My Trips" eyebrow="Traveler account" />
        <div className="container-x py-12">
          {sp.error && <p className="mb-6 text-danger">That link has expired or was already used. Please request a new one.</p>}
          <p className="mb-6 max-w-xl text-[17px] text-ink/80">Enter the email you used when booking. We&apos;ll send you a secure one-time sign-in link — no password needed.</p>
          <MyTripsLogin />
        </div>
      </>
    );
  const [c] = await db.select().from(schema.customers).where(eq(schema.customers.email, me.email));
  const bookings = c ? await db.select().from(schema.bookings).where(eq(schema.bookings.customerId, c.id)).orderBy(desc(schema.bookings.createdAt)) : [];
  const leads = c ? await db.select().from(schema.leads).where(eq(schema.leads.customerId, c.id)).orderBy(desc(schema.leads.createdAt)) : [];
  return (
    <>
      <PlainHeader title={`Welcome back${c?.firstName ? `, ${c.firstName}` : ""}`} eyebrow="My Trips" />
      <div className="container-x py-12">
        <div className="mb-8 flex items-center justify-between">
          <p className="text-stone">Signed in as {me.email}</p>
          <form action="/api/my-trips/logout" method="post"><button className="text-sm underline">Sign out</button></form>
        </div>
        <h2 className="text-[26px]">Bookings</h2>
        {bookings.length ? (
          <ul className="mt-4 grid gap-4 md:grid-cols-2">
            {bookings.map((b) => {
              const due = amountDue(b);
              return (
                <li key={b.id} className="border border-line bg-white p-5">
                  <p className="text-[12px] font-semibold tracking-wider text-stone uppercase">{b.ref}</p>
                  <p className="mt-1 font-display text-[21px]">{b.tourTitle}</p>
                  <p className="text-[14px] text-stone">{fmtDate(b.startDate)} – {fmtDate(b.endDate)}</p>
                  <p className="mt-2 text-[14px]">{BOOKING_STATUS_LABEL[b.status as BookingStatus] ?? b.status} · Total {usdCents(b.totalCents)} · Paid {usdCents(b.paidCents - b.refundedCents)}</p>
                  <div className="mt-4 flex gap-2">
                    <Link className="btn-outline !py-2 text-sm" href={`/booking/confirmation/${b.ref}`}>Details</Link>
                    {b.priceConfirmed && due.kind !== "none" && b.status !== "cancelled" && <Link className="btn-primary !py-2 text-sm" href={`/checkout/${b.ref}`}>Pay {due.kind} {usdCents(due.cents)}</Link>}
                  </div>
                </li>
              );
            })}
          </ul>
        ) : (
          <p className="mt-2 text-stone">No bookings yet.</p>
        )}
        <h2 className="mt-12 text-[26px]">Requests</h2>
        {leads.length ? (
          <ul className="mt-4 divide-y divide-line border-y border-line">
            {leads.map((l) => (
              <li key={l.id} className="flex justify-between py-3 text-[15px]">
                <span>{l.ref} · {l.type.replace("_", " ")} · {fmtDate(l.createdAt)}</span>
                <span className="text-stone">{LEAD_STATUS_LABEL[l.status as LeadStatus] ?? l.status}</span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-2 text-stone">No requests yet.</p>
        )}
      </div>
    </>
  );
}
