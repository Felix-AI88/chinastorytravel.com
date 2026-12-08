import Image from "next/image";
import Link from "next/link";
import { getArticles } from "@/lib/queries";
import { PageHero } from "@/components/site/PageHero";
import { Breadcrumbs } from "@/components/site/Breadcrumbs";
import { pageMeta } from "@/lib/seo";

export const revalidate = 300;
export const metadata = pageMeta({
  title: "China Travel Guide for Americans — Visas, Money, Trains & Tips",
  description: "Practical China travel advice for US travelers: visa requirements, Alipay and WeChat Pay, eSIMs, high-speed trains, costs, safety and itineraries.",
  path: "/travel-guide",
  image: "/images/xian-city-wall.jpg",
});

export default async function GuideIndex() {
  const list = await getArticles();
  const cats = [...new Set(list.map((a) => a.category))];
  return (
    <>
      <PageHero image="/images/xian-city-wall.jpg" alt="Xi'an city wall" eyebrow="Travel guide" title="China travel guide" size="sm" breadcrumbs={<Breadcrumbs light items={[{ name: "Travel Guide", href: "/travel-guide" }]} />}>
        <p className="mt-4 max-w-2xl text-[18px] text-white/90">Clear, up-to-date answers for planning a trip to China from the United States.</p>
      </PageHero>
      <div className="container-x py-16">
        {cats.map((c) => (
          <section key={c} className="mb-16">
            <h2 className="mb-6 border-b border-line pb-3 text-[28px]">{c}</h2>
            <div className="grid gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
              {list.filter((a) => a.category === c).map((a) => (
                <Link key={a.slug} href={`/travel-guide/${a.slug}`} className="group">
                  <div className="relative aspect-[16/10] overflow-hidden bg-rice">
                    <Image src={a.coverImage} alt={a.coverAlt} fill sizes="(min-width:1024px) 33vw, 50vw" className="object-cover transition-transform duration-500 group-hover:scale-[1.03]" />
                  </div>
                  <h3 className="mt-4 text-[22px] leading-snug group-hover:underline">{a.title}</h3>
                  <p className="mt-2 text-[15px] text-ink/70">{a.excerpt}</p>
                  <p className="mt-2 text-[13px] text-stone">{a.readingMinutes} min read{a.lastReviewedAt ? ` · Reviewed ${a.lastReviewedAt}` : ""}</p>
                </Link>
              ))}
            </div>
          </section>
        ))}
      </div>
    </>
  );
}
