"use client";
import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Honeypot, postJson, useFormGuard } from "./useFormGuard";
import { quoteTour, type CouponRule, type PriceAddOn } from "@/lib/pricing";
import { usdCents } from "@/lib/format";
import { trackEvent } from "@/lib/track-client";

type Props = {
  tour: { slug: string; title: string; priceFromUsd: number; addOns: PriceAddOn[]; groupSizeMax: number; durationDays: number; priceConfirmed: boolean };
  depositPercent: number;
  instantDeposit: boolean;
  initialDate?: string;
};

export function BookingForm({ tour, depositPercent, instantDeposit, initialDate }: Props) {
  const router = useRouter();
  const { guard } = useFormGuard();
  const [startDate, setStartDate] = useState(initialDate ?? "");
  const [adults, setAdults] = useState(2);
  const [children, setChildren] = useState(0);
  const [addOns, setAddOns] = useState<string[]>([]);
  const [coupon, setCoupon] = useState<CouponRule | undefined>();
  const [couponInput, setCouponInput] = useState("");
  const [couponMsg, setCouponMsg] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const minDate = new Date(Date.now() + 7 * 86400000).toISOString().slice(0, 10);

  const q = useMemo(
    () => quoteTour({ priceFromUsd: tour.priceFromUsd, adults, children, addOns: tour.addOns, selectedAddOnIds: addOns, coupon, depositPercent }),
    [tour, adults, children, addOns, coupon, depositPercent],
  );

  async function applyCoupon() {
    setCouponMsg(null);
    if (!couponInput.trim()) return;
    const { ok, data } = await postJson<{ coupon: CouponRule }>("/api/coupons/validate", { code: couponInput.trim() });
    if (!ok) {
      setCoupon(undefined);
      return setCouponMsg(data.error ?? "Invalid code");
    }
    setCoupon(data.coupon);
  }

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setErr(null);
    const fd = new FormData(e.currentTarget);
    setBusy(true);
    const { ok, data } = await postJson<{ ref: string; next: string }>("/api/bookings", {
      tourSlug: tour.slug,
      startDate,
      adults,
      children,
      addOns,
      hotelLevel: fd.get("hotelLevel"),
      couponCode: coupon && !q.couponError ? coupon.code : undefined,
      firstName: fd.get("firstName"),
      lastName: fd.get("lastName"),
      email: fd.get("email"),
      phone: fd.get("phone"),
      state: fd.get("state"),
      specialRequests: fd.get("specialRequests"),
      acceptTerms: fd.get("acceptTerms") === "on",
      marketingOptIn: fd.get("marketingOptIn") === "on",
      ...guard(),
    });
    setBusy(false);
    if (!ok) return setErr(data.error ?? "Something went wrong.");
    trackEvent("begin_checkout", { currency: "USD", value: q.totalCents / 100, items: [{ item_id: tour.slug, item_name: tour.title }] });
    trackEvent("generate_lead", { form: "booking", currency: "USD", value: q.totalCents / 100 });
    router.push(data.next);
  }

  const payNow = instantDeposit && tour.priceConfirmed;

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
            <label><span className="label">Phone / WhatsApp *</span><input name="phone" type="tel" required autoComplete="tel" maxLength={40} className="field" placeholder="+1" /></label>
            <label><span className="label">US state</span><input name="state" autoComplete="address-level1" maxLength={80} className="field" /></label>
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
            {q.discountCents > 0 && <div className="flex justify-between text-ok"><dt>Promo {coupon?.code}</dt><dd>−{usdCents(q.discountCents)}</dd></div>}
            <div className="flex justify-between border-t border-line pt-3 text-[17px] font-semibold"><dt>Estimated total</dt><dd>{usdCents(q.totalCents)}</dd></div>
            <div className="flex justify-between text-stone"><dt>Deposit ({depositPercent}%)</dt><dd>{usdCents(q.depositCents)}</dd></div>
          </dl>
          <div className="mt-4 flex gap-2">
            <label htmlFor="coupon" className="sr-only">Promo code</label>
            <input id="coupon" className="field !py-2 uppercase" placeholder="Promo code" value={couponInput} onChange={(e) => setCouponInput(e.target.value)} maxLength={40} />
            <button type="button" className="btn-outline !py-2" onClick={applyCoupon}>Apply</button>
          </div>
          {(couponMsg || q.couponError) && <p className="mt-2 text-[13px] text-danger">{couponMsg ?? q.couponError}</p>}
          {err && <p role="alert" className="mt-4 text-[14px] text-danger">{err}</p>}
          <button className="btn-primary mt-5 w-full" disabled={busy}>{busy ? "Submitting…" : payNow ? "Continue to deposit" : "Request to book"}</button>
          <p className="mt-3 text-[12px] leading-snug text-stone">
            {payNow
              ? "You'll pay the deposit on a secure payment page. The balance is due before departure."
              : "No payment now. Your advisor confirms availability and the final price (usually within 24 hours), then sends a secure link to pay the deposit."}
          </p>
        </div>
      </aside>
    </form>
  );
}
