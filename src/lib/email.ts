import "server-only";
import { db, schema } from "./db";
import { getSiteConfig } from "./settings";
import { escapeHtml } from "./utils";

export type EmailInput = {
  to: string;
  subject: string;
  template: string;
  heading: string;
  paragraphs: string[]; // plain text; escaped
  cta?: { label: string; url: string };
  footerNote?: string;
  leadId?: number;
  bookingId?: number;
  replyTo?: string;
};

export function isEmailConfigured() {
  return !!process.env.RESEND_API_KEY;
}

async function render(e: EmailInput) {
  const site = await getSiteConfig();
  const p = e.paragraphs.map((t) => `<p style="margin:0 0 14px;line-height:1.6">${escapeHtml(t).replace(/\n/g, "<br>")}</p>`).join("");
  const cta = e.cta
    ? `<p style="margin:24px 0"><a href="${escapeHtml(e.cta.url)}" style="background:#1d3b33;color:#fff;padding:12px 22px;text-decoration:none;border-radius:3px;display:inline-block;font-weight:600">${escapeHtml(e.cta.label)}</a></p>`
    : "";
  return `<!doctype html><html><body style="margin:0;background:#f6f2ea;font-family:-apple-system,Segoe UI,Helvetica,Arial,sans-serif;color:#1f1f1d">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td align="center" style="padding:32px 16px">
<table role="presentation" width="600" style="max-width:600px;background:#fff;border:1px solid #e6e0d4" cellpadding="0" cellspacing="0">
<tr><td style="padding:24px 32px;border-bottom:1px solid #e6e0d4;font-family:Georgia,serif;font-size:20px;color:#1d3b33">${escapeHtml(site.brandName)}</td></tr>
<tr><td style="padding:32px">
<h1 style="font-family:Georgia,serif;font-weight:500;font-size:24px;margin:0 0 18px">${escapeHtml(e.heading)}</h1>${p}${cta}
${e.footerNote ? `<p style="font-size:13px;color:#6b665c;margin-top:24px">${escapeHtml(e.footerNote)}</p>` : ""}
</td></tr>
<tr><td style="padding:20px 32px;border-top:1px solid #e6e0d4;font-size:12px;color:#6b665c">${escapeHtml(site.brandName)} · ${escapeHtml(site.contact.email)} · <a href="${site.siteUrl}" style="color:#6b665c">${site.siteUrl.replace(/^https?:\/\//, "")}</a></td></tr>
</table></td></tr></table></body></html>`;
}

/**
 * Sends via Resend when RESEND_API_KEY is set. Otherwise records the message in the email log
 * with status "not_configured" — it is NOT reported as sent.
 */
export async function sendEmail(e: EmailInput) {
  const html = await render(e);
  const base = { to: e.to, subject: e.subject, template: e.template, html, leadId: e.leadId, bookingId: e.bookingId };
  if (!isEmailConfigured()) {
    await db.insert(schema.emailLog).values({ ...base, status: "not_configured" });
    if (process.env.NODE_ENV !== "production") console.info(`[email:not_configured] to=${e.to} subject="${e.subject}"${e.cta ? " link=" + e.cta.url : ""}`);
    return { ok: false as const, status: "not_configured" as const };
  }
  const site = await getSiteConfig();
  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from: process.env.EMAIL_FROM ?? `${site.brandName} <${site.contact.email}>`,
        to: [e.to],
        subject: e.subject,
        html,
        reply_to: e.replyTo ?? site.contact.email,
      }),
    });
    const json = (await res.json().catch(() => ({}))) as { id?: string; message?: string };
    if (!res.ok) throw new Error(json.message ?? `Resend HTTP ${res.status}`);
    await db.insert(schema.emailLog).values({ ...base, status: "sent", providerId: json.id });
    return { ok: true as const, status: "sent" as const };
  } catch (err) {
    await db.insert(schema.emailLog).values({ ...base, status: "failed", error: String(err) });
    return { ok: false as const, status: "failed" as const };
  }
}

export async function notifyStaff(subject: string, paragraphs: string[], link?: string, leadId?: number, bookingId?: number) {
  const to = process.env.STAFF_NOTIFY_EMAIL ?? (await getSiteConfig()).contact.email;
  const site = await getSiteConfig();
  return sendEmail({
    to,
    subject: `[${site.brandShort}] ${subject}`,
    template: "staff_notification",
    heading: subject,
    paragraphs,
    cta: link ? { label: "Open in admin", url: site.siteUrl + link } : undefined,
    leadId,
    bookingId,
  });
}
