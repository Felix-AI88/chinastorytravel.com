import { NextResponse } from "next/server";
import { z } from "zod";
import { rateLimit } from "@/lib/protect";
import { findCoupon } from "@/lib/coupons";
import { couponProblem } from "@/lib/pricing";

export async function POST(req: Request) {
  if (!(await rateLimit("coupon", 20, 600))) return NextResponse.json({ error: "Too many attempts." }, { status: 429 });
  const p = z.object({ code: z.string().trim().min(1).max(40) }).safeParse(await req.json().catch(() => ({})));
  if (!p.success) return NextResponse.json({ error: "Enter a code" }, { status: 400 });
  const c = await findCoupon(p.data.code);
  const problem = couponProblem(c, Number.MAX_SAFE_INTEGER);
  if (!c || problem) return NextResponse.json({ error: problem ?? "This code is not valid." }, { status: 404 });
  return NextResponse.json({ coupon: c });
}
