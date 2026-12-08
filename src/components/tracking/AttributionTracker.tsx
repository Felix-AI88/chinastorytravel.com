"use client";
import { useEffect } from "react";

const KEYS = ["utm_source", "utm_medium", "utm_campaign", "utm_term", "utm_content", "gclid", "fbclid"] as const;

function setCookie(name: string, value: string, days: number) {
  document.cookie = `${name}=${encodeURIComponent(value)}; Max-Age=${days * 86400}; Path=/; SameSite=Lax${location.protocol === "https:" ? "; Secure" : ""}`;
}
function getCookie(name: string) {
  return document.cookie.split("; ").find((c) => c.startsWith(name + "="))?.split("=")[1];
}

/**
 * Stores first-touch (cst_ft, 90 days, never overwritten) and last-touch (cst_lt, 30 days,
 * overwritten by any new campaign visit) attribution. Forms read these server-side.
 */
export function AttributionTracker() {
  useEffect(() => {
    const p = new URLSearchParams(location.search);
    const data: Record<string, string> = {};
    for (const k of KEYS) {
      const v = p.get(k);
      if (v) data[k] = v.slice(0, 200);
    }
    const external = document.referrer && !document.referrer.startsWith(location.origin);
    const hasCampaign = Object.keys(data).length > 0;
    if (external) data.referrer = document.referrer.slice(0, 300);
    data.landing = (location.pathname + location.search).slice(0, 300);
    data.firstSeen = new Date().toISOString();
    if (!getCookie("cst_ft")) setCookie("cst_ft", JSON.stringify(data), 90);
    if (hasCampaign || external || !getCookie("cst_lt")) setCookie("cst_lt", JSON.stringify(data), 30);
  }, []);
  return null;
}
