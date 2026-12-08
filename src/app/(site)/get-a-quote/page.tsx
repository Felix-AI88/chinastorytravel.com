import Link from "next/link";
import { PlainHeader } from "@/components/site/PageHero";
import { Breadcrumbs } from "@/components/site/Breadcrumbs";
import { Suspense } from "react";
import { QuoteForTour } from "@/components/forms/QuoteForTour";
import { QuickQuoteForm } from "@/components/forms/QuickQuoteForm";
import { getPublishedTours } from "@/lib/queries";
import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta({
  title: "Get a Free China Tour Quote",
  description: "Request a free, no-obligation quote for a private China tour. A local travel expert replies within 24 hours with an itinerary and price in USD.",
  path: "/get-a-quote",
});

export default async function QuotePage() {
  const tours = (await getPublishedTours()).map((t) => ({ slug: t.slug, title: t.title }));
  return (
    <>
      <PlainHeader title="Get a free quote" eyebrow="Free · No obligation · Reply within 24h">
        <Breadcrumbs items={[{ name: "Get a Free Quote", href: "/get-a-quote" }]} />
      </PlainHeader>
      <div className="container-x grid gap-14 py-12 lg:grid-cols-[1fr_340px]">
        <div className="max-w-2xl"><Suspense fallback={<QuickQuoteForm />}><QuoteForTour tours={tours} /></Suspense></div>
        <aside className="space-y-5 text-[15px] text-ink/80">
          <p>Prefer a full trip planner? <Link href="/tailor-made" className="link">Use our 6-step tailor-made form</Link>.</p>
          <p>Want to talk it through? <Link href="/contact#advisor-call" className="link">Book a free advisor call</Link>.</p>
        </aside>
      </div>
    </>
  );
}
