"use client";
import { useState } from "react";

export const CONTACT_METHODS = [
  { value: "email", label: "Email", field: "Phone / WhatsApp" },
  { value: "whatsapp", label: "WhatsApp", field: "WhatsApp number" },
  { value: "wechat", label: "WeChat", field: "WeChat ID" },
  { value: "telegram", label: "Telegram", field: "Telegram username" },
  { value: "phone", label: "Phone call", field: "Phone number" },
] as const;

/** "How should we reply?" plus the matching number/ID field. Submits preferredContact and phone or wechatId. */
export function ContactPreference({ phoneRequired = false }: { phoneRequired?: boolean }) {
  const [pref, setPref] = useState<string>("email");
  const m = CONTACT_METHODS.find((x) => x.value === pref) ?? CONTACT_METHODS[0];
  const required = phoneRequired || pref !== "email";
  const wechat = pref === "wechat" || pref === "telegram";
  return (
    <>
      <label className="block">
        <span className="label">How should we reply?</span>
        <select name="preferredContact" className="field" value={pref} onChange={(e) => setPref(e.target.value)}>
          {CONTACT_METHODS.map((x) => <option key={x.value} value={x.value}>{x.label}</option>)}
        </select>
      </label>
      <label className="block">
        <span className="label">{m.field}{required ? " *" : ""}</span>
        <input key={pref} name={wechat ? pref + "Id" : "phone"} type={wechat ? "text" : "tel"} required={required} maxLength={40} autoComplete={wechat ? "off" : "tel"} className="field" placeholder={wechat ? undefined : "+1"} />
      </label>
    </>
  );
}
