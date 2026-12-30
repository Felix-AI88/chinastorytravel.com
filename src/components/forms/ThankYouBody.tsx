"use client";
import { PlainHeader } from "@/components/site/PageHero";
import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { defaultSiteConfig as site } from "@/config/site";

export function ThankYouHeading() {
  const sp = useSearchParams();
  const valid = /^CST-[A-Z0-9]{6}$/.test(sp.get("ref") ?? "");
  if (sp.get("mode") === "email")
    return <PlainHeader eyebrow="Submission not confirmed" title="Open your email app to finish sending" />;
  if (!valid || sp.get("mode") !== "form")
    return <PlainHeader title="We can’t confirm your request" />;
  const type = sp.get("type");
  return <PlainHeader eyebrow={type === "booking" ? "Booking request" : type === "consultation" ? "Advisor call requested" : "Request received"}
    title="Thank you — we'll be in touch within 24 hours" />;
}

export function ThankYouBody() {
  const sp = useSearchParams();
  const ref = sp.get("ref");
  const mode = sp.get("mode");
  const safeRef = ref && /^CST-[A-Z0-9]{6}$/.test(ref) ? ref : null;
  const [saved, setSaved] = useState<{ ref: string; subject: string; text: string } | null>(null);
  const [copied, setCopied] = useState(false);
  useEffect(() => {
    try {
      const s = JSON.parse(sessionStorage.getItem("cst_last_inquiry") ?? "null");
      if (s && s.ref === safeRef) setSaved(s);
    } catch {}
  }, [safeRef]);

  return (
    <>
      {(mode === "email" || (mode === "form" && safeRef)) && (
        <div className="border border-line bg-white p-6">
          {safeRef && <p>Your reference number: <strong className="whitespace-nowrap font-mono text-[20px] tracking-wider">{safeRef}</strong></p>}
          {mode === "email" ? (
            <p className="mt-2 text-[15px] text-ink/80">
              If you haven’t already sent your request, email it to <a className="link" href={`mailto:${site.contact.email}`}>{site.contact.email}</a> and <strong>press Send</strong>.
              {saved?.ref === safeRef && saved ? " If no draft opened, copy the text below into a new email." : " Include your trip details and preferred contact information."}
            </p>
          ) : (
            <p className="mt-2 text-[15px] text-ink/80">Your request has been sent to our team. Please quote this number in any messages.</p>
          )}
          {mode === "email" && saved && saved.ref === safeRef && (
            <div className="mt-4">
              <textarea readOnly rows={8} value={`To: ${site.contact.email}\nSubject: ${saved.subject}\n\n${saved.text}`} className="field font-mono text-[12px]" />
              <div className="mt-2 flex flex-wrap gap-2">
                <button
                  type="button"
                  className="btn-outline !py-2"
                  onClick={async () => {
                    await navigator.clipboard.writeText(`${saved.subject}\n\n${saved.text}`);
                    setCopied(true);
                  }}
                >
                  {copied ? "Copied ✓" : "Copy text"}
                </button>
                <a className="btn-primary !py-2" href={`mailto:${site.contact.email}?subject=${encodeURIComponent(saved.subject)}&body=${encodeURIComponent(saved.text)}`}>Open email again</a>
              </div>
            </div>
          )}
        </div>
      )}
      {mode === "form" && safeRef && (
        <section className="mt-10">
          <h2 className="text-[28px]">What happens next</h2>
          <p>An advisor will review your request and reply using your preferred contact method. Nothing is booked or charged until you confirm in writing.</p>
        </section>
      )}
    </>
  );
}
