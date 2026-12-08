import Link from "next/link";
import { notFound } from "next/navigation";
import { desc, eq } from "drizzle-orm";
import { db, schema } from "@/lib/db";
import { requireStaff } from "@/lib/auth";
import { can } from "@/lib/rbac";
import { AdminTitle, Badge, Card, Notice } from "@/components/admin/ui";
import { CRM_STAGES, LEAD_STATUS_LABEL, type LeadStatus } from "@/config/site";
import { sourceLabel } from "@/lib/crm";
import { aiConfigured } from "@/lib/ai";
import { fmtDate, fmtDateTime, usdCents } from "@/lib/utils";
import { addLeadNote, deleteLead, draftWithAi, emailLeadCustomer, updateLead } from "../actions";

export default async function LeadDetail({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ err?: string }> }) {
  const me = await requireStaff("leads.view");
  const [{ id: idStr }, sp] = await Promise.all([params, searchParams]);
  const id = Number(idStr);
  if (!Number.isInteger(id)) notFound();
  const [row] = await db
    .select({ l: schema.leads, c: schema.customers, tour: schema.tours })
    .from(schema.leads)
    .innerJoin(schema.customers, eq(schema.customers.id, schema.leads.customerId))
    .leftJoin(schema.tours, eq(schema.tours.id, schema.leads.tourId))
    .where(eq(schema.leads.id, id));
  if (!row) notFound();
  const { l, c, tour } = row;
  const [activities, staff, quotes, bookings, aiTasks, otherLeads] = await Promise.all([
    db.select({ a: schema.leadActivities, who: schema.staffUsers.name }).from(schema.leadActivities).leftJoin(schema.staffUsers, eq(schema.staffUsers.id, schema.leadActivities.staffId)).where(eq(schema.leadActivities.leadId, id)).orderBy(desc(schema.leadActivities.createdAt)),
    db.select({ id: schema.staffUsers.id, name: schema.staffUsers.name }).from(schema.staffUsers).where(eq(schema.staffUsers.active, true)),
    db.select().from(schema.quotes).where(eq(schema.quotes.leadId, id)).orderBy(desc(schema.quotes.createdAt)),
    db.select().from(schema.bookings).where(eq(schema.bookings.leadId, id)).orderBy(desc(schema.bookings.createdAt)),
    db.select().from(schema.aiTasks).where(eq(schema.aiTasks.leadId, id)).orderBy(desc(schema.aiTasks.createdAt)),
    db.select().from(schema.leads).where(eq(schema.leads.customerId, c.id)).orderBy(desc(schema.leads.createdAt)),
  ]);
  const edit = can(me.role, "leads.edit");
  const a = l.attribution ?? {};
  const facts: [string, React.ReactNode][] = [
    ["Type", <span key="t" className="capitalize">{l.type.replace("_", " ")}</span>],
    ["Tour", tour ? <Link key="tour" className="link" href={`/china-tours/${tour.slug}`} target="_blank">{tour.title}</Link> : "—"],
    ["Destinations", l.destinations.join(", ") || "—"],
    ["Start date", l.startDate ? `${fmtDate(l.startDate)}${l.dateFlexibility ? ` (${l.dateFlexibility})` : ""}` : l.dateFlexibility ?? "—"],
    ["Length", l.durationDays ? `${l.durationDays} days` : "—"],
    ["Travelers", l.adults != null ? `${l.adults} adults${l.children ? `, ${l.children} children` : ""}` : "—"],
    ["Budget", l.budget ?? "—"],
    ["Hotel level", l.hotelLevel ?? "—"],
    ["Interests", l.interests.join(", ") || "—"],
    ["Preferred contact", l.preferredContact ?? "—"],
    ["Call time", l.consultationTime ?? "—"],
    ["Page", l.pageUrl ?? "—"],
  ];

  return (
    <>
      <AdminTitle
        title={`${c.firstName} ${c.lastName}`.trim() || c.email}
        sub={<>Lead <span className="font-mono">{l.ref}</span> · created {fmtDateTime(l.createdAt)} · <Badge value={l.status} label={LEAD_STATUS_LABEL[l.status as LeadStatus]} /></>}
        actions={edit && <Link className="btn-primary !py-2" href={`/admin/quotes/new?lead=${l.id}`}>Create quote</Link>}
      />
      {sp.err && <Notice tone="error">{sp.err === "has_booking" ? "This lead has bookings and cannot be deleted." : "This lead has quotes and cannot be deleted."}</Notice>}
      <div className="grid gap-6 xl:grid-cols-[1fr_380px]">
        <div className="space-y-6">
          <Card title="Request">
            <dl className="grid gap-x-6 gap-y-2 text-[14px] sm:grid-cols-2">
              {facts.map(([k, v]) => (<div key={k} className="flex gap-2"><dt className="w-36 shrink-0 text-stone">{k}</dt><dd className="min-w-0 break-words">{v}</dd></div>))}
            </dl>
            {l.message && <div className="mt-4 whitespace-pre-wrap rounded bg-rice p-3 text-[14px]">{l.message}</div>}
          </Card>

          {edit && (
            <Card title="Log activity">
              <form action={addLeadNote} className="space-y-2">
                <input type="hidden" name="id" value={l.id} />
                <div className="flex gap-2">
                  <select name="kind" className="field !w-40 !py-2"><option value="note">Internal note</option><option value="call">Phone call</option><option value="whatsapp">WhatsApp</option><option value="email">Email (sent elsewhere)</option><option value="meeting">Video meeting</option></select>
                </div>
                <textarea name="body" required rows={3} className="field" placeholder="What happened / next step…" />
                <button className="btn-primary !py-2">Save</button>
              </form>
            </Card>
          )}

          <Card title="Timeline">
            <ol className="space-y-3 text-[14px]">
              {activities.map(({ a: act, who }) => (
                <li key={act.id} className="border-l-2 border-line pl-3">
                  <p className="text-[12px] text-stone">{fmtDateTime(act.createdAt)} · <span className="capitalize">{act.kind}</span>{who ? ` · ${who}` : ""}</p>
                  <p className="whitespace-pre-wrap">{act.body}</p>
                </li>
              ))}
              {!activities.length && <li className="text-stone">No activity yet.</li>}
            </ol>
          </Card>

          <Card title="AI drafts (human review required)">
            {!aiConfigured() && <Notice tone="info">AI is not configured (ANTHROPIC_API_KEY). Requests are recorded as &quot;not configured&quot; and nothing is generated.</Notice>}
            {can(me.role, "ai.use") && (
              <form action={draftWithAi} className="mb-4 flex flex-wrap gap-2">
                <input type="hidden" name="id" value={l.id} />
                {[["sales_email", "First-reply email"], ["itinerary", "Itinerary"], ["quote", "Preliminary quote"], ["follow_up", "Follow-up email"]].map(([k, label]) => (
                  <button key={k} name="kind" value={k} className="btn-outline !py-1.5 text-[13px]">Draft {label}</button>
                ))}
              </form>
            )}
            <ul className="space-y-3">
              {aiTasks.map((t) => (
                <li key={t.id} className="rounded border border-line p-3 text-[14px]">
                  <p className="flex items-center justify-between"><span className="font-semibold capitalize">{t.kind.replace("_", " ")}</span><Badge value={t.status} /></p>
                  {t.output && <pre className="mt-2 max-h-64 overflow-auto whitespace-pre-wrap font-sans text-[13px]">{t.output}</pre>}
                  {t.error && <p className="mt-2 text-danger text-[13px]">{t.error}</p>}
                </li>
              ))}
              {!aiTasks.length && <li className="text-[14px] text-stone">No drafts.</li>}
            </ul>
          </Card>
        </div>

        <div className="space-y-6">
          <Card title="Customer">
            <p className="text-[14px]"><a className="link" href={`mailto:${c.email}`}>{c.email}</a></p>
            {c.phone && <p className="text-[14px]">{c.phone} · <a className="link" target="_blank" rel="noreferrer" href={`https://wa.me/${c.phone.replace(/\D/g, "")}`}>WhatsApp</a></p>}
            <p className="text-[14px] text-stone">{[c.state, c.country].filter(Boolean).join(", ")}</p>
            <p className="mt-2 text-[13px] text-stone">Marketing opt-in: {c.marketingOptIn ? "yes" : "no"} · {otherLeads.length} lead(s)</p>
          </Card>

          {edit && (
            <Card title="Pipeline">
              <form action={updateLead} className="space-y-3">
                <input type="hidden" name="id" value={l.id} />
                <label className="block"><span className="label">Stage</span>
                  <select name="status" defaultValue={l.status} className="field">{[...CRM_STAGES, "lost", "cancelled"].map((s) => <option key={s} value={s}>{LEAD_STATUS_LABEL[s as LeadStatus]}</option>)}</select>
                </label>
                <label className="block"><span className="label">Lost / cancel reason</span><input name="lostReason" defaultValue={l.lostReason ?? ""} className="field" placeholder="e.g. price, dates, chose competitor" /></label>
                <label className="block"><span className="label">Assigned advisor</span>
                  <select name="assignedTo" defaultValue={l.assignedTo ?? ""} className="field"><option value="">Unassigned</option>{staff.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}</select>
                </label>
                <label className="block"><span className="label">Estimated value (USD)</span><input name="estimatedValueUsd" type="number" min={0} defaultValue={l.estimatedValueUsd ?? ""} className="field" /></label>
                <button className="btn-primary w-full !py-2">Update</button>
              </form>
            </Card>
          )}

          {edit && (
            <Card title="Email the traveler">
              <form action={emailLeadCustomer} className="space-y-2">
                <input type="hidden" name="id" value={l.id} />
                <input name="subject" required className="field" placeholder="Subject" defaultValue={`Your China trip — ${l.ref}`} />
                <textarea name="body" required rows={6} className="field" placeholder="Message (blank line = new paragraph)" />
                <button className="btn-primary w-full !py-2">Send email</button>
                <p className="text-[12px] text-stone">Sent from the site email address with reply-to set to you. Logged on the timeline.</p>
              </form>
            </Card>
          )}

          <Card title="Quotes & bookings">
            <ul className="space-y-2 text-[14px]">
              {quotes.map((q) => (<li key={`q${q.id}`} className="flex justify-between gap-2"><Link className="link" href={`/admin/quotes/${q.id}`}>{q.ref}</Link><span>{usdCents(q.totalUsd)} <Badge value={q.status} /></span></li>))}
              {bookings.map((b) => (<li key={`b${b.id}`} className="flex justify-between gap-2"><Link className="link" href={`/admin/bookings/${b.id}`}>{b.ref}</Link><span>{usdCents(b.totalCents)} <Badge value={b.status} /></span></li>))}
              {!quotes.length && !bookings.length && <li className="text-stone">None yet.</li>}
            </ul>
          </Card>

          <Card title="Attribution">
            <dl className="space-y-1 text-[13px]">
              <div className="flex gap-2"><dt className="w-28 text-stone">Source</dt><dd>{sourceLabel(a)}</dd></div>
              {(["utm_source", "utm_medium", "utm_campaign", "utm_term", "utm_content", "gclid", "fbclid", "referrer", "landing"] as const).map((k) => a[k] ? (<div key={k} className="flex gap-2"><dt className="w-28 shrink-0 text-stone">{k}</dt><dd className="min-w-0 break-all">{a[k]}</dd></div>) : null)}
              {c.firstTouch && <div className="flex gap-2 pt-2"><dt className="w-28 text-stone">First touch</dt><dd>{sourceLabel(c.firstTouch)}{c.firstTouch.utm_campaign ? ` / ${c.firstTouch.utm_campaign}` : ""}</dd></div>}
            </dl>
          </Card>

          {can(me.role, "staff.manage") && (
            <form action={deleteLead}><input type="hidden" name="id" value={l.id} /><button className="text-[13px] text-danger hover:underline">Delete lead (spam/test only)</button></form>
          )}
        </div>
      </div>
    </>
  );
}
