import { asc, eq } from "drizzle-orm";
import { notFound } from "next/navigation";
import { db, schema } from "@/lib/db";
import { requireStaff } from "@/lib/auth";
import { AdminTitle, Card } from "@/components/admin/ui";
import { createQuote } from "../actions";

export default async function NewQuote({ searchParams }: { searchParams: Promise<{ lead?: string }> }) {
  await requireStaff("quotes.edit");
  const { lead: leadId } = await searchParams;
  const [row] = leadId ? await db.select({ l: schema.leads, c: schema.customers }).from(schema.leads).innerJoin(schema.customers, eq(schema.customers.id, schema.leads.customerId)).where(eq(schema.leads.id, Number(leadId))) : [];
  if (!row) notFound();
  const tours = await db.select({ id: schema.tours.id, title: schema.tours.title, days: schema.tours.durationDays }).from(schema.tours).orderBy(asc(schema.tours.durationDays));
  return (
    <>
      <AdminTitle title="New quote" sub={`For ${row.c.firstName} ${row.c.lastName} · lead ${row.l.ref}`} />
      <Card className="max-w-xl">
        <form action={createQuote} className="space-y-4">
          <input type="hidden" name="leadId" value={row.l.id} />
          <label className="block"><span className="label">Start from tour</span>
            <select name="tourId" defaultValue={row.l.tourId ?? ""} className="field">
              <option value="">Blank tailor-made quote</option>
              {tours.map((t) => <option key={t.id} value={t.id}>{t.title} ({t.days} days)</option>)}
            </select>
          </label>
          <p className="text-[13px] text-stone">The itinerary and per-person price are copied from the tour so you can edit them. Nothing is sent until you click “Send to traveler”.</p>
          <button className="btn-primary">Create draft</button>
        </form>
      </Card>
    </>
  );
}
