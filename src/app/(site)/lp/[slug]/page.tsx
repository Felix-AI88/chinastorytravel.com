import Image from "next/image";
import { notFound } from "next/navigation";
import { and, eq } from "drizzle-orm";
import { Check } from "lucide-react";
import { db, schema } from "@/lib/db";
import { toursBySlugs } from "@/lib/queries";
import { TourCard } from "@/components/site/TourCard";
import { QuickQuoteForm } from "@/components/forms/QuickQuoteForm";
import { pageMeta } from "@/lib/seo";

export const revalidate = 300;

async function getLp(slug: string) {
  const [lp] = await db.select().from(schema.landingPages).where(and(eq(schema.landingPages.slug, slug), eq(schema.landingPages.published, true)));
  return lp ?? null;
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const lp = await getLp((await params).slug);
  if (!lp) return {};
  // Paid-traffic landing pages are noindex so they don't compete with organic pages.
  return pageMeta({ title: lp.headline, description: lp.subheadline, path: `/lp/${lp.slug}`, noindex: true, image: lp.heroImage });
}

export default async function LandingPage({ params }: { params: Promise<{ slug: string }> }) {
  const lp = await getLp((await params).slug);
  if (!lp) notFound();
  const tours = await toursBySlugs(lp.tourSlugs);
  return (
    <>
      <section className="relative overflow-hidden bg-pine-dark text-white">
        <Image src={lp.heroImage} alt="" fill priority sizes="100vw" className="object-cover opacity-45" />
        <div className="container-x relative grid gap-10 pt-28 pb-14 lg:grid-cols-[1fr_420px] lg:items-center">
          <div>
            <h1 className="text-[40px] leading-[1.05] md:text-[58px]">{lp.headline}</h1>
            <p className="mt-4 max-w-xl text-[18px] text-white/90">{lp.subheadline}</p>
            <ul className="mt-6 space-y-2">{lp.bullets.map((b) => <li key={b} className="flex gap-2 text-[16px]"><Check className="text-gold" /> {b}</li>)}</ul>
          </div>
          <div className="bg-white p-6 text-ink shadow-2xl">
            <p className="font-display text-[24px]">Get your free quote</p>
            <p className="mb-4 text-[14px] text-stone">Reply within 24 hours · no obligation</p>
            <QuickQuoteForm compact type="landing_page" landingSlug={lp.slug} source={`lp:${lp.slug}`} />
          </div>
        </div>
      </section>
      {tours.length > 0 && (
        <section className="container-x py-16">
          <h2 className="mb-8 text-[32px]">Popular itineraries</h2>
          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">{tours.map((t) => <TourCard key={t.id} tour={t} />)}</div>
        </section>
      )}
    </>
  );
}
