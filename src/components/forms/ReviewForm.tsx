"use client";
import { useState } from "react";
import { Honeypot } from "./useFormGuard";
import { honeypotValue, sendInquiry } from "@/lib/submit";

export function ReviewForm() {
  const [state, setState] = useState<"idle" | "busy" | "done">("idle");
  const [err, setErr] = useState<string | null>(null);
  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    setState("busy");
    const fields = Object.fromEntries(fd) as Record<string, string>;
    delete fields.company_website;
    const res = await sendInquiry("Traveler review", fields, { honeypot: honeypotValue() });
    if (!res.ok) {
      setState("idle");
      return setErr(res.error);
    }
    setState("done");
  }
  if (state === "done") return <p className="border border-line bg-white p-6">Thank you! If your email app opened, please press Send. We publish reviews after checking that they relate to a real trip.</p>;
  return (
    <form onSubmit={onSubmit} className="relative grid max-w-2xl gap-4 sm:grid-cols-2">
      <Honeypot />
      <label><span className="label">Booking reference *</span><input name="bookingRef" required className="field" placeholder="CST-XXXXXX" maxLength={20} /></label>
      <label><span className="label">Email used for booking *</span><input name="email" type="email" required className="field" maxLength={200} /></label>
      <label><span className="label">Name to display *</span><input name="customerName" required className="field" placeholder="e.g. Sarah K." maxLength={60} /></label>
      <label><span className="label">Where are you from?</span><input name="location" className="field" placeholder="e.g. Denver, CO" maxLength={60} /></label>
      <label><span className="label">Rating *</span><select name="rating" className="field" defaultValue="5">{[5, 4, 3, 2, 1].map((n) => <option key={n} value={n}>{n} star{n > 1 ? "s" : ""}</option>)}</select></label>
      <label><span className="label">Month traveled</span><input name="travelMonth" type="month" className="field" /></label>
      <label className="sm:col-span-2"><span className="label">Title *</span><input name="title" required className="field" maxLength={120} /></label>
      <label className="sm:col-span-2"><span className="label">Your review *</span><textarea name="body" required rows={5} minLength={30} maxLength={4000} className="field" /></label>
      {err && <p role="alert" className="text-danger sm:col-span-2">{err}</p>}
      <div className="sm:col-span-2"><button className="btn-primary" disabled={state === "busy"}>{state === "busy" ? "Sending…" : "Submit review"}</button></div>
    </form>
  );
}
