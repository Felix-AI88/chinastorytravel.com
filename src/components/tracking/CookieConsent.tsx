"use client";
import Link from "next/link";
import { useEffect, useState } from "react";

type W = Window & { gtag?: (...a: unknown[]) => void; fbq?: unknown };

function loadMetaPixel(id: string) {
  const w = window as W & { _fbq?: unknown };
  if (w.fbq) return;
  /* eslint-disable */
  // Official Meta Pixel base code (loaded only after consent).
  (function (f: any, b: Document, e: string, v: string) {
    if (f.fbq) return;
    const n: any = (f.fbq = function () {
      n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments);
    });
    if (!f._fbq) f._fbq = n;
    n.push = n;
    n.loaded = true;
    n.version = "2.0";
    n.queue = [];
    const t = b.createElement(e) as HTMLScriptElement;
    t.async = true;
    t.src = v;
    const s = b.getElementsByTagName(e)[0];
    s.parentNode!.insertBefore(t, s);
  })(window, document, "script", "https://connect.facebook.net/en_US/fbevents.js");
  (w.fbq as any)("init", id);
  (w.fbq as any)("track", "PageView");
}

export function CookieConsent({ metaPixelId }: { metaPixelId: string | null }) {
  const [choice, setChoice] = useState<string | null | undefined>(undefined);

  useEffect(() => {
    const c = localStorage.getItem("cst_consent");
    setChoice(c);
    if (c === "granted" && metaPixelId) loadMetaPixel(metaPixelId);
    const open = () => setChoice(null);
    window.addEventListener("cst:open-consent", open);
    return () => window.removeEventListener("cst:open-consent", open);
  }, [metaPixelId]);

  const decide = (v: "granted" | "denied") => {
    localStorage.setItem("cst_consent", v);
    setChoice(v);
    const w = window as W;
    w.gtag?.("consent", "update", { ad_storage: v, ad_user_data: v, ad_personalization: v, analytics_storage: v });
    if (v === "granted" && metaPixelId) loadMetaPixel(metaPixelId);
  };

  if (choice !== null) return null;
  return (
    <div role="dialog" aria-label="Cookie preferences" className="fixed inset-x-3 bottom-3 z-[60] mx-auto max-w-xl border border-line bg-white p-5 shadow-xl sm:bottom-5">
      <p className="text-sm leading-relaxed text-ink/80">
        We use cookies to understand how our site is used and to measure our advertising. You can accept or decline non-essential cookies.
        See our <Link href="/privacy-policy#cookies" className="link">privacy &amp; cookie policy</Link>.
      </p>
      <div className="mt-4 flex gap-2">
        <button className="btn-primary !py-2" onClick={() => decide("granted")}>Accept</button>
        <button className="btn-outline !py-2" onClick={() => decide("denied")}>Decline</button>
      </div>
    </div>
  );
}

export function CookieSettingsLink() {
  return (
    <button type="button" className="hover:text-white" onClick={() => window.dispatchEvent(new Event("cst:open-consent"))}>
      Cookie settings
    </button>
  );
}
