import Link from "next/link";
import { desc, eq } from "drizzle-orm";
import { db, schema } from "@/lib/db";
import { requireStaff } from "@/lib/auth";
import { AdminTitle, Badge, Empty, Pager } from "@/components/admin/ui";
import { fmtDate, fmtDateTime, usdCents } from "@/lib/utils";

const PER = 50;
export default async function Quotes({ searchParams }: { searchParams: Promise<{ status?: string; page?: string }> }) {
  await requireStaff("quotes.edit");
  const sp = await searchParams;
  const page = Math.max(1, Number(sp.page) || 1);
  const rows = await db
    .select({ q: schema.quotes, c: schema.customers })
    .from(schema.quotes)
    .innerJoin(schema.customers, eq(schema.customers.id, schema.quotes.customerId))
    .where(sp.status ? eq(schema.quotes.status, sp.status) : undefined)
    .orderBy(desc(schema.quotes.updatedAt))
    .limit(PER + 1)
    .offset((page - 1) * PER);
  return (
    <>
      <AdminTitle title="Quotes" sub="Create quotes from a lead. Travelers accept online and pay the deposit." />
      <div className="mb-4 flex flex-wrap gap-2 text-[14px]">
        {["", "draft", "pending_review", "sent", "accepted", "declined", "expired"].map((s) => (
          <Link key={s} href={s ? `/admin/quotes?status=${s}` : "/admin/quotes"} className="chip" data-active={(sp.status ?? "") === s}>{s ? s.replace("_", " ") : "All"}</Link>
        ))}
      </div>
      <div className="adm-card overflow-x-auto">
        <table className="adm-table">
          <thead><tr><th>Ref</th><th>Customer</th><th>Trip</th><th>Start</th><th>Total</th><th>Status</th><th>Updated</th></tr></thead>
          <tbody>
            {rows.slice(0, PER).map(({ q, c }) => (
              <tr key={q.id}>
                <td><Link className="link font-mono" href={`/admin/quotes/${q.id}`}>{q.ref}</Link>{q.aiGenerated && <span className="ml-1 text-[11px] text-stone">AI</span>}</td>
                <td>{c.firstName} {c.lastName}<div className="text-[12px] text-stone">{c.email}</div></td>
                <td>{q.title}</td>
                <td>{fmtDate(q.startDate)}</td>
                <td>{usdCents(q.totalUsd)}</td>
                <td><Badge value={q.status} /></td>
                <td className="text-[13px]">{fmtDateTime(q.updatedAt)}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {!rows.length && <Empty>No quotes. Open a lead and click “Create quote”.</Empty>}
      </div>
      <Pager page={page} hasMore={rows.length > PER} base={`/admin/quotes${sp.status ? `?status=${sp.status}` : ""}`} />
    </>
  );
}
