"use server";
import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { db, schema } from "@/lib/db";
import { audit, requireStaff } from "@/lib/auth";
import { addActivity, setLeadStatus } from "@/lib/crm";
import { createAiDraft, type AiTaskKind } from "@/lib/ai";
import { sendEmail } from "@/lib/email";
import { CRM_STAGES, type LeadStatus } from "@/config/site";

const str = (fd: FormData, k: string) => String(fd.get(k) ?? "").trim();

export async function updateLead(fd: FormData) {
  const me = await requireStaff("leads.edit");
  const id = Number(fd.get("id"));
  const status = str(fd, "status") as LeadStatus;
  const valid = [...CRM_STAGES, "lost", "cancelled"] as string[];
  if (valid.includes(status)) await setLeadStatus(id, status, me.id, { lostReason: str(fd, "lostReason") || undefined });
  const assigned = str(fd, "assignedTo");
  const value = str(fd, "estimatedValueUsd");
  await db
    .update(schema.leads)
    .set({ assignedTo: assigned ? Number(assigned) : null, estimatedValueUsd: value ? Math.max(0, Math.round(Number(value))) : null, updatedAt: new Date() })
    .where(eq(schema.leads.id, id));
  await audit(me.id, "lead.update", "lead", id, { status, assigned });
  revalidatePath(`/admin/leads/${id}`);
}

export async function addLeadNote(fd: FormData) {
  const me = await requireStaff("leads.edit");
  const id = Number(fd.get("id"));
  const body = str(fd, "body");
  const kind = ["note", "call", "email", "whatsapp", "meeting"].includes(str(fd, "kind")) ? str(fd, "kind") : "note";
  if (!body) return;
  const [lead] = await db.select().from(schema.leads).where(eq(schema.leads.id, id));
  if (!lead) return;
  await addActivity({ leadId: id, customerId: lead.customerId, staffId: me.id, kind, body: body.slice(0, 5000) });
  if (kind !== "note") {
    await db.update(schema.leads).set({ lastContactedAt: new Date() }).where(eq(schema.leads.id, id));
    if (lead.status === "new") await setLeadStatus(id, "contacted", me.id);
  }
  revalidatePath(`/admin/leads/${id}`);
}

export async function emailLeadCustomer(fd: FormData) {
  const me = await requireStaff("leads.edit");
  const id = Number(fd.get("id"));
  const subject = str(fd, "subject");
  const body = str(fd, "body");
  if (!subject || !body) return;
  const [row] = await db.select({ l: schema.leads, c: schema.customers }).from(schema.leads).innerJoin(schema.customers, eq(schema.customers.id, schema.leads.customerId)).where(eq(schema.leads.id, id));
  if (!row) return;
  const res = await sendEmail({ to: row.c.email, subject, template: "advisor_message", heading: subject, paragraphs: body.split(/\n{2,}/), leadId: id, replyTo: me.email });
  await addActivity({ leadId: id, customerId: row.c.id, staffId: me.id, kind: "email", body: `Email "${subject}" — ${res.status}` });
  await db.update(schema.leads).set({ lastContactedAt: new Date() }).where(eq(schema.leads.id, id));
  if (row.l.status === "new") await setLeadStatus(id, "contacted", me.id);
  revalidatePath(`/admin/leads/${id}`);
}

export async function draftWithAi(fd: FormData) {
  const me = await requireStaff("ai.use");
  const id = Number(fd.get("id"));
  const kind = str(fd, "kind") as AiTaskKind;
  if (!["itinerary", "quote", "sales_email", "follow_up"].includes(kind)) return;
  const [row] = await db
    .select({ l: schema.leads, c: schema.customers, tour: schema.tours.title, price: schema.tours.priceFromUsd })
    .from(schema.leads)
    .innerJoin(schema.customers, eq(schema.customers.id, schema.leads.customerId))
    .leftJoin(schema.tours, eq(schema.tours.id, schema.leads.tourId))
    .where(eq(schema.leads.id, id));
  if (!row) return;
  const tours = await db.select({ title: schema.tours.title, days: schema.tours.durationDays, fromUsd: schema.tours.priceFromUsd, destinations: schema.tours.destinations }).from(schema.tours).where(eq(schema.tours.status, "published"));
  await createAiDraft(
    kind,
    {
      traveler: { firstName: row.c.firstName, state: row.c.state },
      request: { type: row.l.type, tour: row.tour, destinations: row.l.destinations, startDate: row.l.startDate, flexibility: row.l.dateFlexibility, days: row.l.durationDays, adults: row.l.adults, children: row.l.children, budget: row.l.budget, interests: row.l.interests, hotelLevel: row.l.hotelLevel, message: row.l.message },
      catalog: tours,
    },
    { leadId: id },
  );
  await audit(me.id, "ai.draft", "lead", id, { kind });
  revalidatePath(`/admin/leads/${id}`);
}

export async function deleteLead(fd: FormData) {
  const me = await requireStaff("staff.manage");
  const id = Number(fd.get("id"));
  const [b] = await db.select({ id: schema.bookings.id }).from(schema.bookings).where(eq(schema.bookings.leadId, id)).limit(1);
  if (b) redirect(`/admin/leads/${id}?err=has_booking`);
  const [q] = await db.select({ id: schema.quotes.id }).from(schema.quotes).where(eq(schema.quotes.leadId, id)).limit(1);
  if (q) redirect(`/admin/leads/${id}?err=has_quote`);
  await db.delete(schema.leads).where(eq(schema.leads.id, id));
  await audit(me.id, "lead.delete", "lead", id);
  redirect("/admin/leads");
}
