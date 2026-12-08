import { getDestinations } from "@/lib/queries";
import { PageHero } from "@/components/site/PageHero";
import { Breadcrumbs } from "@/components/site/Breadcrumbs";
import { TailorMadeForm } from "@/components/forms/TailorMadeForm";
import { pageMeta } from "@/lib/seo";

export const revalidate = 300;
export const metadata = pageMeta({
  title: "Customized China Tours — Plan Your Tailor-Made Trip",
  description: "Design a customized private China tour with a local expert. Answer six quick questions and get a personalized itinerary and USD quote within 24 hours — free.",
  path: "/tailor-made",
  image: "/images/west-lake-boat.jpg",
});

export default async function TailorMadePage({ searchParams }: { searchParams: Promise<{ destination?: string }> }) {
  const [dests, sp] = await Promise.all([getDestinations(), searchParams]);
  return (
    <>
      <PageHero image="/images/west-lake-boat.jpg" alt="A traditional boat on West Lake in Hangzhou" eyebrow="Tailor-made China tours" title="Design your trip with a local expert" size="sm" breadcrumbs={<Breadcrumbs light items={[{ name: "Tailor-Made", href: "/tailor-made" }]} />}>
        <p className="mt-4 max-w-2xl text-[18px] text-white/90">Six quick questions, about two minutes. A local advisor replies within 24 hours with a personalized itinerary and transparent USD quote.</p>
      </PageHero>
      <div className="container-x grid gap-12 py-14 lg:grid-cols-[1fr_300px]">
        <TailorMadeForm destinations={dests.map((d) => ({ slug: d.slug, name: d.name }))} preselect={sp.destination} />
        <aside className="space-y-6 text-[15px]">
          <div>
            <p className="eyebrow">What happens next</p>
            <ol className="mt-3 list-decimal space-y-2 pl-5 text-ink/80">
              <li>You get a reference number right away.</li>
              <li>An advisor reviews your request and replies within 24 hours.</li>
              <li>We refine the plan together until it&apos;s right.</li>
              <li>Confirm with a deposit; pay the balance before you travel.</li>
            </ol>
          </div>
          <div className="bg-rice p-5">
            <p className="font-semibold">Free and no obligation</p>
            <p className="mt-1 text-ink/75">You only pay once you&apos;re happy with your itinerary and price.</p>
          </div>
        </aside>
      </div>
    </>
  );
}
