import { RouteCheck } from "@/components/forms/RouteCheck";
import Link from "next/link";
import { getPublishedTours } from "@/lib/queries";
import { PageHero } from "@/components/site/PageHero";
import { Breadcrumbs } from "@/components/site/Breadcrumbs";
import { TourCard } from "@/components/site/TourCard";
import { DemoPriceNotice } from "@/components/site/DemoPriceNotice";
import { Faq } from "@/components/site/Faq";
import { getBusinessSettings } from "@/lib/settings";
import { pageMeta } from "@/lib/seo";

const NIA = "https://en.nia.gov.cn/n147418/n147463/c183412/content.html";

export const metadata = pageMeta({
  title: "Visa-Free China Tours for US Citizens (10-Day Transit)",
  description: "US passport holders can visit China for up to 10 days without a visa when traveling on to a third country or region. See the rules and private tours that fit.",
  path: "/visa-free-china-tours",
  image: "/images/shanghai-bund.jpg",
});

// Tours of 10 days or less whose whole route is inside the permitted areas in the NIA list dated 2026-08-20.
// Recheck against that list before adding a tour here.
const FITS = [
  "classic-china-golden-triangle",
  "imperial-china-beijing-xian",
  "beijing-essential-private-tour",
  "giant-pandas-sichuan-culture",
  "chongqing-cyberpunk-experience",
  "guilin-yangshuo-countryside",
  "avatar-mountains-adventure",
];

const CHECKS = [
  { t: "You hold a US passport", d: "The United States is one of 57 countries on the official list." },
  { t: "You fly on to somewhere else", d: "Your next stop after mainland China must be a third country or region, such as Japan, South Korea or Hong Kong." },
  { t: "Your onward ticket is booked", d: "You need a confirmed seat and a departure date within 240 hours (10 days)." },
  { t: "Your route is covered", d: "You enter through one of 65 listed ports and stay inside the permitted areas." },
];

const ROUTES = [
  { r: "Los Angeles → Beijing … Shanghai → Tokyo → Los Angeles", ok: true, d: "Tokyo is a third country, so this pattern can qualify." },
  { r: "New York → Shanghai … Beijing → Hong Kong → New York", ok: true, d: "Hong Kong counts as a separate region, so this pattern can qualify." },
  { r: "San Francisco → Beijing → San Francisco", ok: false, d: "A simple round trip has no third stop. You need a tourist visa." },
];

const FAQ = [
  { q: "Can I visit more than one city?", a: "Yes. You can travel between the permitted areas in 24 provinces, regions and municipalities. Some provinces are only partly covered, so we check every stop." },
  { q: "Can I arrive in one city and leave from another?", a: "Yes, as long as both are on the official list of ports. For example, you can arrive in Beijing and leave from Shanghai." },
  { q: "Do I apply before I travel?", a: "No visa application is needed for this policy. You show your passport and onward ticket, and an immigration officer makes the decision when you arrive." },
  { q: "What if my trip is longer than 10 days?", a: "You need a tourist (L) visa. Our visa guide explains how to apply." },
];

export default async function VisaFreePage() {
  const [tours, biz] = await Promise.all([getPublishedTours(), getBusinessSettings()]);
  const list = FITS.map((s) => tours.find((t) => t.slug === s)).filter((t) => !!t);
  return (
    <>
      <PageHero image="/images/shanghai-bund.jpg" alt="Shanghai's skyline at night" eyebrow="For US passport holders" title="See China for up to 10 days without a visa" breadcrumbs={<Breadcrumbs light items={[{ name: "Visa-Free China Tours", href: "/visa-free-china-tours" }]} />}>
        <p className="mt-4 max-w-2xl text-[18px] text-white/90">Stop in China on your way to another country or region. Here is how the rule works, and the private tours that fit inside it.</p>
        <div className="mt-7 flex flex-wrap gap-3"><Link href="#route-check" className="btn-gold">Check my route (free)</Link><Link href="#tours" className="btn-ghost-light">See tours that fit</Link></div>
      </PageHero>
      <div className="container-x py-16">
        <h2 className="text-[32px]">Do you qualify?</h2>
        <p className="mt-3 max-w-2xl text-[17px] text-ink/70">All four must be true.</p>
        <ol className="mt-8 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {CHECKS.map((c, i) => (
            <li key={c.t} className="border-t-2 border-pine pt-5">
              <p className="font-display text-[28px] text-gold">{i + 1}</p>
              <h3 className="mt-2 font-sans text-[17px] font-semibold">{c.t}</h3>
              <p className="mt-2 text-[15px] leading-relaxed text-ink/70">{c.d}</p>
            </li>
          ))}
        </ol>

        <h2 className="mt-16 text-[32px]">Which routes work?</h2>
        <ul className="mt-6 divide-y divide-line border-y border-line">
          {ROUTES.map((x) => (
            <li key={x.r} className="grid gap-2 py-5 md:grid-cols-[130px_1fr_1fr] md:gap-6">
              <p className={`font-semibold ${x.ok ? "text-pine" : "text-danger"}`}>{x.ok ? "Can qualify" : "Needs a visa"}</p>
              <p className="font-medium">{x.r}</p>
              <p className="text-ink/70">{x.d}</p>
            </li>
          ))}
        </ul>
        <p className="mt-5 max-w-3xl text-[14px] text-stone">
          Source: <a href={NIA} className="link" target="_blank" rel="noopener">China National Immigration Administration</a>, policy page dated August 20, 2026. Rules can change, and border officers make the final decision. Check the official page before you book flights.
        </p>

        <h2 id="tours" className="mt-16 scroll-mt-28 text-[32px]">Private tours that fit in 10 days</h2>
        <p className="mt-3 mb-8 max-w-2xl text-[17px] text-ink/70">Every stop on these routes is in a permitted area. We still check your own flights and dates before you book.</p>
        <div className="grid gap-x-8 gap-y-14 sm:grid-cols-2 lg:grid-cols-3">{list.map((t) => <TourCard key={t.id} tour={t} />)}</div>
        <div className="mt-8"><DemoPriceNotice show={biz.showDemoPriceNotice} /></div>

        <div className="mt-16 flex flex-col justify-between gap-5 bg-pine p-8 text-white md:flex-row md:items-center">
          <div className="max-w-2xl"><h2 className="text-[28px]">Not sure your flights qualify?</h2><p className="mt-2 text-white/85">Send us your route and dates. We&apos;ll check them against the official rules, free of charge.</p></div>
          <Link href="#route-check" className="btn-gold shrink-0">Check my route</Link>
        </div>

        <RouteCheck />
        <h2 className="mt-16 mb-4 text-[32px]">Questions</h2>
        <div className="max-w-3xl"><Faq items={FAQ} /></div>
        <p className="mt-6"><Link href="/travel-guide/china-visa-requirements-for-us-citizens" className="link">Read the full visa guide for US citizens</Link></p>
      </div>
    </>
  );
}
