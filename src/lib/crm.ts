import "server-only";
import { cookies } from "next/headers";
import { eq, sql } from "drizzle-orm";
import { db, schema } from "./db";
import type { Attribution } from "./db/schema";
import { makeRef } from "./utils";
import { LEAD_STATUS_LABEL, type LeadStatus } from "@/config/site";

/** Reads first-touch / last-touch attribution cookies set by the client tracker. */
export async function readAttribution(): Promise<{ first?: Attribution; last?: Attribution }> {
  const jar = await cookies();
  const parse = (v?: string) => {
    if (!v) return undefined;
    try {
      const o = JSON.parse(decodeURIComponent(v));
      const clean: Attribution = {};
      for (const k of ["utm_source", "utm_medium", "utm_campaign", "utm_term", "utm_content", "gclid", "fbclid", "referrer", "landing", "firstSeen"] as const)
        if (typeof o[k] === "string") clean[k] = o[k].slice(0, 300);
      return clean;
    } catch {
      return undefined;
    }
  };
  return { first: parse(jar.get("cst_ft")?.value), last: parse(jar.get("cst_lt")?.value) };
}

export function sourceLabel(a?: Attribution | null) {
  if (!a) return "Direct / unknown";
  if (a.gclid) return "Google Ads";
  if (a.fbclid) return "Meta Ads";
  if (a.utm_source) return [a.utm_source, a.utm_medium].filter(Boolean).join(" / ");
  if (a.referrer) {
    try {
      const h = new URL(a.referrer).hostname.replace(/^www\./, "");
      if (/google\./.test(h)) return "Google organic";
      if (/bing\.|duckduckgo|yahoo/.test(h)) return "Other search";
      return `Referral: ${h}`;
    } catch {
      /* ignore */
    }
  }
  return "Direct / unknown";
}

export async function upsertCustomer(input: {
  email: string;
  firstName?: string;
  lastName?: string;
  phone?: string;
  whatsapp?: string;
  country?: string;
  state?: string;
  firstTouch?: Attribution;
  marketingOptIn?: boolean;
}) {
  const email = input.email.toLowerCase().trim();
  const [existing] = await db.select().from(schema.customers).where(eq(schema.customers.email, email));
  if (existing) {
    const patch: Partial<typeof schema.customers.$inferInsert> = { updatedAt: new Date() };
    if (input.firstName) patch.firstName = input.firstName;
    if (input.lastName) patch.lastName = input.lastName;
    if (input.phone) patch.phone = input.phone;
    if (input.whatsapp) patch.whatsapp = input.whatsapp;
    if (input.country) patch.country = input.country;
    if (input.state) patch.state = input.state;
    if (input.marketingOptIn) patch.marketingOptIn = true;
    if (!existing.firstTouch && input.firstTouch) patch.firstTouch = input.firstTouch;
    await db.update(schema.customers).set(patch).where(eq(schema.customers.id, existing.id));
    return { ...existing, ...patch };
  }
  const [c] = await db
    .insert(schema.customers)
    .values({
      email,
      firstName: input.firstName ?? "",
      lastName: input.lastName ?? "",
      phone: input.phone,
      whatsapp: input.whatsapp,
      country: input.country ?? "United States",
      state: input.state,
      firstTouch: input.firstTouch,
      marketingOptIn: !!input.marketingOptIn,
    })
    .returning();
  return c;
}

export type NewLead = Omit<typeof schema.leads.$inferInsert, "id" | "ref" | "customerId" | "status">;

export async function createLead(customerId: number, data: NewLead) {
  const [lead] = await db
    .insert(schema.leads)
    .values({ ...data, customerId, ref: makeRef("Q"), status: "new" })
    .returning();
  await addActivity({ leadId: lead.id, customerId, kind: "system", body: `Lead created from ${data.type.replace("_", " ")} form` });
  return lead;
}

export async function addActivity(a: { leadId?: number | null; customerId?: number | null; staffId?: number | null; kind: string; body: string }) {
  await db.insert(schema.leadActivities).values({
    leadId: a.leadId ?? null,
    customerId: a.customerId ?? null,
    staffId: a.staffId ?? null,
    kind: a.kind,
    body: a.body,
  });
}

export async function setLeadStatus(leadId: number, status: LeadStatus, staffId: number | null, extra?: { lostReason?: string }) {
  const [lead] = await db.select().from(schema.leads).where(eq(schema.leads.id, leadId));
  if (!lead || lead.status === status) return;
  await db
    .update(schema.leads)
    .set({ status, updatedAt: new Date(), lostReason: extra?.lostReason ?? lead.lostReason, ...(status === "contacted" ? { lastContactedAt: new Date() } : {}) })
    .where(eq(schema.leads.id, leadId));
  await addActivity({
    leadId,
    customerId: lead.customerId,
    staffId,
    kind: "status",
    body: `Status: ${LEAD_STATUS_LABEL[lead.status as LeadStatus] ?? lead.status} → ${LEAD_STATUS_LABEL[status]}${extra?.lostReason ? ` (${extra.lostReason})` : ""}`,
  });
}

/** Moves a lead forward only (never backwards), used by automatic events such as payments. */
export async function advanceLead(leadId: number | null | undefined, status: LeadStatus) {
  if (!leadId) return;
  const order = ["new", "contacted", "qualified", "quoted", "deposit_paid", "confirmed", "traveling", "completed"];
  const [lead] = await db.select({ status: schema.leads.status }).from(schema.leads).where(eq(schema.leads.id, leadId));
  if (!lead) return;
  const cur = order.indexOf(lead.status);
  if (cur === -1 || order.indexOf(status) > cur) await setLeadStatus(leadId, status, null);
}

export async function leadCountsByStatus() {
  return db
    .select({ status: schema.leads.status, n: sql<number>`count(*)::int` })
    .from(schema.leads)
    .groupBy(schema.leads.status);
}
