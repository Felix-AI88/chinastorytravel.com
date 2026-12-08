import { NextResponse } from "next/server";
import { consumeTravelerLoginToken } from "@/lib/auth";
import { publicOrigin } from "@/lib/origin";

export async function GET(req: Request) {
  const origin = await publicOrigin(req);
  const token = new URL(req.url).searchParams.get("token") ?? "";
  const email = token ? await consumeTravelerLoginToken(token) : null;
  return NextResponse.redirect(`${origin}/my-trips${email ? "" : "?error=expired"}`, 303);
}
