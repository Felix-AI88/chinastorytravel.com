import { Suspense } from "react";
import { getDestinations, getPublishedTours, getThemes } from "@/lib/queries";
import { getBusinessSettings } from "@/lib/settings";
import { PageHero } from "@/components/site/PageHero";
import { Breadcrumbs } from "@/components/site/Breadcrumbs";
import { TourExplorer } from "@/components/site/TourExplorer";
import { DemoPriceNotice } from "@/components/site/DemoPriceNotice";
import { JsonLd } from "@/components/site/JsonLd";
import { pageMeta, SITE_URL } from "@/lib/seo";

export const revalidate = 300;

export const metadata = pageMeta({
  title: "China Tour Packages 2027 — Private & Customized China Tours",
  description:
    "Browse private China tour packages for 2027: Beijing, Xi'an and Shanghai, pandas in Chengdu, Guilin, Zhangjiajie and more. Filter by destination, length, budget and style. Prices in USD.",
  path: "/china-tours",
  image: "/images/beijing-temple-of-heaven.jpg",
});

export default async function ToursPage() {
  const [tours, destinations, themes, biz] = await Promise.all([getPublishedTours(), getDestinations(), getThemes(), getBusinessSettings()]);
  return (
    <>
      <PageHero
        image="/images/beijing-temple-of-heaven.jpg"
        alt="The Hall of Prayer for Good Harvests at the Temple of Heaven"
        eyebrow="China tours"
        title="Private China tour packages"
        size="sm"
        breadcrumbs={<Breadcrumbs light items={[{ name: "China Tours", href: "/china-tours" }]} />}
      >
        <p className="mt-4 max-w-2xl text-[18px] text-white/90">Every tour is private, starts on the date you choose and can be tailored by a local expert.</p>
      </PageHero>
      <div className="container-x py-12">
        <Suspense fallback={<p>Loading tours…</p>}>
          <TourExplorer tours={tours} destinations={destinations.map((d) => ({ slug: d.slug, name: d.name }))} themes={themes.map((t) => ({ slug: t.slug, name: t.name }))} />
        </Suspense>
        <div className="mt-10"><DemoPriceNotice show={biz.showDemoPriceNotice} /></div>
      </div>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "ItemList",
          itemListElement: tours.map((t, i) => ({ "@type": "ListItem", position: i + 1, url: `${SITE_URL}/china-tours/${t.slug}`, name: t.title })),
        }}
      />
    </>
  );
}
