"use server";
import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { db, schema } from "@/lib/db";
import { audit, requireStaff } from "@/lib/auth";
import { addActivity, setLeadStatus } from "@/lib/crm";
import { sendEmail } from "@/lib/email";
import { getBusinessSettings } from "@/lib/settings";
import { parseItinerary, parseQuoteLines, quoteTotalCents, quoteUrl } from "@/lib/quotes";
import { addDays, makeRef, randomToken, usdCents, fmtDate } from "@/lib/utils";

const str = (fd: FormData, k: string) => String(fd.get(k) ?? "").trim();

export async function createQuote(fd: FormData) {
  const me = await requireStaff("quotes.edit");
  const leadId = Number(fd.get("leadId"));
  const tourId = Number(fd.get("tourId")) || null;
  const [lead] = await db.select().from(schema.leads).where(eq(schema.leads.id, leadId));
  if (!lead) redirect("/admin/leads");
  const [tour] = tourId ? await db.select().from(schema.tours).where(eq(schema.tours.id, tourId)) : [undefined];
  const biz = await getBusinessSettings();
  const travelers = (lead.adults ?? 2) + (lead.children ?? 0) || 2;
  const lines = tour
    ? [{ label: `${tour.title} — private tour, per person`, qty: travelers, unitUsd: tour.priceFromUsd }]
    : [{ label: "Private tailor-made tour, per person", qty: travelers, unitUsd: 0 }];
  const [q] = await db
    .insert(schema.quotes)
    .values({
      ref: makeRef("Q"),
      leadId,
      customerId: lead.customerId,
      tourId: tour?.id ?? null,
      title: tour?.title ?? `Tailor-made China trip${lead.destinations.length ? `: ${lead.destinations.join(", ")}` : ""}`,
      startDate: lead.startDate,
      travelers,
      lines,
      itinerary: tour?.itinerary ?? [],
      totalUsd: quoteTotalCents(lines),
      depositPercent: biz.depositPercent,
      validUntil: addDays(new Date().toISOString().slice(0, 10), 14),
      status: "draft",
      createdBy: me.id,
      publicToken: randomToken(24),
    })
    .returning();
  await addActivity({ leadId, customerId: lead.customerId, staffId: me.id, kind: "quote", body: `Draft quote ${q.ref} created` });
  await audit(me.id, "quote.create", "quote", q.id);
  redirect(`/admin/quotes/${q.id}`);
}

export async function saveQuote(fd: FormData) {
  const me = await requireStaff("quotes.edit");
  const id = Number(fd.get("id"));
  const [q] = await db.select().from(schema.quotes).where(eq(schema.quotes.id, id));
  if (!q) return;
  if (q.status === "accepted") redirect(`/admin/quotes/${id}?err=locked`);
  const lines = parseQuoteLines(str(fd, "lines"));
  const dep = Math.min(100, Math.max(0, Number(fd.get("depositPercent")) || 30));
  await db
    .update(schema.quotes)
    .set({
      title: str(fd, "title") || q.title,
      startDate: str(fd, "startDate") || null,
      travelers: Math.max(1, Number(fd.get("travelers")) || 1),
      lines,
      itinerary: parseItinerary(str(fd, "itinerary")),
      totalUsd: quoteTotalCents(lines),
      depositPercent: dep,
      validUntil: str(fd, "validUntil") || null,
      notes: str(fd, "notes") || null,
      // Any edit of a sent quote sends it back to draft until re-sent.
      status: q.status === "sent" ? "draft" : q.status === "pending_review" ? "pending_review" : q.status === "declined" || q.status === "expired" ? "draft" : q.status,
      reviewedBy: me.id,
      updatedAt: new Date(),
    })
    .where(eq(schema.quotes.id, id));
  await audit(me.id, "quote.save", "quote", id);
  revalidatePath(`/admin/quotes/${id}`);
}

export async function sendQuote(fd: FormData) {
  const me = await requireStaff("quotes.edit");
  const id = Number(fd.get("id"));
  const [row] = await db.select({ q: schema.quotes, c: schema.customers }).from(schema.quotes).innerJoin(schema.customers, eq(schema.customers.id, schema.quotes.customerId)).where(eq(schema.quotes.id, id));
  if (!row) return;
  const { q, c } = row;
  if (q.totalUsd <= 0) redirect(`/admin/quotes/${id}?err=zero`);
  if (q.status === "accepted") redirect(`/admin/quotes/${id}?err=locked`);
  await db.update(schema.quotes).set({ status: "sent", reviewedBy: me.id, updatedAt: new Date() }).where(eq(schema.quotes.id, id));
  const res = await sendEmail({
    to: c.email,
    template: "quote",
    subject: `Your China trip proposal — ${q.title}`,
    heading: "Your personal trip proposal",
    paragraphs: [
      `Hi ${c.firstName || "there"},`,
      `Thank you for planning your trip with us. Your proposal for "${q.title}" is ready: ${usdCents(q.totalUsd)} in total for ${q.travelers} traveler(s)${q.startDate ? `, starting ${fmtDate(q.startDate)}` : ""}.`,
      `If it looks right, you can accept it online and secure your trip with a ${q.depositPercent}% deposit. Happy to adjust anything — just reply to this email.`,
      q.validUntil ? `This proposal is valid until ${fmtDate(q.validUntil)}.` : "",
    ].filter(Boolean),
    cta: { label: "View my proposal", url: await quoteUrl(q) },
    leadId: q.leadId ?? undefined,
    replyTo: me.email,
  });
  await addActivity({ leadId: q.leadId, customerId: c.id, staffId: me.id, kind: "quote", body: `Quote ${q.ref} sent (${usdCents(q.totalUsd)}) — email ${res.status}` });
  if (q.leadId) {
    const [l] = await db.select({ status: schema.leads.status }).from(schema.leads).where(eq(schema.leads.id, q.leadId));
    if (l && ["new", "contacted", "qualified"].includes(l.status)) await setLeadStatus(q.leadId, "quoted", me.id);
  }
  await audit(me.id, "quote.send", "quote", id);
  revalidatePath(`/admin/quotes/${id}`);
}

export async function setQuoteStatus(fd: FormData) {
  const me = await requireStaff("quotes.edit");
  const id = Number(fd.get("id"));
  const status = str(fd, "status");
  if (!["declined", "expired", "draft"].includes(status)) return;
  const [q] = await db.select().from(schema.quotes).where(eq(schema.quotes.id, id));
  if (!q || q.status === "accepted") return;
  await db.update(schema.quotes).set({ status, updatedAt: new Date() }).where(eq(schema.quotes.id, id));
  await audit(me.id, "quote.status", "quote", id, { status });
  revalidatePath(`/admin/quotes/${id}`);
}

export async function loadTourItinerary(fd: FormData) {
  const me = await requireStaff("quotes.edit");
  const id = Number(fd.get("id"));
  const tourId = Number(fd.get("tourId"));
  const [t] = await db.select().from(schema.tours).where(eq(schema.tours.id, tourId));
  if (!t) return;
  await db.update(schema.quotes).set({ tourId: t.id, itinerary: t.itinerary, updatedAt: new Date() }).where(eq(schema.quotes.id, id));
  await audit(me.id, "quote.itinerary_from_tour", "quote", id, { tour: t.slug });
  revalidatePath(`/admin/quotes/${id}`);
}

