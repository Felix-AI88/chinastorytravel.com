import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";
import { getBusinessSettings, getSiteConfig } from "./settings";

/**
 * Payment providers. All card data is entered on the provider's hosted page
 * (Stripe Checkout / PayPal / Airwallex Hosted Payment Page). This site never sees
 * or stores card numbers.
 */
export type ProviderId = "stripe" | "paypal" | "airwallex" | "bank_transfer" | "dev_simulator";

export type ProviderStatus = {
  id: ProviderId;
  label: string;
  configured: boolean;
  enabled: boolean;
  testMode: boolean;
  note?: string;
};

export const devSimulatorAllowed = () =>
  process.env.NODE_ENV !== "production" && process.env.PAYMENTS_DEV_SIMULATOR === "true";

export async function providerStatuses(): Promise<ProviderStatus[]> {
  const biz = await getBusinessSettings();
  const enabled = new Set(biz.enabledPaymentProviders);
  const stripeKey = process.env.STRIPE_SECRET_KEY ?? "";
  const list: ProviderStatus[] = [
    {
      id: "stripe",
      label: "Credit or debit card (Stripe)",
      configured: !!stripeKey,
      enabled: enabled.has("stripe"),
      testMode: !stripeKey.startsWith("sk_live_"),
      note: !stripeKey ? "STRIPE_SECRET_KEY not configured" : undefined,
    },
    {
      id: "paypal",
      label: "PayPal",
      configured: !!(process.env.PAYPAL_CLIENT_ID && process.env.PAYPAL_CLIENT_SECRET),
      enabled: enabled.has("paypal"),
      testMode: process.env.PAYPAL_ENV !== "live",
      note: !process.env.PAYPAL_CLIENT_ID ? "PayPal credentials not configured" : undefined,
    },
    {
      id: "airwallex",
      label: "Card (Airwallex)",
      configured: !!(process.env.AIRWALLEX_CLIENT_ID && process.env.AIRWALLEX_API_KEY),
      enabled: enabled.has("airwallex"),
      testMode: process.env.AIRWALLEX_ENV !== "prod",
      note: "Interface reserved — verify with your Airwallex account before enabling",
    },
    { id: "bank_transfer", label: "International bank transfer (USD)", configured: true, enabled: enabled.has("bank_transfer"), testMode: false },
  ];
  if (devSimulatorAllowed())
    list.push({ id: "dev_simulator", label: "TEST MODE — simulate a payment (no money moves)", configured: true, enabled: true, testMode: true });
  return list;
}

export async function availableProviders() {
  return (await providerStatuses()).filter((p) => p.enabled && p.configured);
}

export type CheckoutRequest = {
  paymentId: number;
  amountCents: number;
  description: string;
  bookingRef: string;
  customerEmail: string;
  successUrl: string;
  cancelUrl: string;
};

/* ------------------------------ Stripe ------------------------------ */

async function stripeApi(path: string, body?: Record<string, string>, method = "POST") {
  const res = await fetch(`https://api.stripe.com/v1/${path}`, {
    method,
    headers: {
      Authorization: `Bearer ${process.env.STRIPE_SECRET_KEY}`,
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: body ? new URLSearchParams(body).toString() : undefined,
  });
  const json = (await res.json()) as any;
  if (!res.ok) throw new Error(json?.error?.message ?? `Stripe HTTP ${res.status}`);
  return json;
}

export async function stripeCreateCheckout(r: CheckoutRequest) {
  const site = await getSiteConfig();
  const session = await stripeApi("checkout/sessions", {
    mode: "payment",
    "line_items[0][price_data][currency]": "usd",
    "line_items[0][price_data][unit_amount]": String(r.amountCents),
    "line_items[0][price_data][product_data][name]": r.description,
    "line_items[0][quantity]": "1",
    customer_email: r.customerEmail,
    client_reference_id: r.bookingRef,
    "metadata[payment_id]": String(r.paymentId),
    "metadata[booking_ref]": r.bookingRef,
    "payment_intent_data[metadata][payment_id]": String(r.paymentId),
    "payment_intent_data[description]": `${site.brandName} ${r.bookingRef}`,
    success_url: `${r.successUrl}${r.successUrl.includes("?") ? "&" : "?"}session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: r.cancelUrl,
  });
  return { providerRef: session.id as string, redirectUrl: session.url as string };
}

export async function stripeRetrieveSession(id: string) {
  return stripeApi(`checkout/sessions/${encodeURIComponent(id)}`, undefined, "GET");
}

export async function stripeRefund(paymentIntentId: string, amountCents: number) {
  const r = await stripeApi("refunds", { payment_intent: paymentIntentId, amount: String(amountCents) });
  return r.id as string;
}

/** Verifies the Stripe-Signature header (v1 scheme, 5-minute tolerance). */
export function stripeVerifySignature(payload: string, header: string | null, secret = process.env.STRIPE_WEBHOOK_SECRET) {
  if (!header || !secret) return false;
  const parts = Object.fromEntries(header.split(",").map((p) => p.split("=") as [string, string]));
  const t = parts.t;
  const sigs = header
    .split(",")
    .filter((p) => p.startsWith("v1="))
    .map((p) => p.slice(3));
  if (!t || !sigs.length) return false;
  if (Math.abs(Date.now() / 1000 - Number(t)) > 300) return false;
  const expected = createHmac("sha256", secret).update(`${t}.${payload}`).digest("hex");
  return sigs.some((s) => s.length === expected.length && timingSafeEqual(Buffer.from(s), Buffer.from(expected)));
}

/* ------------------------------ PayPal ------------------------------ */

const paypalBase = () => (process.env.PAYPAL_ENV === "live" ? "https://api-m.paypal.com" : "https://api-m.sandbox.paypal.com");

async function paypalToken() {
  const res = await fetch(`${paypalBase()}/v1/oauth2/token`, {
    method: "POST",
    headers: {
      Authorization: "Basic " + Buffer.from(`${process.env.PAYPAL_CLIENT_ID}:${process.env.PAYPAL_CLIENT_SECRET}`).toString("base64"),
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: "grant_type=client_credentials",
  });
  const j = (await res.json()) as any;
  if (!res.ok) throw new Error(j.error_description ?? "PayPal auth failed");
  return j.access_token as string;
}

async function paypalApi(path: string, body?: unknown) {
  const res = await fetch(`${paypalBase()}${path}`, {
    method: "POST",
    headers: { Authorization: `Bearer ${await paypalToken()}`, "Content-Type": "application/json" },
    body: body ? JSON.stringify(body) : undefined,
  });
  const j = (await res.json()) as any;
  if (!res.ok) throw new Error(j?.message ?? `PayPal HTTP ${res.status}`);
  return j;
}

export async function paypalCreateOrder(r: CheckoutRequest, returnUrl: string) {
  const site = await getSiteConfig();
  const order = await paypalApi("/v2/checkout/orders", {
    intent: "CAPTURE",
    purchase_units: [
      {
        reference_id: r.bookingRef,
        custom_id: String(r.paymentId),
        description: r.description.slice(0, 127),
        amount: { currency_code: "USD", value: (r.amountCents / 100).toFixed(2) },
      },
    ],
    payment_source: {
      paypal: {
        experience_context: {
          brand_name: site.brandName.slice(0, 127),
          user_action: "PAY_NOW",
          shipping_preference: "NO_SHIPPING",
          return_url: returnUrl,
          cancel_url: r.cancelUrl,
        },
      },
    },
  });
  const link = (order.links as { rel: string; href: string }[]).find((l) => l.rel === "payer-action" || l.rel === "approve");
  if (!link) throw new Error("PayPal did not return an approval link");
  return { providerRef: order.id as string, redirectUrl: link.href };
}

export async function paypalCapture(orderId: string) {
  const r = await paypalApi(`/v2/checkout/orders/${encodeURIComponent(orderId)}/capture`);
  const capture = r?.purchase_units?.[0]?.payments?.captures?.[0];
  return { completed: r.status === "COMPLETED" && capture?.status === "COMPLETED", captureId: capture?.id as string | undefined, raw: r };
}

export async function paypalRefund(captureId: string, amountCents: number) {
  const r = await paypalApi(`/v2/payments/captures/${encodeURIComponent(captureId)}/refund`, {
    amount: { currency_code: "USD", value: (amountCents / 100).toFixed(2) },
  });
  return r.id as string;
}

/* ----------------------------- Airwallex ----------------------------- */
// Interface reserved. Requires an approved Airwallex account; test in the demo environment first.

const awxBase = () => (process.env.AIRWALLEX_ENV === "prod" ? "https://api.airwallex.com" : "https://api-demo.airwallex.com");

async function awxToken() {
  const res = await fetch(`${awxBase()}/api/v1/authentication/login`, {
    method: "POST",
    headers: { "x-client-id": process.env.AIRWALLEX_CLIENT_ID!, "x-api-key": process.env.AIRWALLEX_API_KEY!, "Content-Type": "application/json" },
  });
  const j = (await res.json()) as any;
  if (!res.ok) throw new Error(j?.message ?? "Airwallex auth failed");
  return j.token as string;
}

export async function airwallexCreateIntent(r: CheckoutRequest) {
  const res = await fetch(`${awxBase()}/api/v1/pa/payment_intents/create`, {
    method: "POST",
    headers: { Authorization: `Bearer ${await awxToken()}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      request_id: `pay-${r.paymentId}-${Date.now()}`,
      amount: r.amountCents / 100,
      currency: "USD",
      merchant_order_id: `${r.bookingRef}-${r.paymentId}`,
      descriptor: r.description.slice(0, 32),
      metadata: { payment_id: String(r.paymentId) },
      return_url: r.successUrl,
    }),
  });
  const j = (await res.json()) as any;
  if (!res.ok) throw new Error(j?.message ?? `Airwallex HTTP ${res.status}`);
  return { providerRef: j.id as string, clientSecret: j.client_secret as string };
}

export function airwallexVerifySignature(payload: string, timestamp: string | null, signature: string | null) {
  const secret = process.env.AIRWALLEX_WEBHOOK_SECRET;
  if (!secret || !timestamp || !signature) return false;
  const expected = createHmac("sha256", secret).update(timestamp + payload).digest("hex");
  return expected.length === signature.length && timingSafeEqual(Buffer.from(expected), Buffer.from(signature));
}
