import { NextResponse } from "next/server";
import { and, desc, eq, isNull } from "drizzle-orm";
import { z } from "zod";
import { db, schema } from "@/lib/db";
import { rateLimit } from "@/lib/protect";

const body = z.object({ email: z.string().trim().toLowerCase().email().max(200), data: z.record(z.string(), z.unknown()) });

/** Saves an unfinished tailor-made request so we can send ONE gentle reminder (see /api/cron). */
export async function POST(req: Request) {
  if (!(await rateLimit("draft", 20, 600))) return NextResponse.json({ ok: false }, { status: 429 });
  const p = body.safeParse(await req.json().catch(() => ({})));
  if (!p.success) return NextResponse.json({ ok: false }, { status: 400 });
  const json = JSON.stringify(p.data.data);
  if (json.length > 20_000) return NextResponse.json({ ok: false }, { status: 413 });
  const [existing] = await db
    .select()
    .from(schema.inquiryDrafts)
    .where(and(eq(schema.inquiryDrafts.email, p.data.email), isNull(schema.inquiryDrafts.completedAt)))
    .orderBy(desc(schema.inquiryDrafts.createdAt))
    .limit(1);
  if (existing) await db.update(schema.inquiryDrafts).set({ data: p.data.data, updatedAt: new Date() }).where(eq(schema.inquiryDrafts.id, existing.id));
  else await db.insert(schema.inquiryDrafts).values({ email: p.data.email, data: p.data.data });
  return NextResponse.json({ ok: true });
}
