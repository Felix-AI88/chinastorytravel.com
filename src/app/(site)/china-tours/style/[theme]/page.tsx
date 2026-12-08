import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getDestinations, getPublishedTours, getTheme, getThemes } from "@/lib/queries";
import { PageHero } from "@/components/site/PageHero";
import { Breadcrumbs } from "@/components/site/Breadcrumbs";
import { TourExplorer } from "@/components/site/TourExplorer";
import { pageMeta } from "@/lib/seo";

export const dynamicParams = false;

export async function generateStaticParams() {
  try {
    return (await getThemes()).map((t) => ({ theme: t.slug }));
  } catch {
    return [];
  }
}

export async function generateMetadata({ params }: { params: Promise<{ theme: string }> }) {
  const t = await getTheme((await params).theme);
  if (!t) return {};
  return pageMeta({ title: t.seoTitle ?? `${t.name} | Private China Tours`, description: t.seoDescription ?? t.description, path: `/china-tours/style/${t.slug}`, image: t.image });
}

export default async function ThemePage({ params }: { params: Promise<{ theme: string }> }) {
  const { theme } = await params;
  const [t, tours, destinations, themes] = await Promise.all([getTheme(theme), getPublishedTours(), getDestinations(), getThemes()]);
  if (!t) notFound();
  return (
    <>
      <PageHero
        image={t.image}
        alt=""
        eyebrow="Travel style"
        title={t.name}
        size="sm"
        breadcrumbs={<Breadcrumbs light items={[{ name: "China Tours", href: "/china-tours" }, { name: t.name, href: `/china-tours/style/${t.slug}` }]} />}
      >
        <p className="mt-4 max-w-2xl text-[18px] text-white/90">{t.description}</p>
      </PageHero>
      <div className="container-x py-12">
        <div className="mb-8 flex flex-wrap gap-2">
          {themes.map((x) => (
            <Link key={x.slug} href={`/china-tours/style/${x.slug}`} className="chip" data-active={x.slug === t.slug}>{x.name}</Link>
          ))}
        </div>
        <Suspense>
          <TourExplorer tours={tours} fixed={{ theme: t.slug }} destinations={destinations.map((d) => ({ slug: d.slug, name: d.name }))} themes={themes.map((x) => ({ slug: x.slug, name: x.name }))} />
        </Suspense>
      </div>
    </>
  );
}
