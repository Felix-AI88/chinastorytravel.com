import { NextResponse } from "next/server";
import { loadBookingForTraveler } from "@/lib/booking-access";
import { startPayment } from "@/lib/booking";
import { rateLimit } from "@/lib/protect";
import { publicOrigin } from "@/lib/origin";
import type { ProviderId } from "@/lib/payments";

export async function POST(req: Request) {
  const origin = await publicOrigin(req);
  const fd = await req.formData();
  const ref = String(fd.get("ref") ?? "");
  const t = String(fd.get("t") ?? "");
  const provider = String(fd.get("provider") ?? "") as ProviderId;
  const back = (msg: string) => NextResponse.redirect(`${origin}/checkout/${encodeURIComponent(ref)}?t=${encodeURIComponent(t)}&error=${encodeURIComponent(msg)}`, 303);
  if (!(await rateLimit("pay", 10, 600))) return back("Too many attempts. Please wait a few minutes.");
  const row = await loadBookingForTraveler(ref, t);
  if (!row) return NextResponse.json({ error: "Not found" }, { status: 404 });
  try {
    const url = await startPayment(row.b, provider, origin);
    return NextResponse.redirect(url, 303);
  } catch (e) {
    console.error("payment start failed", e);
    return back(e instanceof Error ? e.message : "Could not start payment.");
  }
}
