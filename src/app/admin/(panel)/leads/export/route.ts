import { desc, eq } from "drizzle-orm";
import { db, schema } from "@/lib/db";
import { getStaff } from "@/lib/auth";
import { can } from "@/lib/rbac";
import { sourceLabel } from "@/lib/crm";

const esc = (v: unknown) => {
  const s = v == null ? "" : String(v);
  // Prevent CSV formula injection in spreadsheet apps.
  const safe = /^[=+\-@]/.test(s) ? `'${s}` : s;
  return `"${safe.replace(/"/g, '""')}"`;
};

export async function GET() {
  const me = await getStaff();
  if (!me || !can(me.role, "leads.view")) return new Response("Forbidden", { status: 403 });
  const rows = await db.select({ l: schema.leads, c: schema.customers }).from(schema.leads).innerJoin(schema.customers, eq(schema.customers.id, schema.leads.customerId)).orderBy(desc(schema.leads.createdAt)).limit(10000);
  const head = ["ref", "created_at", "status", "type", "first_name", "last_name", "email", "phone", "destinations", "start_date", "days", "adults", "children", "budget", "source", "utm_source", "utm_medium", "utm_campaign", "gclid"];
  const lines = rows.map(({ l, c }) => [l.ref, l.createdAt.toISOString(), l.status, l.type, c.firstName, c.lastName, c.email, c.phone, l.destinations.join("|"), l.startDate, l.durationDays, l.adults, l.children, l.budget, sourceLabel(l.attribution), l.attribution?.utm_source, l.attribution?.utm_medium, l.attribution?.utm_campaign, l.attribution?.gclid].map(esc).join(","));
  return new Response([head.join(","), ...lines].join("\n"), { headers: { "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": `attachment; filename="leads-${new Date().toISOString().slice(0, 10)}.csv"` } });
}
