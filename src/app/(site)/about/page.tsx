import Link from "next/link";
import { PageHero } from "@/components/site/PageHero";
import { Breadcrumbs } from "@/components/site/Breadcrumbs";
import { getSiteConfig } from "@/lib/settings";
import { pageMeta } from "@/lib/seo";

export const revalidate = 300;
export const metadata = pageMeta({
  title: "About Us — Local China Travel Experts",
  description: "We are a China-based travel company designing private, tailor-made China tours for American travelers, with our own team on the ground.",
  path: "/about",
  image: "/images/beijing-hutong.jpg",
});

export default async function AboutPage() {
  const site = await getSiteConfig();
  const c = site.company;
  return (
    <>
      <PageHero image="/images/beijing-hutong.jpg" alt="A Beijing hutong lane" eyebrow="About us" title="Local China travel experts" size="sm" breadcrumbs={<Breadcrumbs light items={[{ name: "About", href: "/about" }]} />} />
      <div className="container-x grid gap-14 py-16 lg:grid-cols-[1fr_360px]">
        <div className="prose-cst max-w-3xl">
          <p className="!text-[21px] leading-relaxed">
            {site.brandName} is the English-language travel brand of a travel company based in China. We design and operate private, tailor-made journeys for travelers from the United States — directly, without overseas middlemen.
          </p>
          <h2>Why we started</h2>
          <p>
            Many Americans want to see China but aren&apos;t sure where to start: visas, payments, apps, trains and language can feel daunting. Our team lives here. We plan trips the way we&apos;d show our own friends around — at a sensible pace, with great guides, good food and no shopping-stop detours.
          </p>
          <h2>How we work</h2>
          <ul>
            <li><strong>Private by default.</strong> Your own guide and driver, on the dates you choose.</li>
            <li><strong>Transparent pricing in USD.</strong> Itemized quotes; we tell you exactly what&apos;s included.</li>
            <li><strong>No forced shopping.</strong> Never.</li>
            <li><strong>Secure payments.</strong> Deposits and balances are paid on secure hosted payment pages; we never handle your card details.</li>
            <li><strong>Support on the ground.</strong> A local team you can reach 24/7 during your trip.</li>
          </ul>
          {c.offices.length > 0 && (
            <>
              <h2>Our offices</h2>
              <p>{c.offices.join(" · ")}</p>
            </>
          )}
          <h2>Our team</h2>
          <p className="text-stone">[PLACEHOLDER — add real team members with photos, roles and years of experience before launch. Do not publish anyone without their consent.]</p>
        </div>
        <aside>
          <div className="border border-line bg-white p-6 text-[15px]" id="licenses">
            <h2 className="font-sans text-[16px] font-semibold uppercase tracking-wider">Company &amp; licenses</h2>
            <dl className="mt-4 space-y-3">
              <div><dt className="text-[13px] text-stone">Legal entity</dt><dd>{c.legalName ?? "[To be confirmed]"}</dd></div>
              <div><dt className="text-[13px] text-stone">China travel agency business license (旅行社业务经营许可证)</dt><dd>{c.chinaTravelAgencyLicense ?? "[License number to be displayed once confirmed]"}</dd></div>
              <div><dt className="text-[13px] text-stone">US seller-of-travel registration (if applicable)</dt><dd>{c.usSellerOfTravel ?? "[To be confirmed — e.g. California, Florida, Washington or Hawaii registration if required]"}</dd></div>
              {c.registeredAddress && <div><dt className="text-[13px] text-stone">Registered address</dt><dd>{c.registeredAddress}</dd></div>}
            </dl>
          </div>
          <div className="mt-6 bg-pine p-6 text-white">
            <p className="font-display text-[22px]">Ready to plan?</p>
            <Link href="/tailor-made" className="btn-gold mt-4">Plan My Trip</Link>
          </div>
        </aside>
      </div>
    </>
  );
}
