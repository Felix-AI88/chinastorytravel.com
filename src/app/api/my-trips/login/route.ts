import { NextResponse } from "next/server";
import { z } from "zod";
import { eq } from "drizzle-orm";
import { db, schema } from "@/lib/db";
import { rateLimit } from "@/lib/protect";
import { createTravelerLoginToken } from "@/lib/auth";
import { isEmailConfigured, sendEmail } from "@/lib/email";
import { publicOrigin } from "@/lib/origin";

export async function POST(req: Request) {
  if (!(await rateLimit("mytrips", 5, 900))) return NextResponse.json({ error: "Too many requests. Try again later." }, { status: 429 });
  const p = z.object({ email: z.string().trim().toLowerCase().email() }).safeParse(await req.json().catch(() => ({})));
  if (!p.success) return NextResponse.json({ error: "Please enter a valid email." }, { status: 400 });
  const [c] = await db.select({ id: schema.customers.id }).from(schema.customers).where(eq(schema.customers.email, p.data.email));
  let devLink: string | undefined;
  // Same response whether or not the email exists (no account enumeration).
  if (c) {
    const token = await createTravelerLoginToken(p.data.email);
    const url = `${await publicOrigin(req)}/api/my-trips/verify?token=${token}`;
    await sendEmail({
      to: p.data.email,
      template: "traveler_login",
      subject: "Your sign-in link",
      heading: "Sign in to My Trips",
      paragraphs: ["Click the button below to view your trips. This link works once and expires in 30 minutes.", "If you didn't request this, you can ignore this email."],
      cta: { label: "View my trips", url },
    });
    if (!isEmailConfigured() && process.env.NODE_ENV !== "production") devLink = url;
  }
  return NextResponse.json({ ok: true, devLink });
}
