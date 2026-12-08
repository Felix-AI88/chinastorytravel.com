import "server-only";
import { eq } from "drizzle-orm";
import { db, schema } from "./db";
import type { ItineraryDay, QuoteLine } from "./db/schema";
import { createBooking } from "./booking";
import { addActivity, advanceLead } from "./crm";
import { depositFor } from "./pricing";
import { getBusinessSettings, getSiteConfig } from "./settings";
import { addDays } from "./utils";
import { notifyStaff } from "./email";

export const quoteTotalCents = (lines: QuoteLine[]) => lines.reduce((s, l) => s + Math.round(l.qty * l.unitUsd * 100), 0);

/** "Label | qty | unit USD" per line. */
export function parseQuoteLines(text: string): QuoteLine[] {
  return text
    .split("\n")
    .map((r) => r.trim())
    .filter(Boolean)
    .map((r) => {
      const [label, qty, unit] = r.split("|").map((x) => x.trim());
      return { label: label.slice(0, 200), qty: Math.max(0, Number(qty) || 1), unitUsd: Number(unit) || 0 };
    })
    .filter((l) => l.label);
}
export const formatQuoteLines = (lines: QuoteLine[]) => lines.map((l) => `${l.label} | ${l.qty} | ${l.unitUsd}`).join("\n");

/** Day blocks separated by a blank line; first line = title, rest = description. */
export function parseItinerary(text: string): ItineraryDay[] {
  return text
    .split(/\n\s*\n/)
    .map((b) => b.trim())
    .filter(Boolean)
    .map((b, i) => {
      const [title, ...rest] = b.split("\n");
      return { day: i + 1, title: title.replace(/^Day\s*\d+\s*[:\-–]\s*/i, "").trim(), description: rest.join("\n").trim() };
    });
}
export const formatItinerary = (days: ItineraryDay[]) => days.map((d) => `Day ${d.day}: ${d.title}\n${d.description}`).join("\n\n");

export async function quoteUrl(q: { ref: string; publicToken: string }) {
  const site = await getSiteConfig();
  return `${site.siteUrl}/quote/${q.ref}?t=${q.publicToken}`;
}

/** Traveler accepts a sent quote → booking with confirmed price, awaiting deposit. Idempotent. */
export async function acceptQuote(q: typeof schema.quotes.$inferSelect) {
  const [existing] = await db.select().from(schema.bookings).where(eq(schema.bookings.quoteId, q.id));
  if (existing) return existing;
  if (q.status !== "sent") throw new Error("This quote can no longer be accepted.");
  if (q.validUntil && q.validUntil < new Date().toISOString().slice(0, 10)) throw new Error("This quote has expired — please contact your advisor for an updated price.");
  const biz = await getBusinessSettings();
  const [tour] = q.tourId ? await db.select().from(schema.tours).where(eq(schema.tours.id, q.tourId)) : [undefined];
  const [lead] = q.leadId ? await db.select().from(schema.leads).where(eq(schema.leads.id, q.leadId)) : [undefined];
  const days = q.itinerary.length || tour?.durationDays || 0;
  const b = await createBooking({
    customerId: q.customerId,
    leadId: q.leadId,
    quoteId: q.id,
    tourId: q.tourId,
    tourTitle: q.title,
    startDate: q.startDate,
    endDate: q.startDate && days ? addDays(q.startDate, days - 1) : null,
    adults: lead?.adults ?? q.travelers,
    children: lead?.children ?? 0,
    listTotalCents: q.totalUsd,
    totalCents: q.totalUsd,
    priceConfirmed: true,
    depositPercent: q.depositPercent,
    depositCents: depositFor(q.totalUsd, q.depositPercent),
    balanceDueDate: q.startDate ? addDays(q.startDate, -biz.balanceDueDaysBeforeDeparture) : null,
    status: "awaiting_deposit",
    attribution: lead?.attribution ?? null,
    termsAcceptedAt: new Date(),
  });
  await db.update(schema.quotes).set({ status: "accepted", updatedAt: new Date() }).where(eq(schema.quotes.id, q.id));
  await addActivity({ leadId: q.leadId, customerId: q.customerId, kind: "quote", body: `Quote ${q.ref} accepted online → booking ${b.ref}` });
  await advanceLead(q.leadId, "quoted");
  await notifyStaff(`Quote accepted — ${q.ref}`, [`Booking ${b.ref} created, awaiting deposit.`], `/admin/bookings/${b.id}`, q.leadId ?? undefined, b.id);
  return b;
}
