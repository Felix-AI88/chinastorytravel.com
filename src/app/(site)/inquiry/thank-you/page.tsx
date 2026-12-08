import Link from "next/link";
import { Suspense } from "react";
import { PlainHeader } from "@/components/site/PageHero";
import { ThankYouBody, ThankYouHeading } from "@/components/forms/ThankYouBody";
import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta({ title: "Thank you — request received", description: "Your request has been received.", path: "/inquiry/thank-you", noindex: true });

export default function ThankYou() {
  return (
    <>
      <PlainHeader title="Thank you — we'll be in touch within 24 hours" eyebrow={<Suspense fallback="Request received"><ThankYouHeading /></Suspense>} />
      <div className="container-x max-w-3xl py-14 text-[17px]">
        <Suspense fallback={null}><ThankYouBody /></Suspense>
        <h2 className="mt-10 text-[28px]">What happens next</h2>
        <ol className="mt-4 list-decimal space-y-2 pl-6 text-ink/80">
          <li>A local travel advisor reviews your request.</li>
          <li>Within 24 hours you receive a reply by email with a suggested itinerary and price in USD (or a confirmed call time).</li>
          <li>We refine it together. Nothing is booked and nothing is charged until you confirm in writing.</li>
        </ol>
        <div className="mt-10 flex flex-wrap gap-3">
          <Link href="/china-tours" className="btn-primary">Browse more tours</Link>
          <Link href="/travel-guide" className="btn-outline">Read our China travel guide</Link>
        </div>
      </div>
    </>
  );
}
