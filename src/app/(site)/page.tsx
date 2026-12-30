import Image from "next/image";
import Link from "next/link";
import { MessageCircle, ShieldCheck, Users, Languages, Ban, Receipt, CreditCard, Headset, Sparkles } from "lucide-react";
import { getApprovedReviews, getArticles, getDestinations, getFaqs, getPublishedTours, getThemes } from "@/lib/queries";
import { getBusinessSettings, getSiteConfig } from "@/lib/settings";
import { TourCard } from "@/components/site/TourCard";
import { SectionHeader } from "@/components/site/PageHero";
import { Faq } from "@/components/site/Faq";
import { TourSearchBar } from "@/components/site/TourSearchBar";
import { ReviewList } from "@/components/site/ReviewList";
import { DemoPriceNotice } from "@/components/site/DemoPriceNotice";
import { pageMeta } from "@/lib/seo";
import { whatsappLink } from "@/lib/contact";


export async function generateMetadata() {
  const site = await getSiteConfig();
  return pageMeta({
    title: `Private China Tours from the USA | ${site.brandName}`,
    absoluteTitle: true,
    description:
      "Private, authentic and unforgettable China journeys designed by local travel experts. Tailor-made China tours for American travelers with English-speaking guides, USD pricing and no forced shopping.",
    path: "/",
    image: "/images/great-wall-travelers.jpg",
  });
}

const WHY = [
  { icon: Users, title: "Local China travel experts", text: "Our own team in China plans and runs your trip — no middlemen between you and the people on the ground." },
  { icon: Sparkles, title: "Private & customized", text: "Your own guide, driver and pace. Every itinerary can be changed to fit you." },
  { icon: Languages, title: "English-speaking guides", text: "Licensed local guides chosen for their knowledge, warmth and fluent English." },
  { icon: Ban, title: "No forced shopping", text: "We never schedule commission-based shop stops. Your time is yours." },
  { icon: Receipt, title: "Transparent pricing", text: "Itemized quotes in US dollars. What's included and excluded is always spelled out." },
  { icon: CreditCard, title: "Pay only when you're sure", text: "Planning is free. You pay a deposit only after you approve your final itinerary and price in writing." },
  { icon: Headset, title: "24/7 local support", text: "A local contact you can reach any time during your trip, in English." },
  { icon: ShieldCheck, title: "Authentic experiences", text: "Hutong homes, cooking classes, tea farms — real China, beyond the photo stops." },
];

const STEPS = [
  { n: "01", t: "Tell us your plans", d: "Choose a tour or share your ideas in our 2-minute trip planner." },
  { n: "02", t: "Get your itinerary & quote", d: "A local advisor replies within 24 hours with a personalized plan and price in USD." },
  { n: "03", t: "Refine it together", d: "Adjust hotels, pace and experiences by email, WhatsApp or a video call." },
  { n: "04", t: "Confirm with a deposit", d: "Approve your plan and price in writing, then pay a 30% deposit. Once confirmed, your trip can't be cancelled or refunded, so take the time you need first." },
  { n: "05", t: "Travel with local support", d: "Your guide meets you on arrival and our team is on call 24/7." },
];

export default async function HomePage() {
  const [tours, destinations, themes, articles, faqs, reviews, biz, site] = await Promise.all([
    getPublishedTours(),
    getDestinations(),
    getThemes(),
    getArticles(),
    getFaqs(),
    getApprovedReviews(),
    getBusinessSettings(),
    getSiteConfig(),
  ]);
  const featured = tours.filter((t) => t.featured).slice(0, 6);
  const guides = articles.slice(0, 3);
  const homeFaqs = faqs.filter((f) => f.showOnHome).map((f) => ({ q: f.question, a: f.answer }));

  return (
    <>
      {/* 2–3. Hero, marketing copy */}
      <section className="relative flex min-h-[92vh] items-end overflow-hidden bg-pine-dark text-white">
        <Image src="/images/great-wall-travelers.jpg" alt="Two travelers looking out from the Great Wall of China" fill priority sizes="100vw" className="object-cover object-[24%_50%] md:object-center" />
        <div className="absolute inset-0 bg-[linear-gradient(to_top,rgba(10,20,16,.85),rgba(10,20,16,.2)_60%,rgba(10,20,16,.4))]" aria-hidden />
        <div className="container-x relative pt-32 pb-10 md:pb-14">
          <h1 className="max-w-4xl text-[46px] leading-[1.02] sm:text-[64px] lg:text-[72px]">See China with people who live here.</h1>
          <p className="mt-5 max-w-2xl text-[18px] leading-relaxed text-white/90 md:text-[20px]">
            Private trips for American travelers. Your own guide, your own pace, and no shopping stops.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/tailor-made" className="btn-gold">Plan my trip (free)</Link>
            <Link href="/china-tours" className="btn-ghost-light">See sample trips</Link>
          </div>
        </div>
      </section>

      {/* Trust strip (only verifiable statements) */}
      <section className="border-b border-line bg-rice">
        <ul className="container-x grid grid-cols-2 gap-4 py-5 text-[14px] font-medium text-ink/80 md:grid-cols-4">
          <li>✓ Private tours, any start date</li>
          <li>✓ English-speaking local guides</li>
          <li>✓ Prices in US dollars</li>
          <li>✓ No forced shopping stops</li>
        </ul>
      </section>

      {/* Visa-free transit note (rules: https://en.nia.gov.cn/n147418/n147463/c183412/content.html) */}
      <section className="border-b border-line bg-white">
        <div className="container-x flex flex-col justify-between gap-5 py-8 md:flex-row md:items-center">
          <div className="max-w-3xl">
            <h2 className="text-[24px] leading-tight">Flying on to another country? You may not need a visa.</h2>
            <p className="mt-2 text-[16px] text-ink/70">US passport holders can stay up to 10 days visa-free when they travel on to a third country or region. Ports, areas and ticket rules apply. Send us your route and we&apos;ll check it with you.</p>
          </div>
          <Link href="/travel-guide/china-visa-requirements-for-us-citizens" className="btn-outline shrink-0">Read the visa guide</Link>
        </div>
      </section>

      {/* 4–5. Tour search, popular tours */}
      <section className="container-x py-20 md:py-28">
        <SectionHeader
          eyebrow="Popular China tours"
          title="Journeys our travelers ask for most"
          intro="Every tour is private and can be adjusted. Start with an idea, and we'll shape it around you."
          action={<Link href="/china-tours" className="btn-outline">View all tours</Link>}
        />
        <div className="mb-12">
          <TourSearchBar destinations={destinations.map((d) => ({ slug: d.slug, name: d.name }))} />
        </div>
        <div className="grid gap-x-8 gap-y-14 sm:grid-cols-2 lg:grid-cols-3">
          {featured.map((t, i) => <TourCard key={t.id} tour={t} priority={i < 3} />)}
        </div>
        <div className="mt-8"><DemoPriceNotice show={biz.showDemoPriceNotice} /></div>
      </section>

      {/* 6. Destinations */}
      <section className="bg-rice py-20 md:py-28">
        <div className="container-x">
          <SectionHeader eyebrow="Destinations" title="Where to go in China" action={<Link href="/destinations" className="btn-outline">All destinations</Link>} />
          <div className="grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-4">
            {destinations.slice(0, 8).map((d, i) => (
              <Link key={d.slug} href={`/destinations/${d.slug}`} className={`group relative overflow-hidden bg-pine ${i === 0 ? "col-span-2 row-span-2 aspect-square md:aspect-auto" : "aspect-[4/5]"}`}>
                <Image src={d.heroImage} alt={d.heroAlt || d.name} fill sizes="(min-width:768px) 25vw, 50vw" className="object-cover transition-transform duration-500 group-hover:scale-[1.04]" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/65 to-transparent" aria-hidden />
                <div className="absolute inset-x-0 bottom-0 p-4 text-white md:p-5">
                  <p className={`font-display ${i === 0 ? "text-[32px]" : "text-[22px]"}`}>{d.name}</p>
                  <p className="text-[13px] text-white/80">{d.region}</p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 7. Themes */}
      <section className="container-x py-20 md:py-28">
        <SectionHeader eyebrow="Travel styles" title="Find a trip that fits how you travel" />
        <div className="grid gap-px bg-line sm:grid-cols-2 lg:grid-cols-4">
          {themes.map((t) => (
            <Link key={t.slug} href={`/china-tours/style/${t.slug}`} className="group flex gap-4 bg-paper p-5 hover:bg-white">
              <div className="relative size-20 shrink-0 overflow-hidden bg-rice">
                <Image src={t.image} alt="" fill sizes="80px" className="object-cover" />
              </div>
              <div>
                <p className="font-semibold group-hover:underline">{t.name}</p>
                <p className="mt-1 text-[14px] leading-snug text-ink/65">{t.description}</p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* 8. Tailor-made entry */}
      <section className="relative overflow-hidden bg-pine text-white">
        <div className="grid md:grid-cols-2">
          <div className="relative min-h-[320px]">
            <Image src="/images/tea-plantation.jpg" alt="Longjing tea fields in the hills near Hangzhou" fill sizes="(min-width:768px) 50vw, 100vw" className="object-cover" />
          </div>
          <div className="px-6 py-16 md:px-14 md:py-24">
            <p className="text-[12px] font-semibold uppercase tracking-[0.18em] text-gold">Tailor-made</p>
            <h2 className="mt-3 text-[34px] leading-tight md:text-[44px]">Your China, designed around you</h2>
            <p className="mt-4 max-w-lg text-[17px] leading-relaxed text-white/85">
              Tell us where you'd like to go, when, and what you love. A local advisor will design a private itinerary with a transparent USD quote — free and with no obligation.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/tailor-made" className="btn-gold">Plan My Trip</Link>
              <Link href="/contact#advisor-call" className="btn-ghost-light">Book an advisor call</Link>
            </div>
          </div>
        </div>
      </section>

      {/* 9. Why us */}
      <section className="container-x py-20 md:py-28">
        <SectionHeader eyebrow="Why travel with us" title="Premium China travel, without the middlemen" />
        <div className="grid gap-x-10 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
          {WHY.map((w) => (
            <div key={w.title}>
              <w.icon size={26} className="text-gold" aria-hidden />
              <h3 className="mt-4 font-sans text-[17px] font-semibold">{w.title}</h3>
              <p className="mt-2 text-[15px] leading-relaxed text-ink/70">{w.text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* 10. Reviews (approved, real reviews only) */}
      <section className="bg-rice py-20 md:py-28">
        <div className="container-x">
          <SectionHeader eyebrow="Traveler reviews" title="What travelers say" action={<Link href="/reviews" className="btn-outline">All reviews</Link>} />
          <ReviewList reviews={reviews.slice(0, 3)} />
        </div>
      </section>

      {/* 11. Process */}
      <section className="container-x py-20 md:py-28">
        <SectionHeader eyebrow="How it works" title="From first idea to the Great Wall" />
        <ol className="grid gap-8 md:grid-cols-5">
          {STEPS.map((s) => (
            <li key={s.n} className="border-t-2 border-pine pt-5">
              <p className="font-display text-[28px] text-gold">{s.n}</p>
              <h3 className="mt-2 font-sans text-[17px] font-semibold">{s.t}</h3>
              <p className="mt-2 text-[15px] leading-relaxed text-ink/70">{s.d}</p>
            </li>
          ))}
        </ol>
      </section>

      {/* 12. Travel guide */}
      <section className="border-t border-line py-20 md:py-28">
        <div className="container-x">
          <SectionHeader eyebrow="China travel guide" title="Practical advice before you go" action={<Link href="/travel-guide" className="btn-outline">All guides</Link>} />
          <div className="grid gap-10 md:grid-cols-3">
            {guides.map((a) => (
              <Link key={a.slug} href={`/travel-guide/${a.slug}`} className="group">
                <div className="relative aspect-[16/10] overflow-hidden bg-rice">
                  <Image src={a.coverImage} alt={a.coverAlt} fill sizes="(min-width:768px) 33vw, 100vw" className="object-cover transition-transform duration-500 group-hover:scale-[1.03]" />
                </div>
                <p className="eyebrow mt-4">{a.category}</p>
                <h3 className="mt-1 text-[22px] leading-snug group-hover:underline">{a.title}</h3>
                <p className="mt-2 text-[15px] text-ink/70">{a.excerpt}</p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 13. FAQ */}
      <section className="bg-rice py-20 md:py-28">
        <div className="container-x grid gap-10 lg:grid-cols-[1fr_2fr]">
          <div>
            <p className="eyebrow">FAQ</p>
            <h2 className="mt-2 text-[36px] leading-tight">Questions, answered</h2>
            <Link href="/faq" className="link mt-4 inline-block">See all FAQs</Link>
          </div>
          <Faq items={homeFaqs} />
        </div>
      </section>

      {/* 14. CTA */}
      <section className="relative overflow-hidden bg-pine-dark py-24 text-white">
        <Image src="/images/guilin-li-river.jpg" alt="" fill sizes="100vw" className="object-cover opacity-30" aria-hidden />
        <div className="container-x relative text-center">
          <h2 className="mx-auto max-w-3xl text-[36px] leading-tight md:text-[52px]">Start planning your China trip — free</h2>
          <p className="mx-auto mt-4 max-w-xl text-[18px] text-white/85">Get a personalized itinerary and USD quote from a local expert within 24 hours. No obligation.</p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link href="/get-a-quote" className="btn-gold">Get a Free Quote</Link>
            <Link href="/tailor-made" className="btn-ghost-light">Plan My Trip</Link>
          </div>
          {site.contact.whatsapp.length > 0 && (
            <p className="mt-6 flex justify-center flex-wrap items-center gap-x-4 gap-y-2 text-[15px] text-white/90">
              <MessageCircle size={18} className="text-gold" aria-hidden />
              <span>WhatsApp us:</span>
              {site.contact.whatsapp.map((w) => (
                <a key={w.number} href={whatsappLink(w.number, "Hi! I'm planning a trip to China.") ?? undefined} target="_blank" rel="noopener" className="underline decoration-white/40 underline-offset-4 hover:decoration-white">
                  {w.display} <span className="text-white/60">({w.label})</span>
                </a>
              ))}
            </p>
          )}
        </div>
      </section>
    </>
  );
}
