import Link from "next/link";
import { PlainHeader } from "@/components/site/PageHero";
import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta({ title: "Thank you — request received", description: "Your request has been received.", path: "/inquiry/thank-you", noindex: true });

export default async function ThankYou({ searchParams }: { searchParams: Promise<{ ref?: string; type?: string }> }) {
  const { ref, type } = await searchParams;
  const safeRef = ref && /^CST-[A-Z]-[A-Z0-9]{6}$/.test(ref) ? ref : null;
  return (
    <>
      <PlainHeader title="Thank you — we've received your request" eyebrow={type === "consultation" ? "Advisor call requested" : "Request received"} />
      <div className="container-x max-w-3xl py-14 text-[17px]">
        {safeRef && (
          <p className="border border-line bg-white p-6">
            Your reference number: <strong className="font-mono text-[20px] tracking-wider">{safeRef}</strong>
            <span className="mt-1 block text-[14px] text-stone">Please quote it in any messages. We&apos;ve also sent a confirmation email (check your spam folder if you don&apos;t see it).</span>
          </p>
        )}
        <h2 className="mt-10 text-[28px]">What happens next</h2>
        <ol className="mt-4 list-decimal space-y-2 pl-6 text-ink/80">
          <li>A local travel advisor reviews your request.</li>
          <li>Within 24 hours you receive {type === "consultation" ? "a confirmed call time" : "a suggested itinerary and USD price"}.</li>
          <li>We refine it together — nothing is booked until you confirm.</li>
        </ol>
        <div className="mt-10 flex flex-wrap gap-3">
          <Link href="/china-tours" className="btn-primary">Browse more tours</Link>
          <Link href="/travel-guide" className="btn-outline">Read our China travel guide</Link>
        </div>
      </div>
    </>
  );
}
