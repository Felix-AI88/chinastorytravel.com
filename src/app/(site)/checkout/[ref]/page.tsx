import Link from "next/link";
import { notFound } from "next/navigation";
import { Lock } from "lucide-react";
import { loadBookingForTraveler } from "@/lib/booking-access";
import { availableProviders } from "@/lib/payments";
import { amountDue } from "@/lib/pricing";
import { getBusinessSettings } from "@/lib/settings";
import { PlainHeader } from "@/components/site/PageHero";
import { BookingSummary } from "@/components/site/BookingSummary";
import { BeginCheckout } from "@/components/tracking/BeginCheckout";
import { fmtDate, usdCents } from "@/lib/utils";
import { pageMeta } from "@/lib/seo";

export const dynamic = "force-dynamic";
export const metadata = pageMeta({ title: "Secure checkout", description: "Pay your deposit or balance.", path: "/checkout", noindex: true });

export default async function Checkout({ params, searchParams }: { params: Promise<{ ref: string }>; searchParams: Promise<{ t?: string; cancelled?: string; error?: string }> }) {
  const [{ ref }, sp] = await Promise.all([params, searchParams]);
  const row = await loadBookingForTraveler(ref, sp.t);
  if (!row) notFound();
  const { b } = row;
  const [providers, biz] = await Promise.all([availableProviders(), getBusinessSettings()]);
  const due = amountDue(b);
  const canPay = due.kind !== "none" && b.status !== "cancelled" && (b.priceConfirmed || (biz.allowInstantDeposit && due.kind === "deposit"));

  return (
    <>
      <PlainHeader title={due.kind === "balance" ? "Pay your balance" : "Confirm your trip"} eyebrow={`Booking ${b.ref}`} />
      <div className="container-x grid gap-12 py-12 lg:grid-cols-[1fr_380px]">
        <div>
          {sp.cancelled && <p className="mb-6 border border-line bg-rice p-4">Payment was cancelled — no money was taken. You can try again below.</p>}
          {sp.error && <p role="alert" className="mb-6 border border-danger/40 bg-danger/5 p-4 text-danger">{sp.error}</p>}
          {!canPay ? (
            <div className="border border-line bg-white p-6">
              {due.kind === "none" ? (
                <p className="text-[17px]">Nothing is due on this booking right now. <Link className="link" href={`/booking/confirmation/${b.ref}?t=${sp.t ?? ""}`}>View booking</Link></p>
              ) : (
                <p className="text-[17px]">Your advisor is confirming availability and the final price. We&apos;ll email you a secure payment link as soon as it&apos;s ready — usually within 24 hours.</p>
              )}
            </div>
          ) : (
            <>
              <h2 className="text-[26px]">
                {due.kind === "deposit" ? `Deposit due: ${usdCents(due.cents)}` : `Balance due: ${usdCents(due.cents)}`}
              </h2>
              <p className="mt-1 text-[15px] text-stone">
                {due.kind === "deposit" ? `${b.depositPercent}% of ${usdCents(b.totalCents)}. Balance due by ${fmtDate(b.balanceDueDate)}.` : `Due by ${fmtDate(b.balanceDueDate)}.`}
              </p>
              <BeginCheckout value={due.cents / 100} ref_={b.ref} />
              {providers.length === 0 ? (
                <p className="mt-6 border border-gold/50 bg-gold/10 p-4 text-[15px]">
                  Online payment is not yet configured on this site. Your advisor will send payment instructions by email.
                </p>
              ) : (
                <form action="/api/payments/start" method="post" className="mt-6 space-y-3">
                  <input type="hidden" name="ref" value={b.ref} />
                  <input type="hidden" name="t" value={sp.t ?? ""} />
                  <fieldset className="space-y-2">
                    <legend className="label">Payment method</legend>
                    {providers.map((p, i) => (
                      <label key={p.id} className="flex cursor-pointer items-center justify-between gap-4 border border-line bg-white p-4 has-[:checked]:border-pine">
                        <span className="flex items-center gap-3">
                          <input type="radio" name="provider" value={p.id} defaultChecked={i === 0} required />
                          <span>{p.label}</span>
                        </span>
                        {p.testMode && p.id !== "bank_transfer" && <span className="badge bg-gold/15 text-gold-dark">TEST MODE</span>}
                      </label>
                    ))}
                  </fieldset>
                  <button className="btn-primary w-full sm:w-auto"><Lock size={16} /> Continue to secure payment</button>
                  <p className="text-[13px] text-stone">Card payments are completed on the payment provider&apos;s secure page. We never see or store your card number.</p>
                  {providers.some((p) => p.testMode && p.id !== "bank_transfer") && (
                    <p className="text-[13px] text-gold-dark">Payments are currently in TEST MODE: no real money will be charged.</p>
                  )}
                </form>
              )}
            </>
          )}
        </div>
        <aside><BookingSummary b={b} /></aside>
      </div>
    </>
  );
}
