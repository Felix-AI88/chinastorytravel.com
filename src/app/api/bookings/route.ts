import { NextResponse } from "next/server";
import { and, eq } from "drizzle-orm";
import { db, schema } from "@/lib/db";
import { bookingSchema, firstError } from "@/lib/validation";
import { rateLimit, spamCheck } from "@/lib/protect";
import { createLead, readAttribution, upsertCustomer } from "@/lib/crm";
import { createBooking } from "@/lib/booking";
import { quoteTour } from "@/lib/pricing";
import { findCoupon } from "@/lib/coupons";
import { getBusinessSettings, getSiteConfig } from "@/lib/settings";
import { sendEmail, notifyStaff } from "@/lib/email";
import { addDays, usdCents } from "@/lib/utils";

export async function POST(req: Request) {
  if (!(await rateLimit("booking", 5, 600))) return NextResponse.json({ error: "Too many requests. Please try again later." }, { status: 429 });
  const p = bookingSchema.safeParse(await req.json().catch(() => ({})));
  if (!p.success) return NextResponse.json({ error: firstError(p.error) }, { status: 400 });
  const d = p.data;
  const spam = await spamCheck({ honeypot: d.company_website, startedAt: d.startedAt, turnstileToken: d.turnstileToken });
  if (spam) return NextResponse.json({ error: spam }, { status: 400 });
  if (d.startDate < new Date().toISOString().slice(0, 10)) return NextResponse.json({ error: "Please choose a future start date." }, { status: 400 });

  const [tour] = await db.select().from(schema.tours).where(and(eq(schema.tours.slug, d.tourSlug), eq(schema.tours.status, "published")));
  if (!tour) return NextResponse.json({ error: "Tour not found" }, { status: 404 });

  const biz = await getBusinessSettings();
  const coupon = d.couponCode ? await findCoupon(d.couponCode) : undefined;
  // Prices are always recalculated on the server — never trusted from the browser.
  const q = quoteTour({ priceFromUsd: tour.priceFromUsd, adults: d.adults, children: d.children, addOns: tour.addOns, selectedAddOnIds: d.addOns, coupon, depositPercent: biz.depositPercent });
  const attr = await readAttribution();
  const customer = await upsertCustomer({ email: d.email, firstName: d.firstName, lastName: d.lastName, phone: d.phone, state: d.state, firstTouch: attr.first, marketingOptIn: d.marketingOptIn });

  const lead = await createLead(customer.id, {
    type: "booking",
    tourId: tour.id,
    destinations: tour.destinations,
    startDate: d.startDate,
    durationDays: tour.durationDays,
    adults: d.adults,
    children: d.children,
    hotelLevel: d.hotelLevel,
    message: d.specialRequests,
    attribution: attr.last,
    estimatedValueUsd: Math.round(q.totalCents / 100),
    pageUrl: `/book/${tour.slug}`,
  });

  const instant = biz.allowInstantDeposit && tour.priceConfirmed;
  const booking = await createBooking({
    customerId: customer.id,
    leadId: lead.id,
    tourId: tour.id,
    tourTitle: tour.title,
    startDate: d.startDate,
    endDate: addDays(d.startDate, tour.durationDays - 1),
    adults: d.adults,
    children: d.children,
    addOns: q.addOnLines.map((l) => ({ id: l.id, name: l.name, priceUsd: l.priceUsd, per: l.per, qty: l.qty })),
    hotelLevel: d.hotelLevel,
    specialRequests: d.specialRequests,
    listTotalCents: q.listTotalCents,
    discountCents: q.discountCents,
    totalCents: q.totalCents,
    priceConfirmed: instant,
    depositPercent: biz.depositPercent,
    depositCents: q.depositCents,
    balanceDueDate: addDays(d.startDate, -biz.balanceDueDaysBeforeDeparture),
    couponCode: coupon && !q.couponError ? coupon.code : null,
    status: instant ? "awaiting_deposit" : "pending_review",
    attribution: attr.last,
    termsAcceptedAt: new Date(),
  });

  const site = await getSiteConfig();
  const link = `${site.siteUrl}/booking/confirmation/${booking.ref}?t=${booking.accessToken}`;
  await sendEmail({
    to: d.email,
    template: "booking_request_received",
    subject: `Booking request received — ${booking.ref}`,
    heading: `Thank you, ${d.firstName}!`,
    paragraphs: [
      `We've received your booking request for ${tour.title}, starting ${d.startDate}, for ${d.adults} adult(s)${d.children ? ` and ${d.children} child(ren)` : ""}.`,
      `Estimated total: ${usdCents(q.totalCents)}. Booking reference: ${booking.ref}.`,
      instant
        ? `To confirm, please pay the ${biz.depositPercent}% deposit of ${usdCents(q.depositCents)}.`
        : "Your advisor will confirm availability and the final price (usually within 24 hours) and then send you a secure link to pay the deposit. No payment has been taken.",
    ],
    cta: { label: "View my booking", url: link },
    bookingId: booking.id,
    leadId: lead.id,
  });
  await notifyStaff(`New booking request ${booking.ref} — ${tour.title}`, [`${d.firstName} ${d.lastName} <${d.email}> ${d.phone}`, `${d.startDate} · ${d.adults}A ${d.children}C · est. ${usdCents(q.totalCents)}`], `/admin/bookings/${booking.id}`, lead.id, booking.id);

  const next = instant ? `/checkout/${booking.ref}?t=${booking.accessToken}` : `/booking/confirmation/${booking.ref}?t=${booking.accessToken}`;
  return NextResponse.json({ ref: booking.ref, next });
}
