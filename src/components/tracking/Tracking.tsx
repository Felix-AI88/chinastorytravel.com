import Script from "next/script";
import type { TrackingSettings } from "@/config/site";

// EEA, UK and Switzerland: analytics/ads storage default to "denied" until the visitor accepts.
const CONSENT_REGIONS = [
  "AT", "BE", "BG", "HR", "CY", "CZ", "DK", "EE", "FI", "FR", "DE", "GR", "HU", "IE", "IT", "LV", "LT", "LU", "MT", "NL",
  "PL", "PT", "RO", "SK", "SI", "ES", "SE", "IS", "LI", "NO", "GB", "CH",
];

/**
 * Google Consent Mode v2 defaults + Google Tag Manager + GA4 (gtag.js), using the same
 * container and measurement IDs as the existing live site.
 * Note: if GA4 is ALSO configured as a tag inside GTM, remove one of them to avoid double counting.
 */
export function Tracking({ t: raw }: { t: TrackingSettings }) {
  // IDs end up inside inline scripts: only allow plain ID characters.
  const safe = (v: string | null) => (v && /^[A-Za-z0-9_-]{3,40}$/.test(v) ? v : null);
  const t = { ...raw, gtmId: safe(raw.gtmId), ga4Id: safe(raw.ga4Id), googleAdsId: safe(raw.googleAdsId) };
  const consent = `
window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}window.gtag=gtag;
gtag('consent','default',{ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied',analytics_storage:'denied',region:${JSON.stringify(CONSENT_REGIONS)},wait_for_update:500});
gtag('consent','default',{ad_storage:'granted',ad_user_data:'granted',ad_personalization:'granted',analytics_storage:'granted'});
try{var c=localStorage.getItem('cst_consent');if(c==='denied'){gtag('consent','update',{ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied',analytics_storage:'denied'});}
else if(c==='granted'){gtag('consent','update',{ad_storage:'granted',ad_user_data:'granted',ad_personalization:'granted',analytics_storage:'granted'});}}catch(e){}
gtag('js',new Date());
${t.ga4Id ? `gtag('config','${t.ga4Id}');` : ""}
${t.googleAdsId ? `gtag('config','${t.googleAdsId}');` : ""}`;
  return (
    <>
      {/* Inline so it runs during HTML parsing, before GTM/gtag load. */}
      <script id="consent-defaults" dangerouslySetInnerHTML={{ __html: consent }} />
      {t.gtmId && (
        <Script id="gtm" strategy="afterInteractive">
          {`(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);})(window,document,'script','dataLayer','${t.gtmId}');`}
        </Script>
      )}
      {(t.ga4Id || t.googleAdsId) && (
        <Script src={`https://www.googletagmanager.com/gtag/js?id=${t.ga4Id ?? t.googleAdsId}`} strategy="afterInteractive" />
      )}
      {t.gtmId && (
        <noscript>
          <iframe src={`https://www.googletagmanager.com/ns.html?id=${t.gtmId}`} height="0" width="0" style={{ display: "none", visibility: "hidden" }} />
        </noscript>
      )}
    </>
  );
}
