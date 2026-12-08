import Link from "next/link";
import { and, asc, desc, eq, gte, inArray, lte, sql } from "drizzle-orm";
import { db, schema } from "@/lib/db";
import { requireStaff } from "@/lib/auth";
import { AdminTitle, Badge, Card, Notice, Stat } from "@/components/admin/ui";
import { CRM_STAGES, LEAD_STATUS_LABEL, type LeadStatus } from "@/config/site";
import { providerStatuses } from "@/lib/payments";
import { isEmailConfigured } from "@/lib/email";
import { aiConfigured } from "@/lib/ai";
import { getSiteConfig } from "@/lib/settings";
import { addDays, fmtDate, fmtDateTime, usdCents } from "@/lib/utils";

export default async function Dashboard({ searchParams }: { searchParams: Promise<{ denied?: string }> }) {
  await requireStaff("dashboard.view");
  const { denied } = await searchParams;
  const today = new Date().toISOString().slice(0, 10);
  const weekAgo = new Date(Date.now() - 7 * 86400000);
  const monthStart = new Date(new Date().getFullYear(), new Date().getMonth(), 1);

  const [
    [newLeads],
    stages,
    [pendingBookings],
    [awaitingDeposit],
    [collected],
    balances,
    departures,
    recentLeads,
    [aiPending],
    [reviewsPending],
    [unconfirmedTours],
    providers,
    site,
  ] = await Promise.all([
    db.select({ n: sql<number>`count(*)::int` }).from(schema.leads).where(gte(schema.leads.createdAt, weekAgo)),
    db.select({ status: schema.leads.status, n: sql<number>`count(*)::int` }).from(schema.leads).groupBy(schema.leads.status),
    db.select({ n: sql<number>`count(*)::int` }).from(schema.bookings).where(eq(schema.bookings.status, "pending_review")),
    db.select({ n: sql<number>`count(*)::int`, cents: sql<number>`coalesce(sum(${schema.bookings.depositCents} - ${schema.bookings.paidCents}),0)::int` }).from(schema.bookings).where(eq(schema.bookings.status, "awaiting_deposit")),
    db.select({ cents: sql<number>`coalesce(sum(${schema.payments.amountCents}),0)::int`, test: sql<number>`coalesce(sum(case when ${schema.payments.testMode} then ${schema.payments.amountCents} else 0 end),0)::int` }).from(schema.payments).where(and(eq(schema.payments.status, "succeeded"), gte(schema.payments.paidAt, monthStart))),
    db.select().from(schema.bookings).where(and(inArray(schema.bookings.status, ["deposit_paid", "confirmed", "balance_due"]), lte(schema.bookings.balanceDueDate, addDays(today, 30)))).orderBy(asc(schema.bookings.balanceDueDate)).limit(8),
    db.select().from(schema.bookings).where(and(gte(schema.bookings.startDate, today), lte(schema.bookings.startDate, addDays(today, 45)), inArray(schema.bookings.status, ["deposit_paid", "confirmed", "balance_due", "paid_in_full"]))).orderBy(asc(schema.bookings.startDate)).limit(8),
    db.select({ l: schema.leads, c: schema.customers }).from(schema.leads).innerJoin(schema.customers, eq(schema.customers.id, schema.leads.customerId)).orderBy(desc(schema.leads.createdAt)).limit(8),
    db.select({ n: sql<number>`count(*)::int` }).from(schema.aiTasks).where(eq(schema.aiTasks.status, "pending_review")),
    db.select({ n: sql<number>`count(*)::int` }).from(schema.reviews).where(eq(schema.reviews.status, "pending")),
    db.select({ n: sql<number>`count(*)::int` }).from(schema.tours).where(and(eq(schema.tours.status, "published"), eq(schema.tours.priceConfirmed, false))),
    providerStatuses(),
    getSiteConfig(),
  ]);
  const stageMap = Object.fromEntries(stages.map((s) => [s.status, s.n]));
  const livePayments = providers.filter((p) => p.enabled && p.configured && !p.testMode && p.id !== "bank_transfer");

  return (
    <>
      <AdminTitle title="Dashboard" sub={`Today is ${fmtDate(today)}`} />
      {denied && <Notice tone="error">You don&apos;t have permission for that page ({denied}).</Notice>}

      <div className="mb-6 space-y-2">
        {!isEmailConfigured() && <Notice tone="warn">Email is <b>not configured</b> (RESEND_API_KEY). Emails are logged but not sent (table email_log).</Notice>}
        {livePayments.length === 0 && <Notice tone="warn">No live payment provider is enabled. Online payments run in <b>test mode</b> or are unavailable. Configure Stripe/PayPal/Airwallex once the company&apos;s merchant accounts are approved.</Notice>}
        {unconfirmedTours.n > 0 && <Notice tone="warn">{unconfirmedTours.n} published tour(s) still use <b>sample prices</b>. Confirm prices in the database (tours.price_confirmed).</Notice>}
        {(!site.company.legalName || !site.company.chinaTravelAgencyLicense) && <Notice tone="warn">Company legal name / license number not set — placeholders are shown on the site. Set them in src/config/site.ts or the settings table.</Notice>}
        {!site.legalPagesReviewed && <Notice tone="info">Privacy, Terms and Cancellation pages are marked as <b>draft pending legal review</b>.</Notice>}
        {!aiConfigured() && <Notice tone="info">AI drafting is not configured (ANTHROPIC_API_KEY). The chat widget uses FAQ matching.</Notice>}
      </div>

      <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-6">
        <Stat label="New leads (7 days)" value={newLeads.n} href="/admin/leads" />
        <Stat label="Bookings to confirm" value={pendingBookings.n} href="/admin/bookings?status=pending_review" />
        <Stat label="Awaiting deposit" value={awaitingDeposit.n} hint={usdCents(awaitingDeposit.cents)} href="/admin/bookings?status=awaiting_deposit" />
        <Stat label="Collected this month" value={usdCents(collected.cents - collected.test)} hint={collected.test ? `+ ${usdCents(collected.test)} test payments` : undefined} href="/admin/bookings" />
        <Stat label="AI drafts to review" value={aiPending.n} />
        <Stat label="Reviews to moderate" value={reviewsPending.n} hint="reviews table, status=pending" />
      </div>

      <Card title="Sales pipeline" className="mt-6">
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-5 xl:grid-cols-10">
          {[...CRM_STAGES, "lost", "cancelled"].map((s) => (
            <Link key={s} href={`/admin/leads?status=${s}`} className="rounded border border-line p-3 hover:border-pine">
              <p className="text-[12px] text-stone">{LEAD_STATUS_LABEL[s as LeadStatus]}</p>
              <p className="text-[22px] font-semibold">{stageMap[s] ?? 0}</p>
            </Link>
          ))}
        </div>
      </Card>

      <div className="mt-6 grid gap-6 xl:grid-cols-3">
        <Card title="Latest leads" actions={<Link className="text-sm link" href="/admin/leads">All</Link>}>
          <ul className="divide-y divide-line text-[14px]">
            {recentLeads.map(({ l, c }) => (
              <li key={l.id} className="flex items-center justify-between gap-2 py-2">
                <Link href={`/admin/leads/${l.id}`} className="hover:underline">{c.firstName} {c.lastName} <span className="text-stone">· {l.type.replace("_", " ")}</span></Link>
                <Badge value={l.status} label={LEAD_STATUS_LABEL[l.status as LeadStatus]} />
              </li>
            ))}
            {!recentLeads.length && <li className="py-4 text-stone">No leads yet.</li>}
          </ul>
        </Card>
        <Card title="Balances due (next 30 days)">
          <ul className="divide-y divide-line text-[14px]">
            {balances.map((b) => (
              <li key={b.id} className="flex justify-between py-2"><Link className="hover:underline" href={`/admin/bookings/${b.id}`}>{b.ref}</Link><span>{fmtDate(b.balanceDueDate)} · {usdCents(b.totalCents - b.paidCents + b.refundedCents)}</span></li>
            ))}
            {!balances.length && <li className="py-4 text-stone">Nothing due.</li>}
          </ul>
        </Card>
        <Card title="Upcoming departures (45 days)">
          <ul className="divide-y divide-line text-[14px]">
            {departures.map((b) => (
              <li key={b.id} className="flex justify-between py-2"><Link className="hover:underline" href={`/admin/bookings/${b.id}`}>{b.tourTitle}</Link><span>{fmtDate(b.startDate)}</span></li>
            ))}
            {!departures.length && <li className="py-4 text-stone">No departures.</li>}
          </ul>
        </Card>
      </div>
      <p className="mt-6 text-[12px] text-stone">Data as of {fmtDateTime(new Date())}</p>
    </>
  );
}
