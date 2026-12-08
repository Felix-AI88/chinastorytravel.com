"use client";
import { useEffect, useRef } from "react";

/** Anti-spam helpers: a hidden honeypot field and the time the form was opened. */
export function useFormGuard() {
  const started = useRef(0);
  useEffect(() => {
    started.current = Date.now();
  }, []);
  return {
    guard: () => ({ startedAt: started.current, company_website: (document.getElementById("company_website_hp") as HTMLInputElement | null)?.value ?? "" }),
  };
}

export function Honeypot() {
  return (
    <div aria-hidden className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
      <label htmlFor="company_website_hp">Company website</label>
      <input id="company_website_hp" name="company_website" tabIndex={-1} autoComplete="off" />
    </div>
  );
}

export async function postJson<T = any>(url: string, body: unknown): Promise<{ ok: boolean; data: T & { error?: string } }> {
  try {
    const res = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
    const data = await res.json().catch(() => ({}));
    return { ok: res.ok, data };
  } catch {
    return { ok: false, data: { error: "Network error — please try again or email us." } as any };
  }
}
