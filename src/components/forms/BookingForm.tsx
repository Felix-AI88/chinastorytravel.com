"use client";
import { useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Honeypot } from "./useFormGuard";
import { ContactPreference } from "./ContactPreference";
import { quoteTour, type PriceAddOn } from "@/lib/pricing";
import { honeypotValue, sendInquiry } from "@/lib/submit";
import { usdCents } from "@/lib/format";
import { trackEvent } from "@/lib/track-client";

type Props = {
  tour: { slug: string; title: string; priceFromUsd: number; addOns: PriceAddOn[]; groupSizeMax: number; durationDays: number; priceConfirmed: boolean };
  depositPercent: number;
};

export function BookingForm({ tour, depositPercent }: Props) {
  const router = useRouter();
  const month = useSearchParams().get("month");
  const [startDate, setStartDate] = useState(month && /^\d{4}-\d{2}$/.test(month) ? `${month}-01` : "");
  const [adults, setAdults] = useState(2);
  const [children, setChildren] = useState(0);
  const [addOns, setAddOns] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const minDate = new Date(Date.now() + 7 * 86400000).toISOString().slice(0, 10);

  const q = useMemo(
    () => quoteTour({ priceFromUsd: tour.priceFromUsd, adults, children, addOns: tour.addOns, selectedAddOnIds: addOns, depositPercent }),
    [tour, adults, children, addOns, depositPercent],
  );

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setErr(null);
    const fd = new FormData(e.currentTarget);
    setBusy(true);
    const res = await sendInquiry(
      "Booking request",
      {
        tour: tour.title,
        startDate,
        adults,
        children,
        addOns: q.addOnLines.map((l) => l.name),
        hotelLevel: fd.get("hotelLevel"),
        estimatedTotalUsd: usdCents(q.totalCents),
        firstName: fd.get("firstName"),
        lastName: fd.get("lastName"),
        email: fd.get("email"),
        preferredContact: fd.get("preferredContact"),
        phone: fd.get("phone"),
        wechatId: fd.get("wechatId"),
        telegramId: fd.get("telegramId"),
        usState: fd.get("state"),
        specialRequests: fd.get("specialRequests"),
        acceptedTerms: fd.get("acceptTerms") === "on" ? "yes" : "no",
        marketingOptIn: fd.get("marketingOptIn") === "on" ? "yes" : "no",
      },
      { honeypot: honeypotValue() },
    );
    setBusy(false);
    if (!res.ok) return setErr(res.error);
    if (res.accepted) trackEvent("begin_checkout", { currency: "USD", value: q.totalCents / 100, items: [{ item_id: tour.slug, item_name: tour.title }] });
    if (res.accepted) trackEvent("generate_lead", { form: "booking", currency: "USD", value: q.totalCents / 100 });
    router.push(`/inquiry/thank-you?ref=${res.ref}&type=booking&mode=${res.mode}`);
  }

  return (
    <form onSubmit={onSubmit} className="relative grid gap-10 lg:grid-cols-[1fr_360px]">
      <Honeypot />
      <div className="space-y-10">
        <fieldset className="space-y-4">
          <legend className="mb-2 font-display text-[26px]">1. Your trip</legend>
          <div className="grid gap-4 sm:grid-cols-3">
            <label className="sm:col-span-3 md:col-span-1"><span className="label">Start date *</span><input type="date" required min={minDate} value={startDate} onChange={(e) => setStartDate(e.target.value)} className="field" /></label>
            <label><span className="label">Adults (12+)</span><input type="number" min={1} max={tour.groupSizeMax} value={adults} onChange={(e) => setAdults(Math.max(1, Number(e.target.value) || 1))} className="field" /></label>
            <label><span className="label">Children (0–11)</span><input type="number" min={0} max={20} value={children} onChange={(e) => setChildren(Math.max(0, Number(e.target.value) || 0))} className="field" /></label>
          </div>
          <label className="block max-w-sm"><span className="label">Hotel preference</span>
            <select name="hotelLevel" className="field" defaultValue="as-listed"><option value="as-listed">As listed in the itinerary</option><option value="5-star">Upgrade to 5-star (advisor will quote)</option><option value="boutique">Boutique / characterful</option></select>
          </label>
          {tour.addOns.length > 0 && (
            <div>
              <p className="label">Optional add-ons</p>
              <ul className="divide-y divide-line border-y border-line">
                {tour.addOns.map((a) => (
                  <li key={a.id}>
                    <label className="flex cursor-pointer items-center justify-between gap-4 py-3">
                      <span className="flex items-center gap-3">
                        <input type="checkbox" checked={addOns.includes(a.id)} onChange={(e) => setAddOns((x) => (e.target.checked ? [...x, a.id] : x.filter((i) => i !== a.id)))} />
                        {a.name}
                      </span>
                      <span className="shrink-0 text-[14px] text-stone">+${a.priceUsd} / {a.per}</span>
                    </label>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </fieldset>

        <fieldset className="space-y-4">
          <legend className="mb-2 font-display text-[26px]">2. Lead traveler</legend>
          <div className="grid gap-4 sm:grid-cols-2">
            <label><span className="label">First name *</span><input name="firstName" required autoComplete="given-name" maxLength={80} className="field" /></label>
            <label><span className="label">Last name *</span><input name="lastName" required autoComplete="family-name" maxLength={80} className="field" /></label>
            <label><span className="label">Email *</span><input name="email" type="email" required autoComplete="email" maxLength={200} className="field" /></label>
            <label><span className="label">US state</span><input name="state" autoComplete="address-level1" maxLength={80} className="field" /></label>
            <ContactPreference phoneRequired />
          </div>
          <label className="block"><span className="label">Special requests</span><textarea name="specialRequests" rows={3} maxLength={4000} className="field" placeholder="Dietary needs, mobility, celebrations…" /></label>
          <p className="text-[13px] text-stone">We&apos;ll ask for passport details securely after your booking is confirmed — please don&apos;t include them here.</p>
        </fieldset>

        <fieldset className="space-y-3">
          <legend className="mb-2 font-display text-[26px]">3. Confirm</legend>
          <label className="flex items-start gap-2 text-[14px]"><input type="checkbox" name="acceptTerms" required className="mt-1" /> <span>I agree to the <a href="/terms" target="_blank" className="link">Terms &amp; Conditions</a> and <a href="/cancellation-policy" target="_blank" className="link">Cancellation Policy</a>.</span></label>
          <label className="flex items-start gap-2 text-[14px] text-stone"><input type="checkbox" name="marketingOptIn" className="mt-1" /> Send me occasional China travel ideas and offers.</label>
        </fieldset>
      </div>

      <aside>
        <div className="sticky top-28 border border-line bg-white p-6">
          <p className="font-semibold">{tour.title}</p>
          <p className="text-[13px] text-stone">{tour.durationDays} days{startDate ? ` · from ${startDate}` : ""}</p>
          <dl className="mt-5 space-y-2 text-[14px]">
            <div className="flex justify-between"><dt>{q.travelers} × ${tour.priceFromUsd.toLocaleString()}</dt><dd>{usdCents(q.baseCents)}</dd></div>
            {q.addOnLines.map((l) => <div key={l.id} className="flex justify-between"><dt className="pr-3">{l.name}{l.qty > 1 ? ` × ${l.qty}` : ""}</dt><dd>{usdCents(l.cents)}</dd></div>)}
            <div className="flex justify-between border-t border-line pt-3 text-[17px] font-semibold"><dt>Estimated total</dt><dd>{usdCents(q.totalCents)}</dd></div>
            <div className="flex justify-between text-stone"><dt>Deposit to confirm ({depositPercent}%)</dt><dd>{usdCents(q.depositCents)}</dd></div>
          </dl>
          {err && <p role="alert" className="mt-4 text-[14px] text-danger">{err}</p>}
          <button className="btn-primary mt-5 w-full" disabled={busy}>{busy ? "Sending…" : "Request to book"}</button>
          <p className="mt-3 text-[12px] leading-snug text-stone">
            No payment now. Your advisor confirms availability and the final price by email within 24 hours and explains how to pay the deposit. Nothing is booked until you confirm.
          </p>
        </div>
      </aside>
    </form>
  );
}
