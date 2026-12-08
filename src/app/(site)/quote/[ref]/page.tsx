import { notFound, redirect } from "next/navigation";
import { timingSafeEqual } from "node:crypto";
import { eq } from "drizzle-orm";
import { db, schema } from "@/lib/db";
import { PlainHeader } from "@/components/site/PageHero";
import { Markdown } from "@/components/site/Markdown";
import { acceptQuote } from "@/lib/quotes";
import { depositFor } from "@/lib/pricing";
import { getSiteConfig } from "@/lib/settings";
import { fmtDate, usdCents } from "@/lib/utils";

export const dynamic = "force-dynamic";
export const metadata = { title: "Your trip proposal", robots: { index: false, follow: false } };

async function load(ref: string, t?: string) {
  if (!t) return null;
  const [q] = await db.select().from(schema.quotes).where(eq(schema.quotes.ref, ref));
  if (!q) return null;
  const a = Buffer.from(q.publicToken), b = Buffer.from(t);
  if (a.length !== b.length || !timingSafeEqual(a, b)) return null;
  return q;
}

async function accept(fd: FormData) {
  "use server";
  const ref = String(fd.get("ref")), t = String(fd.get("t"));
  const q = await load(ref, t);
  if (!q) notFound();
  if (fd.get("acceptTerms") !== "on") redirect(`/quote/${ref}?t=${t}&err=terms`);
  let next: string;
  try {
    const b = await acceptQuote(q);
    next = `/checkout/${b.ref}?t=${b.accessToken}`;
  } catch (e) {
    next = `/quote/${ref}?t=${t}&err=${encodeURIComponent((e as Error).message)}`;
  }
  redirect(next);
}

export default async function QuotePage({ params, searchParams }: { params: Promise<{ ref: string }>; searchParams: Promise<{ t?: string; err?: string }> }) {
  const [{ ref }, sp] = await Promise.all([params, searchParams]);
  const q = await load(ref, sp.t);
  if (!q || q.status === "draft" || q.status === "pending_review") notFound();
  const [site, [booking]] = await Promise.all([getSiteConfig(), db.select().from(schema.bookings).where(eq(schema.bookings.quoteId, q.id))]);
  const expired = q.status === "expired" || (q.validUntil && q.validUntil < new Date().toISOString().slice(0, 10) && q.status === "sent");
  const deposit = depositFor(q.totalUsd, q.depositPercent);
  return (
    <>
      <PlainHeader eyebrow={`Proposal ${q.ref}`} title={q.title} />
      <div className="container-x grid gap-12 py-12 lg:grid-cols-[1fr_380px]">
        <div>
          <p className="text-[15px] text-stone">{q.travelers} traveler(s){q.startDate ? ` · starting ${fmtDate(q.startDate)}` : ""}{q.validUntil ? ` · valid until ${fmtDate(q.validUntil)}` : ""}</p>
          {q.itinerary.length > 0 && (
            <>
              <h2 className="mt-10 text-[26px]">Your itinerary</h2>
              <ol className="mt-4 space-y-6">
                {q.itinerary.map((d) => (
                  <li key={d.day} className="border-l-2 border-gold pl-5">
                    <p className="eyebrow">Day {d.day}</p>
                    <h3 className="text-[20px]">{d.title}</h3>
                    <p className="mt-1 whitespace-pre-wrap text-ink/80">{d.description}</p>
                  </li>
                ))}
              </ol>
            </>
          )}
          {q.notes && (<><h2 className="mt-10 text-[26px]">Notes from your advisor</h2><div className="mt-3"><Markdown source={q.notes} /></div></>)}
        </div>
        <aside>
          <div className="sticky top-28 border border-line bg-white p-6">
            <dl className="space-y-2 text-[14px]">
              {q.lines.map((l, i) => <div key={i} className="flex justify-between gap-3"><dt>{l.label}{l.qty !== 1 ? ` × ${l.qty}` : ""}</dt><dd>{usdCents(Math.round(l.qty * l.unitUsd * 100))}</dd></div>)}
              <div className="flex justify-between border-t border-line pt-3 text-[18px] font-semibold"><dt>Total (USD)</dt><dd>{usdCents(q.totalUsd)}</dd></div>
              <div className="flex justify-between text-stone"><dt>Deposit to confirm ({q.depositPercent}%)</dt><dd>{usdCents(deposit)}</dd></div>
            </dl>
            {booking ? (
              <a className="btn-primary mt-6 w-full" href={`/booking/confirmation/${booking.ref}?t=${booking.accessToken}`}>View my booking</a>
            ) : q.status === "sent" && !expired ? (
              <form action={accept} className="mt-6 space-y-3">
                <input type="hidden" name="ref" value={q.ref} /><input type="hidden" name="t" value={sp.t} />
                <label className="flex items-start gap-2 text-[13px]"><input type="checkbox" name="acceptTerms" required className="mt-1" /><span>I accept this proposal, the <a className="link" href="/terms" target="_blank">Terms</a> and the <a className="link" href="/cancellation-policy" target="_blank">Cancellation Policy</a>.</span></label>
                <button className="btn-primary w-full">Accept &amp; continue to deposit</button>
              </form>
            ) : (
              <p className="mt-6 text-[14px] text-stone">{expired ? "This proposal has expired." : "This proposal is no longer open."} Contact <a className="link" href={`mailto:${site.contact.email}`}>{site.contact.email}</a> for an update.</p>
            )}
            {sp.err && <p role="alert" className="mt-3 text-[13px] text-danger">{sp.err === "terms" ? "Please accept the terms to continue." : sp.err}</p>}
            <p className="mt-4 text-[12px] text-stone">Questions? Reply to the proposal email or write to {site.contact.email}.</p>
          </div>
        </aside>
      </div>
    </>
  );
}
