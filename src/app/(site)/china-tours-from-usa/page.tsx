import Link from "next/link";
import { getPublishedTours, getArticles } from "@/lib/queries";
import { PageHero } from "@/components/site/PageHero";
import { Breadcrumbs } from "@/components/site/Breadcrumbs";
import { TourCard } from "@/components/site/TourCard";
import { Faq } from "@/components/site/Faq";
import { pageMeta } from "@/lib/seo";

export const revalidate = 300;
export const metadata = pageMeta({
  title: "China Tours from the USA — Private Tours for American Travelers",
  description:
    "Planning a China tour from the USA? Private, customizable China tours for Americans with English-speaking guides, USD pricing, visa guidance and 24/7 local support.",
  path: "/china-tours-from-usa",
  image: "/images/great-wall-jinshanling.jpg",
});

const FAQ = [
  { q: "Which US cities have direct flights to China?", a: "Nonstop routes change by season and airline. Major gateways have historically included Los Angeles, San Francisco, New York, Seattle, Dallas, Chicago and Detroit. Check airlines for current schedules; we can plan your China itinerary around whichever flights you choose." },
  { q: "Do I book my international flights with you?", a: "Most American travelers book their own international flights (to use miles or preferred airlines). We arrange everything inside China: guides, hotels, trains, domestic flights and transfers." },
  { q: "How far in advance should I book?", a: "Three to six months ahead is ideal, especially for spring, autumn and holiday periods. Shorter notice is often possible for private tours." },
  { q: "Is it safe for Americans to travel in China?", a: "Most visits are trouble-free and cities are generally safe, but read the State Department's China travel information first. See our safety guide for practical tips." },
];

export default async function UsaPage() {
  const [tours, guides] = await Promise.all([getPublishedTours(), getArticles()]);
  const essential = guides.filter((g) => ["china-visa-requirements-for-us-citizens", "how-to-pay-in-china-as-a-foreigner", "internet-and-esim-in-china", "is-china-safe-for-american-tourists"].includes(g.slug));
  return (
    <>
      <PageHero image="/images/great-wall-jinshanling.jpg" alt="The Great Wall at Jinshanling" eyebrow="For American travelers" title="China tours from the USA" breadcrumbs={<Breadcrumbs light items={[{ name: "China Tours from the USA", href: "/china-tours-from-usa" }]} />}>
        <p className="mt-4 max-w-2xl text-[18px] text-white/90">Private China tours for Americans, planned by a local team in China — priced in US dollars, with English-speaking guides and help with visas, apps and payments.</p>
        <div className="mt-7 flex flex-wrap gap-3"><Link href="/get-a-quote" className="btn-gold">Get a Free Quote</Link><Link href="/china-tours" className="btn-ghost-light">Explore China Tours</Link></div>
      </PageHero>
      <div className="container-x py-16">
        <div className="prose-cst max-w-3xl">
          <h2>Built for travelers flying in from the US</h2>
          <p>We plan everything from the moment you land: private airport pickup, hotels chosen for location and comfort, high-speed trains, guides who speak fluent English and know what American travelers enjoy. You pick the dates and pace; we handle the logistics.</p>
          <ul>
            <li><strong>USD pricing</strong> with itemized quotes, a deposit to confirm and the balance before departure.</li>
            <li><strong>Visa and entry guidance</strong> with links to official sources — plus a detailed itinerary for your application.</li>
            <li><strong>Payments and apps set-up help</strong> so Alipay, WeChat Pay and your eSIM work on day one.</li>
            <li><strong>24/7 local support</strong> while you travel.</li>
          </ul>
        </div>
        <h2 className="mt-16 mb-8 text-[32px]">Popular China tours for Americans</h2>
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">{tours.slice(0, 6).map((t) => <TourCard key={t.id} tour={t} />)}</div>
        <h2 className="mt-16 mb-6 text-[32px]">Before you go</h2>
        <ul className="grid gap-4 md:grid-cols-2">{essential.map((g) => <li key={g.slug}><Link href={`/travel-guide/${g.slug}`} className="block border border-line bg-white p-5 hover:border-pine"><p className="font-semibold">{g.title}</p><p className="mt-1 text-[14px] text-stone">{g.excerpt}</p></Link></li>)}</ul>
        <h2 className="mt-16 mb-4 text-[32px]">FAQ</h2>
        <div className="max-w-3xl"><Faq items={FAQ} /></div>
      </div>
    </>
  );
}
