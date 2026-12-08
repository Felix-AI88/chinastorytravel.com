"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Honeypot, postJson, useFormGuard } from "./useFormGuard";
import { trackEvent } from "@/lib/track-client";

const SLOTS = ["Morning (9am–12pm)", "Afternoon (12–5pm)", "Evening (5–9pm)"];
const ZONES = ["Eastern (ET)", "Central (CT)", "Mountain (MT)", "Pacific (PT)", "Alaska / Hawaii", "Outside the US"];

/** Request a call with a travel advisor (video, phone or WhatsApp). */
export function ConsultationForm() {
  const router = useRouter();
  const { guard } = useFormGuard();
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const minDate = new Date(Date.now() + 86400000).toISOString().slice(0, 10);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    setBusy(true);
    setErr(null);
    const { ok, data } = await postJson<{ ref: string }>("/api/inquiries", {
      type: "consultation",
      firstName: fd.get("firstName"),
      lastName: fd.get("lastName"),
      email: fd.get("email"),
      phone: fd.get("phone"),
      preferredContact: fd.get("method"),
      consultationTime: `${fd.get("date")} · ${fd.get("slot")} · ${fd.get("zone")}`,
      message: fd.get("message"),
      pageUrl: location.pathname,
      ...guard(),
    });
    setBusy(false);
    if (!ok) return setErr(data.error ?? "Something went wrong.");
    trackEvent("generate_lead", { form: "consultation", currency: "USD", value: 0 });
    router.push(`/inquiry/thank-you?ref=${encodeURIComponent(data.ref)}&type=consultation`);
  }

  return (
    <form onSubmit={onSubmit} className="relative grid gap-4 sm:grid-cols-2">
      <Honeypot />
      <label><span className="label">First name *</span><input name="firstName" required className="field" autoComplete="given-name" maxLength={80} /></label>
      <label><span className="label">Last name</span><input name="lastName" className="field" autoComplete="family-name" maxLength={80} /></label>
      <label><span className="label">Email *</span><input name="email" type="email" required className="field" autoComplete="email" maxLength={200} /></label>
      <label><span className="label">Phone / WhatsApp *</span><input name="phone" type="tel" required className="field" autoComplete="tel" maxLength={40} placeholder="+1" /></label>
      <label><span className="label">Preferred date *</span><input name="date" type="date" required min={minDate} className="field" /></label>
      <label><span className="label">Time of day *</span><select name="slot" className="field">{SLOTS.map((s) => <option key={s}>{s}</option>)}</select></label>
      <label><span className="label">Your time zone</span><select name="zone" className="field">{ZONES.map((s) => <option key={s}>{s}</option>)}</select></label>
      <label><span className="label">Call via</span><select name="method" className="field"><option value="video">Video call (Zoom / Google Meet)</option><option value="phone">Phone</option><option value="whatsapp">WhatsApp</option></select></label>
      <label className="sm:col-span-2"><span className="label">What would you like to discuss?</span><textarea name="message" rows={3} className="field" maxLength={2000} /></label>
      {err && <p role="alert" className="text-[14px] text-danger sm:col-span-2">{err}</p>}
      <div className="sm:col-span-2"><button className="btn-primary" disabled={busy}>{busy ? "Sending…" : "Request my call"}</button>
      <p className="mt-2 text-[12px] text-stone">We&apos;ll confirm the exact time by email. Calls are free, about 20–30 minutes.</p></div>
    </form>
  );
}
