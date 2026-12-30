"use client";
/**
 * Static-site inquiry delivery (no backend).
 *
 * 1. If NEXT_PUBLIC_FORM_ENDPOINT is set (e.g. https://api.web3forms.com/submit or a Formspree URL),
 *    the inquiry is POSTed there and the service emails it to the inbox you registered with it.
 *    NEXT_PUBLIC_FORM_ACCESS_KEY is sent as `access_key` (Web3Forms). Both values are public by design.
 * 2. Otherwise the visitor's email app opens with the inquiry pre-filled to the contact address,
 *    and the thank-you page shows the text so it can be copied if no email app is set up.
 */
import { defaultSiteConfig as siteConfig } from "@/config/site";

// Web3Forms access key for inquiry@chinastorytravel.com (public by design). Override with env vars if needed.
const ENDPOINT = process.env.NEXT_PUBLIC_FORM_ENDPOINT || "https://api.web3forms.com/submit";
const ACCESS_KEY = process.env.NEXT_PUBLIC_FORM_ACCESS_KEY || "660b7a74-94c1-400d-8399-defccb890ed8";

export const formServiceConfigured = () => !!ENDPOINT;

function makeRef() {
  const a = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  const r = crypto.getRandomValues(new Uint8Array(6));
  return `CST-${Array.from(r, (n) => a[n % a.length]).join("")}`;
}

function attribution() {
  try {
    const m = document.cookie.match(/(?:^|; )cst_lt=([^;]*)/);
    return m ? (JSON.parse(decodeURIComponent(m[1])) as Record<string, string>) : {};
  } catch {
    return {};
  }
}

export type InquiryResult = { ok: true; ref: string; mode: "form" | "email"; accepted: boolean } | { ok: false; error: string };

export async function sendInquiry(kind: string, fields: Record<string, unknown>, opts: { honeypot?: string } = {}): Promise<InquiryResult> {
  if (opts.honeypot) return { ok: true, ref: makeRef(), mode: "form", accepted: false }; // silently drop bots
  const ref = makeRef();
  const clean: Record<string, string> = {};
  for (const [k, v] of Object.entries(fields)) {
    if (v === undefined || v === null || v === "" || (Array.isArray(v) && !v.length)) continue;
    clean[k] = Array.isArray(v) ? v.join(", ") : String(v);
  }
  const src = attribution();
  const name = [clean.firstName, clean.lastName].filter(Boolean).join(" ");
  const subject = `[${ref}] ${kind}${name ? ` — ${name}` : ""}`;
  const lines = [
    `Reference: ${ref}`,
    `Request type: ${kind}`,
    ...Object.entries(clean).map(([k, v]) => `${k.replace(/([A-Z])/g, " $1").replace(/^./, (c) => c.toUpperCase())}: ${v}`),
    `Page: ${location.href}`,
    ...(src.utm_source || src.referrer ? [`Source: ${[src.utm_source, src.utm_medium, src.utm_campaign].filter(Boolean).join(" / ") || src.referrer}`] : []),
  ];
  const text = lines.join("\n");
  try {
    sessionStorage.setItem("cst_last_inquiry", JSON.stringify({ ref, subject, text }));
  } catch {}

  if (ENDPOINT) {
    try {
      const web3 = new URL(ENDPOINT, location.href).hostname === "api.web3forms.com";
      const payload = {
        ...(ACCESS_KEY ? { access_key: ACCESS_KEY } : {}),
        subject,
        from_name: siteConfig.brandName,
        email: clean.email,
        replyto: clean.email,
        name,
        message: text,
        ...clean,
        botcheck: "",
        reference: ref,
        utm: JSON.stringify(src),
      };
      const form = new FormData();
      if (web3) {
        for (const [key, value] of Object.entries(payload)) {
          if (value != null) form.append(key, String(value));
        }
      }
      const res = await fetch(ENDPOINT, {
        method: "POST",
        headers: web3 ? { Accept: "application/json" } : { "Content-Type": "application/json", Accept: "application/json" },
        body: web3 ? form : JSON.stringify(payload),
      });
      if (res.ok) {
        const receipt = await res.json().catch(() => null);
        const accepted = web3
          ? receipt?.success === true
          : receipt?.success !== false && receipt?.ok !== false;
        if (accepted) return { ok: true, ref, mode: "form", accepted: true };
      }
    } catch {}
    // fall through to the email app if the form service is unreachable
  }
  const href = `mailto:${siteConfig.contact.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(text)}`;
  window.location.href = href;
  return { ok: true, ref, mode: "email", accepted: false };
}

export function honeypotValue() {
  return (document.getElementById("company_website_hp") as HTMLInputElement | null)?.value ?? "";
}
