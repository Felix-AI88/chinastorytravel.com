"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Honeypot, postJson, useFormGuard } from "./useFormGuard";
import { trackEvent } from "@/lib/track-client";

export function QuickQuoteForm({
  tour,
  destination,
  compact = false,
  source = "quote",
  type = "quote",
  landingSlug,
}: {
  tour?: string;
  destination?: string;
  compact?: boolean;
  source?: string;
  type?: "quote" | "tour_inquiry" | "landing_page";
  landingSlug?: string;
}) {
  const router = useRouter();
  const { guard } = useFormGuard();
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setErr(null);
    const fd = new FormData(e.currentTarget);
    const body = {
      type: tour ? "tour_inquiry" : type,
      tourSlug: tour,
      landingSlug,
      firstName: fd.get("firstName"),
      lastName: fd.get("lastName"),
      email: fd.get("email"),
      phone: fd.get("phone"),
      startDate: fd.get("startDate") || undefined,
      durationDays: fd.get("durationDays") ? Number(fd.get("durationDays")) : undefined,
      adults: Number(fd.get("adults") || 2),
      children: Number(fd.get("children") || 0),
      destinations: destination ? [destination] : [],
      message: fd.get("message"),
      marketingOptIn: fd.get("marketingOptIn") === "on",
      pageUrl: location.pathname,
      source,
      ...guard(),
    };
    setBusy(true);
    const { ok, data } = await postJson<{ ref: string }>("/api/inquiries", body);
    setBusy(false);
    if (!ok) return setErr(data.error ?? "Something went wrong. Please try again.");
    trackEvent("generate_lead", { form: body.type, tour, value: 0, currency: "USD" });
    router.push(`/inquiry/thank-you?ref=${encodeURIComponent(data.ref)}`);
  }

  return (
    <form onSubmit={onSubmit} className="relative space-y-4" noValidate={false}>
      <Honeypot />
      <div className="grid gap-4 sm:grid-cols-2">
        <label><span className="label">First name *</span><input name="firstName" required maxLength={80} autoComplete="given-name" className="field" /></label>
        <label><span className="label">Last name</span><input name="lastName" maxLength={80} autoComplete="family-name" className="field" /></label>
      </div>
      <label className="block"><span className="label">Email *</span><input name="email" type="email" required maxLength={200} autoComplete="email" className="field" /></label>
      <label className="block"><span className="label">Phone / WhatsApp</span><input name="phone" type="tel" maxLength={40} autoComplete="tel" className="field" placeholder="+1" /></label>
      <div className={`grid gap-4 ${compact ? "grid-cols-2" : "sm:grid-cols-4"}`}>
        <label className={compact ? "col-span-2" : "sm:col-span-2"}><span className="label">Approx. start date</span><input name="startDate" type="date" className="field" /></label>
        <label><span className="label">Adults</span><input name="adults" type="number" min={1} max={40} defaultValue={2} className="field" /></label>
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
