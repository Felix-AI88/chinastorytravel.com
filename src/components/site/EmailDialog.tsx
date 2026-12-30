"use client";
import { useEffect, useRef, useState } from "react";
import { X } from "lucide-react";
import { sendInquiry } from "@/lib/submit";
import { trackEvent } from "@/lib/track-client";

/**
 * Opens a message form when a visitor clicks one of our email links. Many visitors have no email app set up,
 * so a plain mailto: link does nothing for them. Without JavaScript the links still work as mailto:.
 */
export function EmailDialog({ email }: { email: string }) {
  const ref = useRef<HTMLDialogElement>(null);
  const [subject, setSubject] = useState("");
  const [formKey, setFormKey] = useState(0);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [result, setResult] = useState<{ ref: string; mode: "form" | "email" } | null>(null);

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as Element | null)?.closest?.("a[href^='mailto:']");
      const href = a?.getAttribute("href") ?? "";
      const [to, query = ""] = href.slice("mailto:".length).split("?");
      const q = new URLSearchParams(query);
      // Links that already carry a full message (thank-you page backup) must keep opening the email app.
      if (!a || decodeURIComponent(to) !== email || q.has("body") || location.pathname.startsWith("/inquiry/")) return;
      e.preventDefault();
      setSubject(q.get("subject") ?? "");
      setFormKey((k) => k + 1);
      setErr(null);
      setResult(null);
      ref.current?.showModal();
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, [email]);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (busy) return;
    const fd = new FormData(e.currentTarget);
    setBusy(true);
    setErr(null);
    const res = await sendInquiry("Email message", {
      firstName: fd.get("firstName"),
      email: fd.get("email"),
      about: subject,
      visitorMessage: fd.get("visitorMessage"),
      source: "email-link",
    });
    setBusy(false);
    if (!res.ok) return setErr(res.error);
    if (res.accepted) trackEvent("generate_lead", { form: "email_link", currency: "USD", value: 0 });
    setResult(res);
  }

  return (
    <dialog
      ref={ref}
      aria-labelledby="email-dialog-title"
      className="m-auto max-h-[92vh] w-[calc(100%-32px)] max-w-lg overflow-y-auto border border-line bg-white p-6 text-ink shadow-2xl backdrop:bg-black/55 sm:p-8"
      onClick={(e) => {
        if (e.target === ref.current) {
          const r = ref.current.getBoundingClientRect();
          if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) ref.current.close();
        }
      }}
    >
      <div className="flex items-start justify-between gap-4">
        <h2 id="email-dialog-title" className="text-[28px] leading-tight">{result?.mode === "form" ? "Message sent" : "Send us a message"}</h2>
        <button type="button" onClick={() => ref.current?.close()} aria-label="Close" className="p-1"><X size={22} /></button>
      </div>
      {result ? (
        <div className="mt-4 space-y-4" role="status">
          {result.mode === "form" ? (
            <p>Thank you! We&apos;ll reply by email within 24 hours. Your reference is <strong>{result.ref}</strong>.</p>
          ) : (
            <p>We couldn&apos;t send your message automatically. If your email app opened, please press Send there. If not, write to <strong className="break-all">{email}</strong>.</p>
          )}
          <button type="button" className="btn-primary" onClick={() => ref.current?.close()}>Close</button>
        </div>
      ) : (
        <form key={formKey} onSubmit={onSubmit} className="mt-3 space-y-4">
          <p className="text-[15px] text-stone">{subject ? <>About: <strong className="text-ink">{subject}</strong>. </> : null}We reply by email within 24 hours.</p>
          <label className="block"><span className="label">Your name *</span><input name="firstName" required maxLength={80} autoComplete="name" className="field" /></label>
          <label className="block"><span className="label">Your email *</span><input name="email" type="email" required maxLength={200} autoComplete="email" className="field" /></label>
          <label className="block"><span className="label">Message *</span><textarea name="visitorMessage" required rows={5} maxLength={4000} className="field" placeholder="Where would you like to go, and when?" /></label>
          {err && <p role="alert" className="text-[14px] text-danger">{err}</p>}
          <button className="btn-primary w-full" disabled={busy}>{busy ? "Sending…" : "Send message"}</button>
          <p className="text-[12px] text-stone">Prefer your own email app? Write to <span className="select-all break-all">{email}</span>. See our <a href="/privacy-policy" className="underline">privacy policy</a>.</p>
        </form>
      )}
    </dialog>
  );
}
