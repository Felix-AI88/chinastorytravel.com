import Image from "next/image";
import Link from "next/link";
import { getDestinations } from "@/lib/queries";
import { PageHero } from "@/components/site/PageHero";
import { Breadcrumbs } from "@/components/site/Breadcrumbs";
import { pageMeta } from "@/lib/seo";

export const revalidate = 300;
export const metadata = pageMeta({
  title: "China Destinations — Where to Go in China",
  description: "Travel guides to China's top destinations for US travelers: Beijing, Shanghai, Xi'an, Chengdu, Guilin, Zhangjiajie, Yunnan, Hong Kong and more.",
  path: "/destinations",
  image: "/images/yangshuo-countryside.jpg",
});

export default async function DestinationsPage() {
  const list = await getDestinations();
  return (
    <>
      <PageHero image="/images/yangshuo-countryside.jpg" alt="Karst peaks and river near Yangshuo" eyebrow="Destinations" title="Where to go in China" size="sm" breadcrumbs={<Breadcrumbs light items={[{ name: "Destinations", href: "/destinations" }]} />} />
      <div className="container-x grid gap-x-8 gap-y-14 py-16 sm:grid-cols-2 lg:grid-cols-3">
        {list.map((d) => (
          <Link key={d.slug} href={`/destinations/${d.slug}`} className="group">
            <div className="relative aspect-[4/3] overflow-hidden bg-rice">
              <Image src={d.heroImage} alt={d.heroAlt || d.name} fill sizes="(min-width:1024px) 33vw, (min-width:640px) 50vw, 100vw" className="object-cover transition-transform duration-500 group-hover:scale-[1.03]" />
            </div>
            <p className="eyebrow mt-4">{d.region}</p>
            <h2 className="mt-1 text-[26px] group-hover:underline">{d.name}</h2>
            <p className="mt-2 text-[15px] text-ink/70">{d.summary}</p>
          </Link>
        ))}
      </div>
    </>
  );
}
