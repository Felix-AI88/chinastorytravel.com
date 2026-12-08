import Link from "next/link";
import { notFound } from "next/navigation";
import { CalendarDays, Clock, Plane } from "lucide-react";
import { getDestination, getDestinations, getPublishedTours } from "@/lib/queries";
import { PageHero } from "@/components/site/PageHero";
import { Breadcrumbs } from "@/components/site/Breadcrumbs";
import { Markdown } from "@/components/site/Markdown";
import { TourCard } from "@/components/site/TourCard";
import { Faq } from "@/components/site/Faq";
import { JsonLd } from "@/components/site/JsonLd";
import { QuickQuoteForm } from "@/components/forms/QuickQuoteForm";
import { pageMeta, SITE_URL } from "@/lib/seo";

export const dynamicParams = false;

export async function generateStaticParams() {
  try {
    return (await getDestinations()).map((d) => ({ slug: d.slug }));
  } catch {
    return [];
  }
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const d = await getDestination((await params).slug);
  if (!d) return {};
  return pageMeta({
    title: d.seoTitle ?? `${d.name} Travel Guide & Private ${d.name} Tours`,
    description: d.seoDescription ?? `${d.summary} Best time to visit, top attractions and private tours of ${d.name} for US travelers.`,
    path: `/destinations/${d.slug}`,
    image: d.heroImage,
  });
}

export default async function DestinationPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const [d, tours, all] = await Promise.all([getDestination(slug), getPublishedTours(), getDestinations()]);
  if (!d) notFound();
  const related = tours.filter((t) => t.destinations.includes(d.slug));
  const others = all.filter((x) => x.slug !== d.slug).slice(0, 6);
  return (
    <>
      <PageHero image={d.heroImage} alt={d.heroAlt || d.name} eyebrow={d.region} title={`${d.name} travel guide`} breadcrumbs={<Breadcrumbs light items={[{ name: "Destinations", href: "/destinations" }, { name: d.name, href: `/destinations/${d.slug}` }]} />}>
        <p className="mt-4 max-w-2xl text-[18px] text-white/90">{d.summary}</p>
      </PageHero>

      <div className="container-x grid gap-12 py-14 lg:grid-cols-[1fr_340px]">
        <div className="min-w-0">
          <dl className="grid gap-6 border-b border-line pb-8 sm:grid-cols-3">
            <div><dt className="flex items-center gap-2 text-[12px] font-semibold uppercase tracking-wider text-stone"><CalendarDays size={16} className="text-gold" /> Best time to visit</dt><dd className="mt-1.5 text-[15px]">{d.bestTime}</dd></div>
            <div><dt className="flex items-center gap-2 text-[12px] font-semibold uppercase tracking-wider text-stone"><Clock size={16} className="text-gold" /> How long</dt><dd className="mt-1.5 text-[15px]">{d.howLong}</dd></div>
            <div><dt className="flex items-center gap-2 text-[12px] font-semibold uppercase tracking-wider text-stone"><Plane size={16} className="text-gold" /> Getting there</dt><dd className="mt-1.5 text-[15px]">{d.gettingThere}</dd></div>
          </dl>
          <div className="mt-10"><Markdown source={d.body} /></div>

          <h2 className="mt-14 text-[30px]">Top things to do in {d.name}</h2>
          <ol className="mt-6 grid gap-6 md:grid-cols-2">
            {d.attractions.map((a, i) => (
              <li key={a.name} className="border-t border-line pt-4">
                <p className="font-display text-[20px]"><span className="mr-2 text-gold">{String(i + 1).padStart(2, "0")}</span>{a.name}</p>
                <p className="mt-1.5 text-[15px] text-ink/75">{a.description}</p>
              </li>
            ))}
          </ol>

          {d.faq.length > 0 && (<><h2 className="mt-14 mb-4 text-[30px]">{d.name} FAQ</h2><Faq items={d.faq} /></>)}
        </div>
        <aside>
          <div className="sticky top-28 border border-line bg-white p-6">
            <h2 className="font-sans text-[18px] font-semibold">Plan your {d.name} trip</h2>
            <p className="mt-1 text-[14px] text-stone">Free itinerary and USD quote within 24 hours.</p>
            <div className="mt-4"><QuickQuoteForm compact destination={d.slug} source={`destination:${d.slug}`} /></div>
          </div>
        </aside>
      </div>

      <section className="border-t border-line bg-rice py-16">
        <div className="container-x">
          <h2 className="mb-8 text-[30px]">Recommended {d.name} tours</h2>
          {related.length ? (
            <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">{related.map((t) => <TourCard key={t.id} tour={t} />)}</div>
          ) : (
            <p className="text-[16px]">We design {d.name} trips to order. <Link href={`/tailor-made?destination=${d.slug}`} className="link">Start a tailor-made trip</Link> and we&apos;ll combine {d.name} with the rest of your route.</p>
          )}
          <h3 className="mt-14 mb-4 font-sans text-[15px] font-semibold uppercase tracking-wider text-stone">More destinations</h3>
          <div className="flex flex-wrap gap-2">{others.map((o) => <Link key={o.slug} href={`/destinations/${o.slug}`} className="chip">{o.name}</Link>)}</div>
        </div>
      </section>
      <JsonLd data={{ "@context": "https://schema.org", "@type": "TouristDestination", name: d.name, description: d.summary, image: SITE_URL + d.heroImage, url: `${SITE_URL}/destinations/${d.slug}`, includesAttraction: d.attractions.map((a) => ({ "@type": "TouristAttraction", name: a.name })) }} />
    </>
  );
}
