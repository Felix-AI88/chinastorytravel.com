import { Header } from "@/components/site/Header";
import { Footer } from "@/components/site/Footer";
import { EmailDialog } from "@/components/site/EmailDialog";
import { ChatWidget } from "@/components/site/ChatWidget";
import { Tracking } from "@/components/tracking/Tracking";
import { AttributionTracker } from "@/components/tracking/AttributionTracker";
import { CookieConsent } from "@/components/tracking/CookieConsent";
import { JsonLd } from "@/components/site/JsonLd";
import { getSiteConfig, getTrackingSettings } from "@/lib/settings";
import { getDestinations, getFaqs } from "@/lib/queries";
import { organizationJsonLd } from "@/lib/seo";

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const [site, tracking, destinations, faqs] = await Promise.all([getSiteConfig(), getTrackingSettings(), getDestinations(), getFaqs()]);
  const ads = { id: tracking.googleAdsId, lead: tracking.googleAdsLeadLabel, booking: tracking.googleAdsBookingLabel };
  return (
    <>
      <Tracking t={tracking} />
      <script dangerouslySetInnerHTML={{ __html: `window.__cstAds=${JSON.stringify(ads).replace(/</g, "\\u003c")};` }} />
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-[100] focus:bg-white focus:p-3">
        Skip to content
      </a>
      <Header brand={site.brandName} email={site.contact.email} />
      <main id="main">{children}</main>
      <Footer site={site} destinations={destinations} />
      <ChatWidget whatsapp={site.contact.whatsapp.map((w) => ({ number: w.number, label: w.label }))} email={site.contact.email} faqs={faqs.map((f) => ({ q: f.question, a: f.answer }))} />
      <EmailDialog email={site.contact.email} />
      <CookieConsent metaPixelId={tracking.metaPixelId && /^\d{6,20}$/.test(tracking.metaPixelId) ? tracking.metaPixelId : null} />
      <AttributionTracker />
      <JsonLd data={organizationJsonLd(site)} />
    </>
  );
}
