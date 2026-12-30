import Link from "next/link";
import { Suspense } from "react";
import { PlainHeader } from "@/components/site/PageHero";
import { ThankYouBody, ThankYouHeading } from "@/components/forms/ThankYouBody";
import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta({ title: "Request status", description: "Check your request status and next steps.", path: "/inquiry/thank-you", noindex: true });

export default function ThankYou() {
  return (
    <>
      <Suspense fallback={<PlainHeader title="Request status" />}>
        <ThankYouHeading />
      </Suspense>
      <div className="container-x max-w-3xl py-14 text-[17px]">
        <Suspense fallback={null}><ThankYouBody /></Suspense>
        <div className="mt-10 flex flex-wrap gap-3">
          <Link href="/china-tours" className="btn-primary">Browse more tours</Link>
          <Link href="/travel-guide" className="btn-outline">Read our China travel guide</Link>
        </div>
      </div>
    </>
  );
}
