"use client";

type Win = Window & { dataLayer?: unknown[]; gtag?: (...a: unknown[]) => void; fbq?: (...a: unknown[]) => void; __cstAds?: { id?: string | null; lead?: string | null; booking?: string | null } };

/** Pushes a GA4/GTM event and, where configured, Google Ads + Meta Pixel conversions. */
export function trackEvent(name: "generate_lead" | "begin_checkout" | "purchase" | "contact" | "view_item" | "sign_up", params: Record<string, unknown> = {}) {
  if (typeof window === "undefined") return;
  const w = window as Win;
  w.dataLayer = w.dataLayer || [];
  w.dataLayer.push({ event: name, ...params });
  if (w.gtag) {
    w.gtag("event", name, params);
    const ads = w.__cstAds;
    if (ads?.id) {
      if (name === "generate_lead" && ads.lead) w.gtag("event", "conversion", { send_to: `${ads.id}/${ads.lead}`, value: params.value, currency: "USD" });
      if (name === "purchase" && ads.booking)
        w.gtag("event", "conversion", { send_to: `${ads.id}/${ads.booking}`, value: params.value, currency: "USD", transaction_id: params.transaction_id });
    }
  }
  if (w.fbq) {
    const map: Record<string, string> = { generate_lead: "Lead", begin_checkout: "InitiateCheckout", purchase: "Purchase", contact: "Contact", view_item: "ViewContent" };
    if (map[name]) w.fbq("track", map[name], params.value ? { value: params.value, currency: "USD" } : {});
  }
}
