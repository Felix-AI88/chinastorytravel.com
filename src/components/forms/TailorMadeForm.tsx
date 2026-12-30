"use client";
import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Check } from "lucide-react";
import { Honeypot } from "./useFormGuard";
import { honeypotValue, sendInquiry } from "@/lib/submit";
import { trackEvent } from "@/lib/track-client";
import { BUDGET_OPTIONS, INTEREST_OPTIONS } from "@/config/site";

type State = {
  destinations: string[];
  startDate: string;
  dateFlexibility: string;
  durationDays: number;
  adults: number;
  children: number;
  budget: string;
  hotelLevel: string;
  interests: string[];
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  preferredContact: string;
  message: string;
  marketingOptIn: boolean;
};

const STEPS = ["Destinations", "Dates", "Travelers", "Budget", "Interests", "Your details"];
const STORAGE = "cst_tailor_made_v1";

const initial: State = {
  destinations: [],
  startDate: "",
  dateFlexibility: "flexible",
  durationDays: 10,
  adults: 2,
  children: 0,
  budget: "",
  hotelLevel: "4-star",
  interests: [],
  firstName: "",
  lastName: "",
  email: "",
  phone: "",
  preferredContact: "email",
  message: "",
  marketingOptIn: false,
};

export function TailorMadeForm({ destinations }: { destinations: { slug: string; name: string }[] }) {
  const router = useRouter();
  const preselect = useSearchParams().get("destination") ?? undefined;
  const [step, setStep] = useState(0);
  const [s, setS] = useState<State>(initial);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  // Restore progress (stored only in this browser).
  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE) ?? "null");
      if (saved?.s) setS({ ...initial, ...saved.s });
      if (typeof saved?.step === "number") setStep(Math.min(saved.step, STEPS.length - 1));
    } catch {}
    if (preselect) setS((x) => (x.destinations.includes(preselect) ? x : { ...x, destinations: [...x.destinations, preselect] }));
  }, [preselect]);
  useEffect(() => {
    localStorage.setItem(STORAGE, JSON.stringify({ s, step }));
  }, [s, step]);

  const up = <K extends keyof State>(k: K, v: State[K]) => setS((x) => ({ ...x, [k]: v }));
  const toggle = (k: "destinations" | "interests", v: string) =>
    setS((x) => ({ ...x, [k]: x[k].includes(v) ? x[k].filter((i) => i !== v) : [...x[k], v] }));

  const wechat = ["telegram", "wechat"].includes(s.preferredContact);
  const needsNumber = ["whatsapp", "telegram", "wechat", "phone"].includes(s.preferredContact);
  const numberLabel = { whatsapp: "WhatsApp number", telegram: "Telegram username", wechat: "WeChat ID", phone: "Phone number" }[s.preferredContact] ?? "Phone / WhatsApp";
  const detailsError = `Please enter your first name, a valid email${needsNumber ? ` and your ${numberLabel}` : ""}.`;
  const stepValid = [
    s.destinations.length > 0,
    s.durationDays > 0 && s.durationDays <= 60,
    s.adults >= 1,
    !!s.budget,
    true,
    !!s.firstName.trim() && /^\S+@\S+\.\S+$/.test(s.email) && (!needsNumber || !!s.phone.trim()),
  ];

  function next() {
    setErr(null);
    if (!stepValid[step]) return setErr(step === 5 ? detailsError : "Please make a selection to continue.");
    setStep((x) => Math.min(x + 1, STEPS.length - 1));
    window.scrollTo({ top: document.getElementById("planner")!.offsetTop - 90, behavior: "smooth" });
  }

  async function submit() {
    if (!stepValid[5]) return setErr(detailsError);
    setBusy(true);
    setErr(null);
    const names = s.destinations.map((d) => destinations.find((x) => x.slug === d)?.name ?? (d === "not-sure" ? "Not sure — recommend" : d));
    const res = await sendInquiry(
      "Tailor-made trip request",
      {
        firstName: s.firstName,
        lastName: s.lastName,
        email: s.email,
        phone: wechat ? undefined : s.phone,
        wechatId: s.preferredContact === "wechat" ? s.phone : undefined,
        telegramId: s.preferredContact === "telegram" ? s.phone : undefined,
        preferredContact: s.preferredContact,
        destinations: names,
        startDate: s.startDate,
        dateFlexibility: s.dateFlexibility,
        tripLengthDays: s.durationDays,
        adults: s.adults,
        children: s.children,
        budgetPerPersonPerDay: BUDGET_OPTIONS.find((b) => b.value === s.budget)?.label ?? s.budget,
        hotelLevel: s.hotelLevel,
        interests: s.interests,
        specialRequests: s.message,
        marketingOptIn: s.marketingOptIn ? "yes" : "no",
      },
      { honeypot: honeypotValue() },
    );
    setBusy(false);
    if (!res.ok) return setErr(res.error);
    localStorage.removeItem(STORAGE);
    if (res.accepted) trackEvent("generate_lead", { form: "tailor_made", currency: "USD", value: 0 });
    router.push(`/inquiry/thank-you?ref=${res.ref}&type=tailor_made&mode=${res.mode}`);
  }

  return (
    <div id="planner" className="relative border border-line bg-white">
      <Honeypot />
      <ol className="grid grid-cols-6 border-b border-line" aria-label="Progress">
        {STEPS.map((label, i) => (
          <li key={label} className={`border-b-2 px-2 py-3 text-center text-[12px] font-semibold sm:text-[13px] ${i === step ? "border-pine text-ink" : i < step ? "border-pine/40 text-stone" : "border-transparent text-stone/60"}`}>
            <span className="sm:hidden">{i + 1}</span>
            <span className="hidden sm:inline">{i + 1}. {label}</span>
          </li>
        ))}
      </ol>
      <div className="p-6 md:p-10">
        <p className="text-[13px] font-semibold text-stone">Step {step + 1} of 6</p>

        {step === 0 && (
          <fieldset>
            <legend className="mt-1 font-display text-[28px]">Where would you like to go?</legend>
            <p className="mt-1 text-[15px] text-stone">Choose as many as you like — or &ldquo;Not sure&rdquo; and we&apos;ll suggest a route.</p>
            <div className="mt-6 flex flex-wrap gap-2">
              {destinations.map((d) => (
                <button key={d.slug} type="button" className="chip" data-active={s.destinations.includes(d.slug)} aria-pressed={s.destinations.includes(d.slug)} onClick={() => toggle("destinations", d.slug)}>
                  {s.destinations.includes(d.slug) && <Check size={14} className="mr-1" />} {d.name}
                </button>
              ))}
              <button type="button" className="chip" data-active={s.destinations.includes("not-sure")} aria-pressed={s.destinations.includes("not-sure")} onClick={() => toggle("destinations", "not-sure")}>
                Not sure — recommend for me
              </button>
            </div>
          </fieldset>
        )}

        {step === 1 && (
          <fieldset>
            <legend className="mt-1 font-display text-[28px]">When, and for how long?</legend>
            <div className="mt-6 grid gap-5 sm:grid-cols-2">
              <label><span className="label">Approximate start date</span><input type="date" className="field" value={s.startDate} min={new Date().toISOString().slice(0, 10)} onChange={(e) => up("startDate", e.target.value)} /></label>
              <label>
                <span className="label">How flexible are your dates?</span>
                <select className="field" value={s.dateFlexibility} onChange={(e) => up("dateFlexibility", e.target.value)}>
                  <option value="fixed">Fixed dates</option>
                  <option value="flexible">Flexible by a few days</option>
                  <option value="month">Just the month</option>
                  <option value="undecided">Not decided yet</option>
                </select>
              </label>
              <label className="sm:col-span-2">
                <span className="label">Trip length: <strong>{s.durationDays} days</strong> in China</span>
                <input type="range" min={3} max={30} value={s.durationDays} onChange={(e) => up("durationDays", Number(e.target.value))} className="w-full accent-[#1d3b33]" />
                <span className="flex justify-between text-[12px] text-stone"><span>3 days</span><span>30 days</span></span>
              </label>
            </div>
          </fieldset>
        )}

        {step === 2 && (
          <fieldset>
            <legend className="mt-1 font-display text-[28px]">Who&apos;s traveling?</legend>
            <div className="mt-6 grid max-w-md gap-5 sm:grid-cols-2">
              <Counter label="Adults" sub="Age 12+" value={s.adults} min={1} onChange={(v) => up("adults", v)} />
              <Counter label="Children" sub="Age 0–11" value={s.children} min={0} onChange={(v) => up("children", v)} />
            </div>
          </fieldset>
        )}

        {step === 3 && (
          <fieldset>
            <legend className="mt-1 font-display text-[28px]">What&apos;s your budget?</legend>
            <p className="mt-1 text-[15px] text-stone">Per person, per day, for hotels, guides, transport within China and activities (excluding international flights).</p>
            <div className="mt-6 grid gap-2 sm:grid-cols-2">
              {BUDGET_OPTIONS.map((b) => (
                <button key={b.value} type="button" className="chip justify-start !py-3 text-left" data-active={s.budget === b.value} aria-pressed={s.budget === b.value} onClick={() => up("budget", b.value)}>{b.label}</button>
              ))}
            </div>
            <label className="mt-6 block max-w-xs">
              <span className="label">Hotel preference</span>
              <select className="field" value={s.hotelLevel} onChange={(e) => up("hotelLevel", e.target.value)}>
                <option value="3-star">Comfortable 3-star</option>
                <option value="4-star">Superior 4-star</option>
                <option value="5-star">Luxury 5-star</option>
                <option value="boutique">Boutique / characterful</option>
              </select>
            </label>
          </fieldset>
        )}

        {step === 4 && (
          <fieldset>
            <legend className="mt-1 font-display text-[28px]">What are you interested in?</legend>
            <div className="mt-6 flex flex-wrap gap-2">
              {INTEREST_OPTIONS.map((i) => (
                <button key={i} type="button" className="chip" data-active={s.interests.includes(i)} aria-pressed={s.interests.includes(i)} onClick={() => toggle("interests", i)}>{i}</button>
              ))}
            </div>
          </fieldset>
        )}

        {step === 5 && (
          <fieldset>
            <legend className="mt-1 font-display text-[28px]">Where should we send your plan?</legend>
            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              <label><span className="label">First name *</span><input className="field" autoComplete="given-name" value={s.firstName} onChange={(e) => up("firstName", e.target.value)} maxLength={80} /></label>
              <label><span className="label">Last name</span><input className="field" autoComplete="family-name" value={s.lastName} onChange={(e) => up("lastName", e.target.value)} maxLength={80} /></label>
              <label><span className="label">Email *</span><input className="field" type="email" autoComplete="email" value={s.email} onChange={(e) => up("email", e.target.value)} maxLength={200} /></label>
              <label>
                <span className="label">How should we reply?</span>
                <select className="field" value={s.preferredContact} onChange={(e) => up("preferredContact", e.target.value)}>
                  <option value="email">Email</option>
                  <option value="whatsapp">WhatsApp</option>
                  <option value="wechat">WeChat</option>
                  <option value="telegram">Telegram</option>
                  <option value="phone">Phone call</option>
                  <option value="video">Video call</option>
                </select>
              </label>
              <label><span className="label">{numberLabel}{needsNumber ? " *" : ""}</span><input className="field" type={wechat ? "text" : "tel"} autoComplete={wechat ? "off" : "tel"} placeholder={wechat ? undefined : "+1"} value={s.phone} onChange={(e) => up("phone", e.target.value)} maxLength={40} /></label>
              <label className="sm:col-span-2"><span className="label">Special requests</span><textarea className="field" rows={4} maxLength={4000} value={s.message} onChange={(e) => up("message", e.target.value)} placeholder="Celebrations, mobility needs, dietary requirements, must-sees…" /></label>
              <label className="flex items-start gap-2 text-[13px] text-stone sm:col-span-2"><input type="checkbox" checked={s.marketingOptIn} onChange={(e) => up("marketingOptIn", e.target.checked)} className="mt-0.5" /> Send me occasional China travel ideas and offers.</label>
            </div>
            <p className="mt-4 text-[12px] text-stone">We use your details only to plan your trip. See our <a href="/privacy-policy" className="underline">privacy policy</a>.</p>
          </fieldset>
        )}

        {err && <p role="alert" className="mt-5 text-[14px] text-danger">{err}</p>}
        <div className="mt-8 flex items-center justify-between border-t border-line pt-6">
          <button type="button" className="btn-outline" onClick={() => setStep((x) => Math.max(0, x - 1))} disabled={step === 0}>Back</button>
          {step < 5 ? (
            <button type="button" className="btn-primary" onClick={next}>Continue</button>
          ) : (
            <button type="button" className="btn-gold" onClick={submit} disabled={busy}>{busy ? "Sending…" : "Send my trip request"}</button>
          )}
        </div>
      </div>
    </div>
  );
}

function Counter({ label, sub, value, min, onChange }: { label: string; sub: string; value: number; min: number; onChange: (v: number) => void }) {
  return (
    <div className="flex items-center justify-between border border-line p-4">
      <div><p className="font-semibold">{label}</p><p className="text-[13px] text-stone">{sub}</p></div>
      <div className="flex items-center gap-3">
        <button type="button" className="size-9 border border-line text-lg disabled:opacity-40" onClick={() => onChange(Math.max(min, value - 1))} disabled={value <= min} aria-label={`Fewer ${label.toLowerCase()}`}>−</button>
        <span className="w-6 text-center text-lg font-semibold" aria-live="polite">{value}</span>
        <button type="button" className="size-9 border border-line text-lg" onClick={() => onChange(Math.min(40, value + 1))} aria-label={`More ${label.toLowerCase()}`}>+</button>
      </div>
    </div>
  );
}
