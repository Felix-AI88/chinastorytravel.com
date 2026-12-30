"use client";
import { trackEvent } from "@/lib/track-client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Honeypot } from "./useFormGuard";
import { sendInquiry, honeypotValue } from "@/lib/submit";

const fields = [
  ["passportCountry","Passport country","United States"],
  ["previousStop","Last stop before mainland China","Los Angeles, USA"],
  ["mainlandRoute","All mainland stops and entry / exit airports","Beijing (PEK), Xi’an, Shanghai (PVG)"],
  ["nextStop","First stop after mainland China","Tokyo, Japan"]
];
export function RouteCheck(){
  const [method,setMethod]=useState("Email");
  const [busy,setBusy]=useState(false);
  const [error,setError]=useState("");
  const router=useRouter();
  async function submit(e:React.FormEvent<HTMLFormElement>){
    e.preventDefault();
    const data=new FormData(e.currentTarget);
    if(String(data.get("departure"))<=String(data.get("arrival"))) return setError("Departure must be after arrival.");
    setError("");
    setBusy(true);
    try {
      const result=await sendInquiry("Transit route check",Object.fromEntries(data),{honeypot:honeypotValue()});
      if(!result.ok) return setError(result.error);
      if (result.accepted) trackEvent("generate_lead", { form: "transit_route", currency: "USD", value: 0 });
      router.push(`/inquiry/thank-you?ref=${result.ref}&mode=${result.mode}`);
    } finally { setBusy(false); }
  }
  return <section id="route-check" className="scroll-mt-32 mt-10 border border-pine/20 p-6">
    <h2 className="text-[30px]">Will my route work?</h2>
    <p>Include connecting flights. No passport number needed. Border officers make the final decision.</p>
    <form className="relative mt-6 grid gap-4 md:grid-cols-2" onSubmit={submit}>
      <Honeypot />
      {fields.map(([name,label,hint])=><label key={name}><span className="label">{label}</span><input className="field" required pattern=".*\S.*" name={name} maxLength={240} placeholder={hint}/></label>)}
      {["arrival","departure"].map(name=><label key={name}><span className="label">China {name} (local time)</span><input className="field min-w-0" type="datetime-local" name={name} required/></label>)}
      <label><span className="label">Onward ticket</span><select name="onwardTicket" className="field"><option>Still planning</option><option>Confirmed</option></select></label>
      <label><span className="label">Reply by</span><select name="preferredContact" className="field" value={method} onChange={e=>setMethod(e.target.value)}><option>Email</option><option>WhatsApp</option><option>Telegram</option></select></label>
      <label><span className="label">{method==="Telegram"?"Telegram username":method==="Email"?"Email address":"WhatsApp number"}</span>
      <input key={method} required className="field" name={method.toLowerCase()} maxLength={160} type={method==="Email"?"email":method==="WhatsApp"?"tel":"text"} pattern={method==="Telegram"?"@?[A-Za-z0-9_]{5,32}":method==="WhatsApp"?"[+0-9() ]{7,25}":undefined} placeholder={method==="Telegram"?"@yourusername":method==="WhatsApp"?"+1 202 555 0123":"you@example.com"}/></label>
      <button disabled={busy} className="btn-primary self-end">{busy?"Sending…":"Request a free route check"}</button>
      {error && <p role="alert">{error}</p>}
    </form>
    <p className="mt-4">Prefer to chat directly? <a className="link" href="https://t.me/Felix2008650" target="_blank" rel="noopener noreferrer">Telegram: @Felix2008650</a></p>
  </section>;
}
