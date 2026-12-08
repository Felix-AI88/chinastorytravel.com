import "server-only";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { SignJWT, jwtVerify } from "jose";
import bcrypt from "bcryptjs";
import { and, eq, gt, isNull } from "drizzle-orm";
import { db, schema } from "./db";
import { can, type Permission } from "./rbac";
import { randomToken, sha256 } from "./utils";

const STAFF_COOKIE = "cst_admin";
const CUSTOMER_COOKIE = "cst_traveler";

function secret() {
  const s = process.env.AUTH_SECRET;
  if (!s || s.length < 32) throw new Error("AUTH_SECRET must be set (32+ chars)");
  return new TextEncoder().encode(s);
}

async function sign(payload: Record<string, unknown>, ttl: string) {
  return new SignJWT(payload).setProtectedHeader({ alg: "HS256" }).setIssuedAt().setExpirationTime(ttl).sign(secret());
}
async function verify<T>(token: string | undefined): Promise<T | null> {
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, secret());
    return payload as T;
  } catch {
    return null;
  }
}

const cookieOpts = (maxAge: number) => ({
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax" as const,
  path: "/",
  maxAge,
});

/* ------------------------------ Staff ------------------------------ */

export type StaffSession = { id: number; email: string; name: string; role: string };

export async function staffLogin(email: string, password: string) {
  const [u] = await db.select().from(schema.staffUsers).where(eq(schema.staffUsers.email, email.toLowerCase().trim()));
  // Always run bcrypt to keep timing similar for unknown users.
  const ok = await bcrypt.compare(password, u?.passwordHash ?? "$2a$12$invalidinvalidinvalidinvalidinvalidinvalidinvalidinv");
  if (!u || !ok || !u.active) return null;
  await db.update(schema.staffUsers).set({ lastLoginAt: new Date() }).where(eq(schema.staffUsers.id, u.id));
  const token = await sign({ id: u.id, email: u.email, name: u.name, role: u.role }, "12h");
  (await cookies()).set(STAFF_COOKIE, token, cookieOpts(12 * 3600));
  return u;
}

export async function staffLogout() {
  (await cookies()).delete(STAFF_COOKIE);
}

export async function getStaff(): Promise<StaffSession | null> {
  const s = await verify<StaffSession>((await cookies()).get(STAFF_COOKIE)?.value);
  if (!s) return null;
  // Re-check the account is still active and use the current role (role changes apply immediately).
  const [u] = await db.select().from(schema.staffUsers).where(eq(schema.staffUsers.id, s.id));
  if (!u || !u.active) return null;
  return { id: u.id, email: u.email, name: u.name, role: u.role };
}

/** Use at the top of every admin page / server action. */
export async function requireStaff(perm?: Permission): Promise<StaffSession> {
  const s = await getStaff();
  if (!s) redirect("/admin/login");
  if (perm && !can(s.role, perm)) redirect("/admin?denied=" + perm);
  return s;
}

export async function audit(staffId: number | null, action: string, entity: string, entityId?: string | number, detail?: Record<string, unknown>) {
  await db.insert(schema.auditLog).values({ staffId, action, entity, entityId: entityId?.toString(), detail });
}

/* ---------------------------- Travelers ---------------------------- */

export type TravelerSession = { email: string };

/** Creates a single-use, 30-minute sign-in link token. Returns the raw token (only ever emailed). */
export async function createTravelerLoginToken(email: string) {
  const token = randomToken(32);
  await db.insert(schema.customerTokens).values({
    email: email.toLowerCase().trim(),
    tokenHash: sha256(token),
    expiresAt: new Date(Date.now() + 30 * 60 * 1000),
  });
  return token;
}

export async function consumeTravelerLoginToken(token: string) {
  const [row] = await db
    .select()
    .from(schema.customerTokens)
    .where(and(eq(schema.customerTokens.tokenHash, sha256(token)), isNull(schema.customerTokens.usedAt), gt(schema.customerTokens.expiresAt, new Date())));
  if (!row) return null;
  await db.update(schema.customerTokens).set({ usedAt: new Date() }).where(eq(schema.customerTokens.id, row.id));
  const jwt = await sign({ email: row.email }, "7d");
  (await cookies()).set(CUSTOMER_COOKIE, jwt, cookieOpts(7 * 86400));
  return row.email;
}

export async function getTraveler() {
  return verify<TravelerSession>((await cookies()).get(CUSTOMER_COOKIE)?.value);
}
export async function travelerLogout() {
  (await cookies()).delete(CUSTOMER_COOKIE);
}
