import { NextResponse } from "next/server";
import { and, eq } from "drizzle-orm";
import { z } from "zod";
import { db, schema } from "@/lib/db";
import { rateLimit, spamCheck } from "@/lib/protect";
import { notifyStaff } from "@/lib/email";

const body = z.object({
  bookingRef: z.string().trim().toUpperCase().max(20),
  email: z.string().trim().toLowerCase().email(),
  customerName: z.string().trim().min(1).max(60),
  location: z.string().trim().max(60).optional(),
  rating: z.number().int().min(1).max(5),
  travelMonth: z.string().max(7).optional(),
  title: z.string().trim().min(3).max(120),
  body: z.string().trim().min(30, "Please write at least a few sentences.").max(4000),
  company_website: z.string().optional(),
  startedAt: z.number().optional(),
});

/** Reviews are only accepted against a real booking (ref + email) and always go to moderation. */
export async function POST(req: Request) {
  if (!(await rateLimit("review", 5, 3600))) return NextResponse.json({ error: "Too many requests." }, { status: 429 });
  const p = body.safeParse(await req.json().catch(() => ({})));
  if (!p.success) return NextResponse.json({ error: p.error.issues[0]?.message ?? "Invalid input" }, { status: 400 });
  const spam = await spamCheck({ honeypot: p.data.company_website, startedAt: p.data.startedAt });
  if (spam) return NextResponse.json({ error: spam }, { status: 400 });
  const [row] = await db
    .select({ b: schema.bookings, email: schema.customers.email })
    .from(schema.bookings)
    .innerJoin(schema.customers, eq(schema.customers.id, schema.bookings.customerId))
    .where(and(eq(schema.bookings.ref, p.data.bookingRef), eq(schema.customers.email, p.data.email)));
  if (!row) return NextResponse.json({ error: "We couldn't match that booking reference and email. Please check and try again." }, { status: 400 });
  const traveled = ["traveling", "completed", "paid_in_full", "confirmed"].includes(row.b.status);
  await db.insert(schema.reviews).values({
    customerName: p.data.customerName,
    location: p.data.location,
    tourId: row.b.tourId,
    bookingId: row.b.id,
    rating: p.data.rating,
    title: p.data.title,
    body: p.data.body,
    travelMonth: p.data.travelMonth,
    verified: traveled,
    status: "pending",
  });
  await notifyStaff("New review awaiting moderation", [`${p.data.customerName}: ${p.data.title} (${p.data.rating}/5) — ${row.b.ref}`], "/admin/reviews");
  return NextResponse.json({ ok: true });
}
