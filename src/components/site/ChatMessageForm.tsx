"use client";
import { useState } from "react";
import { sendInquiry } from "@/lib/submit";
import { trackEvent } from "@/lib/track-client";

const METHODS = [
  { value: "email", label: "Email", field: "Your email", type: "email", auto: "email" },
  { value: "whatsapp", label: "WhatsApp", field: "Your WhatsApp number", type: "tel", auto: "tel" },
  { value: "wechat", label: "WeChat", field: "Your WeChat ID", type: "text", auto: "off" },
  { value: "telegram", label: "Telegram", field: "Your Telegram username", type: "text", auto: "off" },
];

/** Sends the visitor's chat questions, with their contact details, to the team inbox. */
export function ChatMessageForm({ questions, onSent }: { questions: string[]; onSent: (text: string) => void }) {
  const [method, setMethod] = useState("email");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const m = METHODS.find((x) => x.value === method)!;

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (busy) return;
    const fd = new FormData(e.currentTarget);
    const contact = String(fd.get("contact") ?? "").trim();
    if (!contact) return setErr(`Please enter ${m.field.toLowerCase()}.`);
    setBusy(true);
    setErr(null);
    const res = await sendInquiry("Chat message", {
      firstName: fd.get("firstName"),
      preferredContact: method,
      email: method === "email" ? contact : undefined,
      phone: method === "whatsapp" ? contact : undefined,
      wechatId: method === "wechat" ? contact : undefined,
      telegramId: method === "telegram" ? contact : undefined,
      chatMessages: questions.join(" | "),
      source: "chat",
    });
    setBusy(false);
    if (!res.ok) return setErr(res.error);
    if (res.accepted) trackEvent("generate_lead", { form: "chat", currency: "USD", value: 0 });
    onSent(
      res.mode === "form"
        ? `Thank you! Your message has reached our team. An advisor will reply within 24 hours. Your reference is ${res.ref}.`
        : "We couldn't send your message automatically. Your email app should have opened with it filled in. Please press Send there so it reaches us.",
    );
  }

  return (
    <form onSubmit={onSubmit} className="space-y-2 rounded border border-gold bg-white p-3">
      <p className="font-semibold">Send this to a travel advisor</p>
      <p className="text-[13px] text-stone">Your question hasn&apos;t been sent yet. Tell us where to reply.</p>
      <label className="block"><span className="sr-only">Your name</span><input name="firstName" required maxLength={80} autoComplete="given-name" className="field !py-2" placeholder="Your name" /></label>
      <div className="grid grid-cols-[110px_1fr] gap-2">
        <label><span className="sr-only">Reply by</span>
          <select className="field !px-2 !py-2" value={method} onChange={(e) => setMethod(e.target.value)}>{METHODS.map((x) => <option key={x.value} value={x.value}>{x.label}</option>)}</select>
        </label>
        <label><span className="sr-only">{m.field}</span><input key={method} name="contact" type={m.type} required maxLength={200} autoComplete={m.auto} className="field !py-2" placeholder={m.field} /></label>
      </div>
      {err && <p role="alert" className="text-[13px] text-danger">{err}</p>}
      <button className="btn-primary w-full !py-2" disabled={busy}>{busy ? "Sending…" : "Send my message"}</button>
      <p className="text-[12px] text-stone">We use this only to answer you. <a href="/privacy-policy" className="underline">Privacy policy</a></p>
    </form>
  );
}
