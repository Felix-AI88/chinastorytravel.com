import Link from "next/link";
import { and, desc, eq, ilike, or, sql, type SQL } from "drizzle-orm";
import { db, schema } from "@/lib/db";
import { requireStaff } from "@/lib/auth";
import { AdminTitle, Badge, Empty, Pager } from "@/components/admin/ui";
import { CRM_STAGES, LEAD_STATUS_LABEL, type LeadStatus } from "@/config/site";
import { sourceLabel } from "@/lib/crm";
import { fmtDateTime } from "@/lib/utils";

const PER = 50;

export default async function Leads({ searchParams }: { searchParams: Promise<{ status?: string; type?: string; q?: string; page?: string; campaign?: string }> }) {
  await requireStaff("leads.view");
  const sp = await searchParams;
  const page = Math.max(1, Number(sp.page) || 1);
  const where: SQL[] = [];
  if (sp.status) where.push(eq(schema.leads.status, sp.status));
  if (sp.type) where.push(eq(schema.leads.type, sp.type));
  if (sp.campaign) where.push(sql`${schema.leads.attribution}->>'utm_campaign' = ${sp.campaign}`);
  if (sp.q) {
    const q = `%${sp.q}%`;
    where.push(or(ilike(schema.customers.email, q), ilike(schema.customers.firstName, q), ilike(schema.customers.lastName, q), ilike(schema.leads.ref, q))!);
  }
  const rows = await db
    .select({ l: schema.leads, c: schema.customers, staff: schema.staffUsers.name, tour: schema.tours.title })
    .from(schema.leads)
    .innerJoin(schema.customers, eq(schema.customers.id, schema.leads.customerId))
    .leftJoin(schema.staffUsers, eq(schema.staffUsers.id, schema.leads.assignedTo))
    .leftJoin(schema.tours, eq(schema.tours.id, schema.leads.tourId))
    .where(where.length ? and(...where) : undefined)
    .orderBy(desc(schema.leads.createdAt))
    .limit(PER + 1)
    .offset((page - 1) * PER);
  const qs = new URLSearchParams(Object.entries(sp).filter(([k, v]) => v && k !== "page") as [string, string][]).toString();

  return (
    <>
      <AdminTitle title="Leads" sub="Every inquiry, tailor-made request, booking request and advisor call." />
      <form className="mb-4 flex flex-wrap gap-2">
        <input name="q" defaultValue={sp.q} placeholder="Search name, email, ref…" className="field !w-64 !py-2" />
        <select name="status" defaultValue={sp.status ?? ""} className="field !w-44 !py-2">
          <option value="">All statuses</option>
          {[...CRM_STAGES, "lost", "cancelled"].map((s) => <option key={s} value={s}>{LEAD_STATUS_LABEL[s as LeadStatus]}</option>)}
        </select>
        <select name="type" defaultValue={sp.type ?? ""} className="field !w-44 !py-2">
          <option value="">All types</option>
          {["quote", "tailor_made", "tour_inquiry", "booking", "consultation", "landing_page", "contact"].map((t) => <option key={t} value={t}>{t.replace("_", " ")}</option>)}
        </select>
        <button className="btn-primary !py-2">Filter</button>
        <a href="/admin/leads/export" className="btn-outline !py-2">Export CSV</a>
      </form>
      <div className="adm-card overflow-x-auto">
        <table className="adm-table">
          <thead><tr><th>Ref</th><th>Customer</th><th>Type</th><th>Trip</th><th>Source</th><th>Owner</th><th>Status</th><th>Created</th></tr></thead>
          <tbody>
            {rows.slice(0, PER).map(({ l, c, staff, tour }) => (
              <tr key={l.id}>
                <td><Link className="link font-mono" href={`/admin/leads/${l.id}`}>{l.ref}</Link></td>
                <td>{c.firstName} {c.lastName}<div className="text-[12px] text-stone">{c.email}</div></td>
                <td className="capitalize">{l.type.replace("_", " ")}</td>
                <td className="max-w-[220px]">{tour ?? (l.destinations.join(", ") || "—")}<div className="text-[12px] text-stone">{[l.startDate, l.durationDays && `${l.durationDays}d`, l.adults && `${l.adults}A${l.children ? `+${l.children}C` : ""}`].filter(Boolean).join(" · ")}</div></td>
                <td className="text-[13px]">{sourceLabel(l.attribution)}{l.attribution?.utm_campaign && <div className="text-[12px] text-stone">{l.attribution.utm_campaign}</div>}</td>
                <td>{staff ?? <span className="text-stone">Unassigned</span>}</td>
                <td><Badge value={l.status} label={LEAD_STATUS_LABEL[l.status as LeadStatus]} /></td>
                <td className="text-[13px] whitespace-nowrap">{fmtDateTime(l.createdAt)}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {!rows.length && <Empty>No leads match.</Empty>}
      </div>
      <Pager page={page} hasMore={rows.length > PER} base={`/admin/leads${qs ? `?${qs}` : ""}`} />
    </>
  );
}
