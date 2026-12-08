import { NextResponse } from "next/server";
import { travelerLogout } from "@/lib/auth";
import { publicOrigin } from "@/lib/origin";

export async function POST(req: Request) {
  await travelerLogout();
  return NextResponse.redirect(`${await publicOrigin(req)}/my-trips`, 303);
}
