import { getApprovedReviews } from "@/lib/queries";
import { PlainHeader } from "@/components/site/PageHero";
import { Breadcrumbs } from "@/components/site/Breadcrumbs";
import { ReviewList } from "@/components/site/ReviewList";
import { ReviewForm } from "@/components/forms/ReviewForm";
import { pageMeta } from "@/lib/seo";

export const revalidate = 300;
export const metadata = pageMeta({ title: "Traveler Reviews", description: "Reviews from travelers who have toured China with us. We only publish reviews linked to real bookings.", path: "/reviews" });

export default async function ReviewsPage() {
  const reviews = await getApprovedReviews();
  return (
    <>
      <PlainHeader title="Traveler reviews" eyebrow="Reviews"><Breadcrumbs items={[{ name: "Reviews", href: "/reviews" }]} /></PlainHeader>
      <div className="container-x py-14">
        <section className="mb-12 max-w-3xl text-[15px] text-ink/75">
          <h2 className="font-sans text-[15px] font-semibold uppercase tracking-wider text-ink">Our review policy</h2>
          <p className="mt-2">Every review on this page is linked to a real booking and checked before publishing. We never write, buy or edit reviews, and we publish negative reviews too (removing only abusive content or personal data).</p>
        </section>
        <ReviewList reviews={reviews} />
        <section id="write" className="mt-20 scroll-mt-28 border-t border-line pt-12">
          <h2 className="text-[30px]">Write a review</h2>
          <p className="mt-2 mb-6 text-ink/70">Traveled with us? Use your booking reference and email so we can verify your trip.</p>
          <ReviewForm />
        </section>
      </div>
    </>
  );
}
