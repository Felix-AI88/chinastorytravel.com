import type { Metadata } from "next";
import type { SiteConfig } from "@/config/site";
import { defaultSiteConfig } from "@/config/site";

export const SITE_URL = defaultSiteConfig.siteUrl;

export function pageMeta(opts: {
  title: string;
  description: string;
  path: string;
  image?: string;
  noindex?: boolean;
  type?: "website" | "article";
  absoluteTitle?: boolean;
}): Metadata {
  const url = opts.path === "/" ? "/" : opts.path.replace(/\/$/, "");
  return {
    title: opts.absoluteTitle ? { absolute: opts.title } : opts.title,
    description: opts.description,
    alternates: { canonical: url },
    robots: opts.noindex ? { index: false, follow: true } : undefined,
    openGraph: {
      title: opts.title,
      description: opts.description,
      url,
      type: opts.type ?? "website",
      images: opts.image ? [{ url: opts.image, width: 1800, height: 1200 }] : undefined,
    },
    twitter: { card: "summary_large_image", title: opts.title, description: opts.description, images: opts.image ? [opts.image] : undefined },
  };
}

export function organizationJsonLd(site: SiteConfig) {
  return {
    "@context": "https://schema.org",
    "@type": "TravelAgency",
    "@id": `${site.siteUrl}/#organization`,
    name: site.brandName,
    url: site.siteUrl,
    email: site.contact.email,
    ...(site.contact.phoneUS ? { telephone: site.contact.phoneUS } : {}),
    ...(site.company.legalName ? { legalName: site.company.legalName } : {}),
    logo: `${site.siteUrl}/favicon.svg`,
    areaServed: { "@type": "Country", name: "United States" },
    currenciesAccepted: "USD",
    knowsLanguage: ["en-US", "zh-CN"],
    sameAs: Object.values(site.social).filter(Boolean),
  };
}

export function breadcrumbJsonLd(siteUrl: string, items: { name: string; href: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((it, i) => ({ "@type": "ListItem", position: i + 1, name: it.name, item: siteUrl + it.href })),
  };
}

export function faqJsonLd(items: { q: string; a: string }[]) {
  if (!items.length) return null;
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
  };
}
