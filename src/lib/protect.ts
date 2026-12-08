import "server-only";
import { headers } from "next/headers";

/* Simple fixed-window rate limiter (per server instance).
 * For multi-instance production, put Cloudflare rate-limiting rules or Upstash in front — see README. */
const buckets = new Map<string, { count: number; reset: number }>();

export async function clientIp() {
  const h = await headers();
  return (h.get("cf-connecting-ip") ?? h.get("x-forwarded-for")?.split(",")[0] ?? h.get("x-real-ip") ?? "unknown").trim();
}

export async function rateLimit(name: string, limit: number, windowSec: number) {
  const key = `${name}:${await clientIp()}`;
  const now = Date.now();
  const b = buckets.get(key);
  if (!b || b.reset < now) {
    buckets.set(key, { count: 1, reset: now + windowSec * 1000 });
    if (buckets.size > 10_000) for (const [k, v] of buckets) if (v.reset < now) buckets.delete(k);
    return true;
  }
  b.count++;
  return b.count <= limit;
}

/**
 * Spam checks for public forms:
 * - honeypot field "company_website" must be empty
 * - form must take at least 3 seconds to fill (started_at timestamp)
 * - Cloudflare Turnstile token when TURNSTILE_SECRET_KEY is configured
 */
export async function spamCheck(input: { honeypot?: unknown; startedAt?: unknown; turnstileToken?: unknown }) {
  if (input.honeypot) return "Spam detected";
  const started = Number(input.startedAt);
  if (started && Date.now() - started < 3000) return "Form submitted too quickly";
  if (process.env.TURNSTILE_SECRET_KEY) {
    if (typeof input.turnstileToken !== "string" || !input.turnstileToken) return "Please complete the verification";
    const res = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
      method: "POST",
      body: new URLSearchParams({ secret: process.env.TURNSTILE_SECRET_KEY, response: input.turnstileToken, remoteip: await clientIp() }),
    });
    const j = (await res.json()) as { success: boolean };
    if (!j.success) return "Verification failed, please try again";
  }
  return null;
}
