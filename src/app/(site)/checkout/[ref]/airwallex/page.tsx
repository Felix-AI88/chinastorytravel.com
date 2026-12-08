import Script from "next/script";
import { loadPaymentPage } from "@/lib/checkout-page";
import { PlainHeader } from "@/components/site/PageHero";
import { usdCents } from "@/lib/utils";

export const dynamic = "force-dynamic";
export const metadata = { robots: { index: false } };

/**
 * Airwallex Hosted Payment Page redirect (interface reserved).
 * Confirm SDK usage against Airwallex docs for your account before enabling the provider.
 */
export default async function AirwallexPage({ params, searchParams }: { params: Promise<{ ref: string }>; searchParams: Promise<{ t?: string; payment?: string }> }) {
  const [{ ref }, sp] = await Promise.all([params, searchParams]);
  const { b, p } = await loadPaymentPage(ref, sp.t, sp.payment, "airwallex");
  const clientSecret = (p.raw as { clientSecret?: string } | null)?.clientSecret ?? "";
  const env = process.env.AIRWALLEX_ENV === "prod" ? "prod" : "demo";
  const cfg = JSON.stringify({ env, intent_id: p.providerRef, client_secret: clientSecret, currency: "USD", successUrl: p.checkoutUrl?.replace(/\/checkout\/.*/, `/booking/confirmation/${b.ref}?t=${sp.t}&payment=${p.id}`) }).replace(/</g, "\\u003c");
  return (
    <>
      <PlainHeader title="Redirecting to secure payment…" eyebrow={`Booking ${b.ref}`} />
      <div className="container-x py-12">
        <p>Amount: {usdCents(p.amountCents)}. If you are not redirected, please return to checkout and choose another method.</p>
      </div>
      <Script src="https://checkout.airwallex.com/assets/elements.bundle.min.js" strategy="afterInteractive" />
      <Script id="awx" strategy="afterInteractive">{`(function w(){var A=window.Airwallex;if(!A){return setTimeout(w,200)}var c=${cfg};A.init({env:c.env,origin:location.origin});A.redirectToCheckout({env:c.env,mode:'payment',intent_id:c.intent_id,client_secret:c.client_secret,currency:c.currency,successUrl:location.origin+c.successUrl.replace(/^https?:\\/\\/[^/]+/,'')});})();`}</Script>
    </>
  );
}
