import { SampleBudget } from "@/components/forms/SampleBudget";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Check, X, Clock, MapPin, Hotel, TrainFront, Languages, Users, CalendarDays } from "lucide-react";
import { getApprovedReviews, getPublishedTours, getTour, relatedTours } from "@/lib/queries";
import { getBusinessSettings, getSiteConfig } from "@/lib/settings";
import { PageHero } from "@/components/site/PageHero";
import { Breadcrumbs } from "@/components/site/Breadcrumbs";
import { Gallery } from "@/components/site/Gallery";
import { RouteMap } from "@/components/site/RouteMap";
import { Faq } from "@/components/site/Faq";
import { TourCard, destName } from "@/components/site/TourCard";
import { ReviewList } from "@/components/site/ReviewList";
import { JsonLd } from "@/components/site/JsonLd";
import { Markdown } from "@/components/site/Markdown";
import { DemoPriceNotice } from "@/components/site/DemoPriceNotice";
import { ViewItem } from "@/components/tracking/ViewItem";
import { whatsappLink } from "@/lib/contact";
import { usd } from "@/lib/format";
import { pageMeta } from "@/lib/seo";

export const dynamicParams = false;

export async function generateStaticParams() {
  try {
    return (await getPublishedTours()).map((t) => ({ slug: t.slug }));
  } catch {
    return [];
  }
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const tour = await getTour((await params).slug);
  if (!tour) return {};
  return pageMeta({
    title: tour.seoTitle ?? `${tour.title} — ${tour.durationDays}-Day Private China Tour`,
    description: tour.seoDescription ?? `${tour.summary} From ${usd(tour.priceFromUsd)} per person.`.slice(0, 300),
    path: `/china-tours/${tour.slug}`,
    image: tour.heroImage,
  });
}

export default async function TourPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const tour = await getTour(slug);
  if (!tour) notFound();
  const [all, site, biz, reviews] = await Promise.all([getPublishedTours(), getSiteConfig(), getBusinessSettings(), getApprovedReviews(tour.id)]);
  const related = relatedTours(all, tour);
  const wa = whatsappLink(site.contact.whatsapp[0]?.number, `Hi! I'm interested in "${tour.title}".`);
  const gallery = [{ src: tour.heroImage, alt: tour.heroAlt || tour.title }, ...tour.gallery.filter((g) => g.src !== tour.heroImage)];
  const showSample = !tour.priceConfirmed && biz.showDemoPriceNotice;

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "TouristTrip",
    name: tour.title,
    description: tour.summary,
    image: site.siteUrl + tour.heroImage,
    touristType: tour.themes,
    itinerary: {
      "@type": "ItemList",
      itemListElement: tour.itinerary.map((d) => ({ "@type": "ListItem", position: d.day, name: `Day ${d.day}: ${d.title}` })),
    },
    provider: { "@id": `${site.siteUrl}/#organization` },
    offers: {
      "@type": "Offer",
      price: tour.priceFromUsd,
      priceCurrency: "USD",
      availability: "https://schema.org/InStock",
      url: `${site.siteUrl}/china-tours/${tour.slug}`,
      description: tour.priceBasis,
    },
  };

  const facts = [
    { icon: Clock, label: "Duration", value: `${tour.durationDays} days` },
    { icon: MapPin, label: "Route", value: tour.route.map((r) => r.city).join(" → ") || tour.destinations.map(destName).join(", ") },
    { icon: Users, label: "Tour type", value: tour.travelStyle === "private" ? `Private (${tour.groupSizeMin}–${tour.groupSizeMax} travelers)` : `Small group (max ${tour.groupSizeMax})` },
    { icon: CalendarDays, label: "Departures", value: tour.departures },
  ];

  return (
    <>
      <ViewItem id={tour.slug} name={tour.title} value={tour.priceFromUsd} />
      <PageHero
        image={tour.heroImage}
        alt={tour.heroAlt || tour.title}
        eyebrow={`${tour.durationDays}-day ${tour.travelStyle === "private" ? "private tour" : "small-group tour"}`}
        title={tour.title}
        breadcrumbs={<Breadcrumbs light items={[{ name: "China Tours", href: "/china-tours" }, { name: tour.title, href: `/china-tours/${tour.slug}` }]} />}
      >
        <p className="mt-4 max-w-2xl text-[18px] text-white/90">{tour.subtitle}</p>
      </PageHero>

      <div className="container-x grid gap-12 py-12 lg:grid-cols-[1fr_360px] lg:py-16">
        <div className="min-w-0">
          <ul className="grid grid-cols-2 gap-6 border-b border-line pb-8 md:grid-cols-4">
            {facts.map((f) => (
              <li key={f.label}>
                <f.icon size={20} className="text-gold" aria-hidden />
                <p className="mt-2 text-[12px] font-semibold uppercase tracking-wider text-stone">{f.label}</p>
                <p className="mt-0.5 text-[15px]">{f.value}</p>
              </li>
            ))}
          </ul>

          <nav aria-label="On this page" className="sticky top-16 z-20 -mx-5 mt-0 overflow-x-auto border-b border-line bg-paper/95 px-5 backdrop-blur lg:top-[72px]">
            <ul className="flex gap-6 py-3 text-[14px] font-medium whitespace-nowrap">
              {[["overview", "Overview"], ["itinerary", "Itinerary"], ["map", "Map"], ["included", "What's included"], ["extras", "Add-ons"], ["policy", "Cancellation"], ["faq", "FAQ"]].map(([id, l]) => (
                <li key={id}><a href={`#${id}`} className="hover:text-pine">{l}</a></li>
              ))}
            </ul>
          </nav>

          <section id="overview" className="scroll-mt-32 pt-10">
            <p className="text-[19px] leading-relaxed text-ink/85">{tour.summary}</p>
            <div className="mt-8"><Gallery images={gallery} /></div>
            <h2 className="mt-12 text-[30px]">Highlights</h2>
            <ul className="mt-5 grid gap-3 md:grid-cols-2">
              {tour.highlights.map((h) => (
                <li key={h} className="flex gap-3 text-[16px]"><Check size={20} className="mt-0.5 shrink-0 text-pine" aria-hidden /> {h}</li>
              ))}
            </ul>
          </section>

          <section id="itinerary" className="scroll-mt-32 pt-14">
            <h2 className="text-[30px]">Day-by-day itinerary</h2>
            <ol className="mt-6 border-l-2 border-line">
              {tour.itinerary.map((d) => (
                <li key={d.day} className="relative pb-8 pl-8 last:pb-0">
                  <span className="absolute top-0 -left-[13px] flex size-6 items-center justify-center rounded-full bg-pine text-[11px] font-bold text-white">{d.day}</span>
                  <p className="text-[12px] font-semibold uppercase tracking-wider text-gold-dark">Day {d.day}</p>
                  <h3 className="mt-1 text-[21px] leading-snug">{d.title}</h3>
                  <p className="mt-2 text-[16px] leading-relaxed text-ink/80">{d.description}</p>
                  <p className="mt-2 text-[13px] text-stone">
                    {d.meals ? <>Meals: {d.meals}</> : "Meals: at leisure"}
                    {d.overnight && d.overnight !== "—" ? <> · Overnight: {d.overnight}</> : null}
                  </p>
                </li>
              ))}
            </ol>
          </section>

          <section id="map" className="scroll-mt-32 pt-14">
            <h2 className="text-[30px]">Map &amp; route</h2>
            <div className="mt-6 grid gap-8 md:grid-cols-[1.4fr_1fr]">
              <RouteMap stops={tour.route} title={`${tour.title} route`} />
              <dl className="space-y-5 text-[15px]">
                <div><dt className="flex items-center gap-2 font-semibold"><Hotel size={18} className="text-gold" /> Hotels</dt><dd className="mt-1 text-ink/75">{tour.hotelStandard}</dd></div>
                <div><dt className="flex items-center gap-2 font-semibold"><TrainFront size={18} className="text-gold" /> Transportation</dt><dd className="mt-1 text-ink/75">{tour.transport}</dd></div>
                <div><dt className="flex items-center gap-2 font-semibold"><Languages size={18} className="text-gold" /> Guide service</dt><dd className="mt-1 text-ink/75">{tour.guideService}</dd></div>
              </dl>
            </div>
          </section>

          {showSample && tour.slug === "classic-china-golden-triangle" && <SampleBudget price={tour.priceFromUsd} slug={tour.slug} />}
          <section id="included" className="scroll-mt-32 pt-14">
            <h2 className="text-[30px]">What&apos;s included</h2>
            <div className="mt-6 grid gap-10 md:grid-cols-2">
              <div>
                <h3 className="font-sans text-[15px] font-semibold uppercase tracking-wider text-pine">Included</h3>
                <ul className="mt-3 space-y-2.5">{tour.included.map((i) => <li key={i} className="flex gap-2.5 text-[15px]"><Check size={18} className="mt-0.5 shrink-0 text-ok" />{i}</li>)}</ul>
              </div>
              <div>
                <h3 className="font-sans text-[15px] font-semibold uppercase tracking-wider text-stone">Not included</h3>
                <ul className="mt-3 space-y-2.5">{tour.excluded.map((i) => <li key={i} className="flex gap-2.5 text-[15px]"><X size={18} className="mt-0.5 shrink-0 text-stone" />{i}</li>)}</ul>
              </div>
            </div>
            {tour.goodToKnow.length > 0 && (
              <div className="mt-8 bg-rice p-6">
                <h3 className="font-sans text-[15px] font-semibold">Good to know</h3>
                <ul className="mt-2 list-disc space-y-1.5 pl-5 text-[15px] text-ink/80">{tour.goodToKnow.map((g) => <li key={g}>{g}</li>)}</ul>
              </div>
            )}
          </section>

          {tour.addOns.length > 0 && (
            <section id="extras" className="scroll-mt-32 pt-14">
              <h2 className="text-[30px]">Optional add-ons</h2>
              <ul className="mt-6 divide-y divide-line border-y border-line">
                {tour.addOns.map((a) => (
                  <li key={a.id} className="flex items-start justify-between gap-6 py-4">
                    <div><p className="font-medium">{a.name}</p>{a.description && <p className="text-[14px] text-stone">{a.description}</p>}</div>
                    <p className="shrink-0 font-semibold">+{usd(a.priceUsd)} <span className="text-[13px] font-normal text-stone">/ {a.per}</span></p>
                  </li>
                ))}
              </ul>
              <p className="mt-3 text-[13px] text-stone">Select add-ons when you book, or ask your advisor.</p>
            </section>
          )}

          <section id="policy" className="scroll-mt-32 pt-14">
            <h2 className="text-[30px]">Cancellation &amp; refund policy</h2>
            <div className="mt-4 text-[15px]"><Markdown source={tour.cancellationPolicy} className="prose-cst !text-[15px]" /></div>
            <Link href="/cancellation-policy" className="link mt-2 inline-block text-[15px]">Full cancellation &amp; refund policy</Link>
          </section>

          <section id="faq" className="scroll-mt-32 pt-14">
            <h2 className="mb-4 text-[30px]">Questions about this tour</h2>
            <Faq items={tour.faq} />
          </section>

          <section className="pt-14">
            <h2 className="mb-6 text-[30px]">Reviews</h2>
            <ReviewList reviews={reviews} />
          </section>
        </div>

        {/* Desktop sticky booking card */}
        <aside className="hidden lg:block">
          <div className="sticky top-28 border border-line bg-white p-6 shadow-sm">
            <p className="text-[13px] text-stone">From</p>
            <p className="font-display text-[40px] leading-none">{usd(tour.priceFromUsd)}</p>
            <p className="mt-1 text-[13px] text-stone">{tour.priceBasis}</p>
            <ul className="mt-5 space-y-1.5 text-[14px] text-ink/80">
              <li>✓ Free, no-obligation quote within 24h</li>
              <li>✓ {biz.depositPercent}% deposit to confirm, balance before travel</li>
              <li>✓ Fully customizable</li>
            </ul>
            <Link href={`/book/${tour.slug}`} className="btn-primary mt-6 w-full">Book this tour</Link>
            <Link href={`/get-a-quote?tour=${tour.slug}`} className="btn-outline mt-2 w-full">Get a free quote</Link>
            <div className="mt-4 flex justify-center gap-5 text-[14px]">
              {wa && <a href={wa} target="_blank" rel="noopener" className="link">WhatsApp</a>}
              <a href={`mailto:${site.contact.email}?subject=${encodeURIComponent(tour.title)}`} className="link">Email an advisor</a>
            </div>
            {showSample && <div className="mt-5 border-t border-line pt-4"><DemoPriceNotice show /></div>}
          </div>
        </aside>
      </div>

      {related.length > 0 && (
        <section className="border-t border-line bg-rice py-16">
          <div className="container-x">
            <h2 className="mb-8 text-[30px]">You may also like</h2>
            <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">{related.map((t) => <TourCard key={t.id} tour={t} />)}</div>
          </div>
        </section>
      )}

      {/* Mobile sticky CTA */}
      <div className="fixed inset-x-0 bottom-0 z-40 flex items-center justify-between gap-3 border-t border-line bg-white px-4 py-3 shadow-[0_-4px_16px_rgba(0,0,0,.06)] lg:hidden">
        <div>
          <p className="text-[11px] text-stone">From, per person</p>
          <p className="text-[20px] leading-none font-semibold">{usd(tour.priceFromUsd)}</p>
        </div>
        <div className="flex gap-2">
          <Link href={`/get-a-quote?tour=${tour.slug}`} className="btn-outline !px-3 !py-2.5 text-sm">Free quote</Link>
          <Link href={`/book/${tour.slug}`} className="btn-primary !px-4 !py-2.5 text-sm">Book now</Link>
        </div>
      </div>
      <div className="h-16 lg:hidden" aria-hidden />
      <JsonLd data={jsonLd} />
    </>
  );
}
