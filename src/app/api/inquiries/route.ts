import { NextResponse } from "next/server";
import { and, eq, isNull } from "drizzle-orm";
import { db, schema } from "@/lib/db";
import { inquirySchema, firstError } from "@/lib/validation";
import { rateLimit, spamCheck } from "@/lib/protect";
import { createLead, readAttribution, upsertCustomer, sourceLabel } from "@/lib/crm";
import { sendEmail, notifyStaff } from "@/lib/email";
import { getSiteConfig } from "@/lib/settings";
import { aiConfigured, createAiDraft } from "@/lib/ai";

export async function POST(req: Request) {
  if (!(await rateLimit("inquiry", 6, 600))) return NextResponse.json({ error: "Too many requests. Please try again in a few minutes." }, { status: 429 });
  const parsed = inquirySchema.safeParse(await req.json().catch(() => ({})));
  if (!parsed.success) return NextResponse.json({ error: firstError(parsed.error) }, { status: 400 });
  const d = parsed.data;
  const spam = await spamCheck({ honeypot: d.company_website, startedAt: d.startedAt, turnstileToken: d.turnstileToken });
  if (spam) return NextResponse.json({ error: spam }, { status: 400 });

  const attr = await readAttribution();
  const customer = await upsertCustomer({
    email: d.email,
    firstName: d.firstName,
    lastName: d.lastName,
    phone: d.phone,
    whatsapp: d.preferredContact === "whatsapp" ? d.phone : undefined,
    firstTouch: attr.first,
    marketingOptIn: d.marketingOptIn,
  });

  let tourId: number | null = null;
  let tourTitle: string | null = null;
  if (d.tourSlug) {
    const [t] = await db.select({ id: schema.tours.id, title: schema.tours.title, destinations: schema.tours.destinations }).from(schema.tours).where(eq(schema.tours.slug, d.tourSlug));
    if (t) {
      tourId = t.id;
      tourTitle = t.title;
      if (!d.destinations.length) d.destinations = t.destinations;
    }
  }

  const lead = await createLead(customer.id, {
    type: d.type,
    tourId,
    destinations: d.destinations,
    startDate: d.startDate,
    dateFlexibility: d.dateFlexibility,
    durationDays: d.durationDays ?? undefined,
    adults: d.adults ?? undefined,
    children: d.children ?? undefined,
    budget: d.budget,
    interests: d.interests,
    hotelLevel: d.hotelLevel,
    message: d.message,
    preferredContact: d.preferredContact,
    consultationTime: d.consultationTime,
    attribution: { ...(attr.last ?? {}), ...(d.landingSlug ? { landing: `/lp/${d.landingSlug}` } : {}) },
    pageUrl: d.pageUrl,
  });

  await db
    .update(schema.inquiryDrafts)
    .set({ completedAt: new Date() })
    .where(and(eq(schema.inquiryDrafts.email, d.email), isNull(schema.inquiryDrafts.completedAt)));

  const site = await getSiteConfig();
  await sendEmail({
    to: d.email,
    template: "inquiry_received",
    subject: `We've received your request — ${lead.ref}`,
    heading: `Thank you, ${d.firstName}!`,
    paragraphs: [
      `We've received your ${d.type === "tailor_made" ? "tailor-made trip request" : d.type === "consultation" ? "advisor call request" : "inquiry"}${tourTitle ? ` about ${tourTitle}` : ""}. Your reference number is ${lead.ref}.`,
      "A local travel advisor will reply within 24 hours with ideas, a suggested itinerary and a price in US dollars. There's no obligation.",
      "If you think of anything else, just reply to this email.",
    ],
    cta: { label: "Browse China tours", url: `${site.siteUrl}/china-tours` },
    leadId: lead.id,
  });
  await notifyStaff(
    `New ${d.type.replace("_", " ")} lead ${lead.ref}`,
    [
      `${d.firstName} ${d.lastName ?? ""} <${d.email}> ${d.phone ?? ""}`,
      `Source: ${sourceLabel(attr.last)}${attr.last?.utm_campaign ? ` · campaign ${attr.last.utm_campaign}` : ""}`,
      `Trip: ${[tourTitle, d.destinations.join(", "), d.startDate, d.durationDays && `${d.durationDays} days`, d.adults && `${d.adults} adults`, d.children ? `${d.children} children` : null, d.budget].filter(Boolean).join(" · ")}`,
      d.message ? `Message: ${d.message}` : "",
    ].filter(Boolean),
    `/admin/leads/${lead.id}`,
    lead.id,
  );

  // Optional AI first drafts — always saved for human review, never sent automatically.
  if (aiConfigured() && (d.type === "tailor_made" || d.type === "quote" || d.type === "tour_inquiry")) {
    const input = { lead: { ...d, company_website: undefined, startedAt: undefined }, tour: tourTitle };
    await Promise.allSettled([createAiDraft("itinerary", input, { leadId: lead.id }), createAiDraft("sales_email", input, { leadId: lead.id })]);
  }

  return NextResponse.json({ ref: lead.ref });
}
