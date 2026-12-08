"use client";
import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { defaultSiteConfig as site } from "@/config/site";

export function ThankYouHeading() {
  const sp = useSearchParams();
  return <>{sp.get("type") === "booking" ? "Booking request" : sp.get("type") === "consultation" ? "Advisor call requested" : "Request received"}</>;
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
      {safeRef && (
        <div className="border border-line bg-white p-6">
          <p>Your reference number: <strong className="font-mono text-[20px] tracking-wider">{safeRef}</strong></p>
          {mode === "email" ? (
            <p className="mt-2 text-[15px] text-ink/80">
              Your email app should have opened with your request addressed to <a className="link" href={`mailto:${site.contact.email}`}>{site.contact.email}</a> — <strong>please press Send</strong> so it reaches us.
              If nothing opened, copy the text below and email it to us.
            </p>
          ) : (
            <p className="mt-2 text-[15px] text-ink/80">Your request has been sent to our team. Please quote this number in any messages.</p>
          )}
          {mode === "email" && saved && (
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
    </>
  );
}
