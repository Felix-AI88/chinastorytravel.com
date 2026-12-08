import Link from "next/link";
import { notFound } from "next/navigation";
import { getArticle, getArticles, getPublishedTours } from "@/lib/queries";
import { PageHero } from "@/components/site/PageHero";
import { Breadcrumbs } from "@/components/site/Breadcrumbs";
import { Markdown } from "@/components/site/Markdown";
import { Faq } from "@/components/site/Faq";
import { TourCard } from "@/components/site/TourCard";
import { JsonLd } from "@/components/site/JsonLd";
import { pageMeta, SITE_URL } from "@/lib/seo";
import { fmtDate } from "@/lib/utils";

export const dynamicParams = false;

export async function generateStaticParams() {
  try {
    return (await getArticles()).map((a) => ({ slug: a.slug }));
  } catch {
    return [];
  }
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const a = await getArticle((await params).slug);
  if (!a) return {};
  return pageMeta({ title: a.seoTitle ?? a.title, description: a.seoDescription ?? a.excerpt, path: `/travel-guide/${a.slug}`, image: a.coverImage, type: "article" });
}

export default async function ArticlePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const [a, all, tours] = await Promise.all([getArticle(slug), getArticles(), getPublishedTours()]);
  if (!a) notFound();
  const more = all.filter((x) => x.slug !== a.slug).slice(0, 4);
  return (
    <>
      <PageHero image={a.coverImage} alt={a.coverAlt} eyebrow={a.category} title={a.title} size="sm" breadcrumbs={<Breadcrumbs light items={[{ name: "Travel Guide", href: "/travel-guide" }, { name: a.title, href: `/travel-guide/${a.slug}` }]} />} />
      <div className="container-x grid gap-14 py-14 lg:grid-cols-[1fr_300px]">
        <article className="min-w-0 max-w-3xl">
          <p className="text-[14px] text-stone">
            By {a.author} · {a.readingMinutes} min read
            {a.lastReviewedAt && <> · <strong className="text-ink">Last reviewed {fmtDate(a.lastReviewedAt)}</strong></>}
          </p>
          <p className="mt-6 text-[20px] leading-relaxed text-ink/85">{a.excerpt}</p>
          <div className="mt-6"><Markdown source={a.body} /></div>
          {a.faq.length > 0 && (<><h2 className="mt-12 mb-4 text-[28px]">Frequently asked questions</h2><Faq items={a.faq} /></>)}
          {a.sources.length > 0 && (
            <section className="mt-12 border-t border-line pt-6" aria-labelledby="sources">
              <h2 id="sources" className="font-sans text-[15px] font-semibold uppercase tracking-wider">Official sources</h2>
              <ul className="mt-3 space-y-1.5 text-[15px]">
                {a.sources.map((s) => <li key={s.url}><a href={s.url} className="link" target="_blank" rel="noopener">{s.label}</a></li>)}
              </ul>
              {a.lastReviewedAt && <p className="mt-3 text-[13px] text-stone">Information checked against these sources on {fmtDate(a.lastReviewedAt)}. Rules can change without notice.</p>}
            </section>
          )}
          <div className="mt-12 bg-pine p-8 text-white">
            <p className="font-display text-[26px]">Planning a trip to China?</p>
            <p className="mt-2 text-white/85">A local expert will design your private itinerary and send a USD quote within 24 hours.</p>
            <div className="mt-5 flex flex-wrap gap-3"><Link href="/tailor-made" className="btn-gold">Plan My Trip</Link><Link href="/china-tours" className="btn-ghost-light">Browse tours</Link></div>
          </div>
        </article>
        <aside className="space-y-10">
          <div>
            <p className="eyebrow mb-3">More guides</p>
            <ul className="space-y-3">{more.map((m) => <li key={m.slug}><Link href={`/travel-guide/${m.slug}`} className="text-[16px] hover:underline">{m.title}</Link></li>)}</ul>
          </div>
          <div>
            <p className="eyebrow mb-3">Popular tour</p>
            {tours[0] && <TourCard tour={tours[0]} />}
          </div>
        </aside>
      </div>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Article",
          headline: a.title,
          description: a.excerpt,
          image: SITE_URL + a.coverImage,
          dateModified: a.lastReviewedAt ?? a.updatedAt,
          datePublished: a.createdAt,
          author: { "@type": "Organization", name: a.author },
          publisher: { "@id": `${SITE_URL}/#organization` },
          mainEntityOfPage: `${SITE_URL}/travel-guide/${a.slug}`,
        }}
      />
    </>
  );
}
