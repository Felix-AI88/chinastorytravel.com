"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Honeypot } from "./useFormGuard";
import { ContactPreference } from "./ContactPreference";
import { honeypotValue, sendInquiry } from "@/lib/submit";
import { trackEvent } from "@/lib/track-client";

export function QuickQuoteForm({
  tour,
  tourTitle,
  destination,
  initialAdults = 2,
  compact = false,
  source = "quote",
  type = "quote",
  landingSlug,
}: {
  tour?: string;
  tourTitle?: string;
  destination?: string;
  initialAdults?: number;
  compact?: boolean;
  source?: string;
  type?: "quote" | "tour_inquiry" | "landing_page";
  landingSlug?: string;
}) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setErr(null);
    const fd = new FormData(e.currentTarget);
    const kind = tour ? "Tour inquiry" : type === "landing_page" ? "Quote request (landing page)" : "Free quote request";
    setBusy(true);
    const res = await sendInquiry(
      kind,
      {
        tour: tourTitle ?? tour,
        landingPage: landingSlug,
        firstName: fd.get("firstName"),
        lastName: fd.get("lastName"),
        email: fd.get("email"),
        preferredContact: fd.get("preferredContact"),
        phone: fd.get("phone"),
        wechatId: fd.get("wechatId"),
        telegramId: fd.get("telegramId"),
        destination,
        startDate: fd.get("startDate"),
        tripLengthDays: fd.get("durationDays"),
        adults: fd.get("adults"),
        children: fd.get("children"),
        message: fd.get("message"),
        marketingOptIn: fd.get("marketingOptIn") === "on" ? "yes" : "no",
        source,
      },
      { honeypot: honeypotValue() },
    );
    setBusy(false);
    if (!res.ok) return setErr(res.error);
    if (res.accepted) trackEvent("generate_lead", { form: tour ? "tour_inquiry" : type, tour, value: 0, currency: "USD" });
    router.push(`/inquiry/thank-you?ref=${res.ref}&mode=${res.mode}`);
  }

  return (
    <form onSubmit={onSubmit} className="relative space-y-4" noValidate={false}>
      <Honeypot />
      <div className="grid gap-4 sm:grid-cols-2">
        <label><span className="label">First name *</span><input name="firstName" required maxLength={80} autoComplete="given-name" className="field" /></label>
        <label><span className="label">Last name</span><input name="lastName" maxLength={80} autoComplete="family-name" className="field" /></label>
      </div>
      <label className="block"><span className="label">Email *</span><input name="email" type="email" required maxLength={200} autoComplete="email" className="field" /></label>
      <div className={`grid gap-4 ${compact ? "" : "sm:grid-cols-2"}`}><ContactPreference /></div>
      <div className={`grid gap-4 ${compact ? "grid-cols-2" : "sm:grid-cols-4"}`}>
        <label className={compact ? "col-span-2" : "sm:col-span-2"}><span className="label">Approx. start date</span><input name="startDate" type="date" className="field" /></label>
        <label><span className="label">Adults</span><input name="adults" type="number" min={1} max={40} defaultValue={initialAdults} className="field" /></label>
        <label><span className="label">Children</span><input name="children" type="number" min={0} max={20} defaultValue={0} className="field" /></label>
      </div>
      {!compact && (
        <label className="block"><span className="label">Trip length (days)</span><input name="durationDays" type="number" min={1} max={60} className="field" placeholder="e.g. 10" /></label>
      )}
      <label className="block"><span className="label">Tell us about your trip</span><textarea name="message" rows={compact ? 3 : 5} maxLength={4000} className="field" placeholder="Places you'd like to see, interests, hotel style, special occasions…" /></label>
      <label className="flex items-start gap-2 text-[13px] text-stone"><input type="checkbox" name="marketingOptIn" className="mt-0.5" /> Send me occasional China travel ideas and offers (unsubscribe any time).</label>
      {err && <p role="alert" className="text-[14px] text-danger">{err}</p>}
      <button className="btn-primary w-full" disabled={busy}>{busy ? "Sending…" : "Get my free quote"}</button>
      <p className="text-[12px] text-stone">Free and no obligation. We reply within 24 hours. By submitting you agree to our <a href="/privacy-policy" className="underline">privacy policy</a>.</p>
    </form>
  );
}
