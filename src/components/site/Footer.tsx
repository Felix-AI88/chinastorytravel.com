import Link from "next/link";
import type { SiteConfig } from "@/config/site";
import { CookieSettingsLink } from "@/components/tracking/CookieConsent";
import { whatsappLink } from "@/lib/contact";

type D = { slug: string; name: string };

export function Footer({ site, destinations }: { site: SiteConfig; destinations: D[] }) {
  const year = new Date().getFullYear();
  return (
    <footer className="bg-pine-dark text-white/75">
      <div className="container-x grid gap-12 py-16 md:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1fr]">
        <div>
          <p className="font-display text-2xl text-white">{site.brandName}</p>
          <p className="mt-3 max-w-sm text-[15px] leading-relaxed">{site.tagline} Private and tailor-made China tours for American travelers, operated by our own team on the ground.</p>
          <ul className="mt-6 space-y-2 text-[15px]">
            <li>
              <a className="hover:text-white" href={`mailto:${site.contact.email}`}>{site.contact.email}</a>
            </li>
            {site.contact.whatsapp.map((w) => (
              <li key={w.number}>
                <a className="hover:text-white" href={whatsappLink(w.number, "Hi! I'm planning a trip to China.") ?? undefined} target="_blank" rel="noopener">WhatsApp ({w.label}): {w.display}</a>
              </li>
            ))}
            <li><a href="https://t.me/Felix2008650" target="_blank" rel="noopener noreferrer">Telegram: @Felix2008650</a></li>
            {site.contact.phoneUS && <li>US: {site.contact.phoneUS}</li>}
            <li className="text-white/55">{site.contact.officeHours}</li>
          </ul>
        </div>
        <FooterCol
          title="China Tours"
          links={[
            ["/china-tours", "All China tours"],
            ["/china-tours-from-usa", "China tours from the USA"],
            ["/visa-free-china-tours", "Visa-free China tours"],
            ["/tailor-made", "Tailor-made tours"],
            ["/china-tours/style/family", "Family tours"],
            ["/china-tours/style/luxury-private", "Luxury private tours"],
            ["/get-a-quote", "Get a free quote"],
          ]}
        />
        <FooterCol title="Destinations" links={destinations.slice(0, 8).map((d) => [`/destinations/${d.slug}`, d.name] as [string, string])} />
        <FooterCol
          title="Company"
          links={[
            ["/about", "About us"],
            ["/reviews", "Traveler reviews"],
            ["/travel-guide", "China travel guide"],
            ["/faq", "FAQ"],
            ["/contact", "Contact us"],
          ]}
        />
      </div>
      <div className="border-t border-white/10">
        <div className="container-x grid gap-3 py-6 text-[13px] text-white/55 md:grid-cols-2">
          <div className="space-y-1">
            <p>
              {site.company.legalName ?? "[Company legal name — to be confirmed]"}
              {site.company.offices.length > 0 && <> · Offices: {site.company.offices.join(", ")}</>}
            </p>
            {site.company.chinaTravelAgencyLicense && <p>China travel agency license: {site.company.chinaTravelAgencyLicense}</p>}
          </div>
          <div className="flex flex-wrap items-start gap-x-5 gap-y-2 md:justify-end">
            <Link className="hover:text-white" href="/terms">Terms &amp; Conditions</Link>
            <Link className="hover:text-white" href="/privacy-policy">Privacy Policy</Link>
            <Link className="hover:text-white" href="/cancellation-policy">Cancellation &amp; Refunds</Link>
            <Link className="hover:text-white" href="/image-credits">Image credits</Link>
            <CookieSettingsLink />
            <span>© {year} {site.brandName}</span>
          </div>
        </div>
      </div>
    </footer>
  );
}

function FooterCol({ title, links }: { title: string; links: [string, string][] }) {
  return (
    <div>
      <p className="mb-4 text-[13px] font-semibold uppercase tracking-[0.14em] text-gold">{title}</p>
      <ul className="space-y-2.5 text-[15px]">
        {links.map(([href, label]) => (
          <li key={href}>
            <Link href={href} className="hover:text-white">{label}</Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
