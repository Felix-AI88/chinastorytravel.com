import Link from "next/link";
import { notFound } from "next/navigation";
import { asc, eq } from "drizzle-orm";
import { db, schema } from "@/lib/db";
import { requireStaff } from "@/lib/auth";
import { AdminTitle, Badge, Card, Notice } from "@/components/admin/ui";
import { formatItinerary, formatQuoteLines, quoteUrl } from "@/lib/quotes";
import { depositFor } from "@/lib/pricing";
import { usdCents } from "@/lib/utils";
import { loadTourItinerary, saveQuote, sendQuote, setQuoteStatus } from "../actions";

export default async function QuoteEditor({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ err?: string }> }) {
  await requireStaff("quotes.edit");
  const [{ id }, sp] = await Promise.all([params, searchParams]);
  const [row] = await db.select({ q: schema.quotes, c: schema.customers }).from(schema.quotes).innerJoin(schema.customers, eq(schema.customers.id, schema.quotes.customerId)).where(eq(schema.quotes.id, Number(id)));
  if (!row) notFound();
  const { q, c } = row;
  const [tours, [booking]] = await Promise.all([
    db.select({ id: schema.tours.id, title: schema.tours.title }).from(schema.tours).orderBy(asc(schema.tours.durationDays)),
    db.select().from(schema.bookings).where(eq(schema.bookings.quoteId, q.id)),
  ]);
  const locked = q.status === "accepted";
  const url = await quoteUrl(q);
  return (
    <>
      <AdminTitle
        title={q.title}
        sub={<>Quote <span className="font-mono">{q.ref}</span> for {c.firstName} {c.lastName}{q.leadId && <> · <Link className="link" href={`/admin/leads/${q.leadId}`}>lead</Link></>} · <Badge value={q.status} /></>}
        actions={<a className="btn-outline !py-2" href={url} target="_blank" rel="noreferrer">Preview traveler view</a>}
      />
      {sp.err === "zero" && <Notice tone="error">Add priced lines before sending.</Notice>}
      {sp.err === "locked" && <Notice tone="error">Accepted quotes are locked. Adjust the booking instead.</Notice>}
      {q.aiGenerated && q.status !== "sent" && <Notice tone="warn">This quote was drafted by AI. Check every price, date and inclusion before sending.</Notice>}
      {booking && <Notice tone="ok">Accepted → booking <Link className="link" href={`/admin/bookings/${booking.id}`}>{booking.ref}</Link>.</Notice>}

      <div className="grid gap-6 xl:grid-cols-[1fr_320px]">
        <Card>
          <form action={saveQuote} className="space-y-4">
            <input type="hidden" name="id" value={q.id} />
            <fieldset disabled={locked} className="space-y-4">
              <label className="block"><span className="label">Title</span><input name="title" defaultValue={q.title} className="field" /></label>
              <div className="grid gap-4 sm:grid-cols-4">
                <label><span className="label">Start date</span><input type="date" name="startDate" defaultValue={q.startDate ?? ""} className="field" /></label>
                <label><span className="label">Travelers</span><input type="number" min={1} name="travelers" defaultValue={q.travelers} className="field" /></label>
                <label><span className="label">Deposit %</span><input type="number" min={0} max={100} name="depositPercent" defaultValue={q.depositPercent} className="field" /></label>
                <label><span className="label">Valid until</span><input type="date" name="validUntil" defaultValue={q.validUntil ?? ""} className="field" /></label>
              </div>
              <label className="block"><span className="label">Price lines — one per row: <code>Label | qty | unit price USD</code></span>
                <textarea name="lines" rows={6} defaultValue={formatQuoteLines(q.lines)} className="field font-mono text-[13px]" />
              </label>
              <label className="block"><span className="label">Itinerary — one block per day, separated by a blank line. First line is the title.</span>
                <textarea name="itinerary" rows={14} defaultValue={formatItinerary(q.itinerary)} className="field text-[13px]" />
              </label>
              <label className="block"><span className="label">Notes shown to the traveler (inclusions, hotel names, conditions)</span>
                <textarea name="notes" rows={5} defaultValue={q.notes ?? ""} className="field" />
              </label>
              <button className="btn-primary">Save draft</button>
            </fieldset>
          </form>
        </Card>
        <div className="space-y-6">
          <Card title="Summary">
            <dl className="space-y-1 text-[14px]">
              {q.lines.map((l, i) => <div key={i} className="flex justify-between gap-2"><dt>{l.label} × {l.qty}</dt><dd>{usdCents(Math.round(l.qty * l.unitUsd * 100))}</dd></div>)}
              <div className="flex justify-between border-t border-line pt-2 font-semibold"><dt>Total</dt><dd>{usdCents(q.totalUsd)}</dd></div>
              <div className="flex justify-between text-stone"><dt>Deposit {q.depositPercent}%</dt><dd>{usdCents(depositFor(q.totalUsd, q.depositPercent))}</dd></div>
            </dl>
          </Card>
          {!locked && (
            <Card title="Send">
              <form action={sendQuote}><input type="hidden" name="id" value={q.id} /><button className="btn-primary w-full">{q.status === "sent" ? "Re-send to traveler" : "Send to traveler"}</button></form>
              <p className="mt-2 text-[12px] text-stone">Emails {c.email} a private link where they can review and accept the quote, then pay the deposit online. Save your edits first.</p>
              <form action={setQuoteStatus} className="mt-4 flex gap-2"><input type="hidden" name="id" value={q.id} />
                <button name="status" value="declined" className="btn-outline !py-1.5 text-[13px]">Mark declined</button>
                <button name="status" value="expired" className="btn-outline !py-1.5 text-[13px]">Mark expired</button>
              </form>
            </Card>
          )}
          {!locked && (
            <Card title="Replace itinerary from a tour">
              <form action={loadTourItinerary} className="space-y-2"><input type="hidden" name="id" value={q.id} />
                <select name="tourId" defaultValue={q.tourId ?? ""} className="field">{tours.map((t) => <option key={t.id} value={t.id}>{t.title}</option>)}</select>
                <button className="btn-outline w-full !py-2">Load itinerary</button>
              </form>
            </Card>
          )}
        </div>
      </div>
    </>
  );
}
