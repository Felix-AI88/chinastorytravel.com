import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/seo";
import { getArticles, getDestinations, getPublishedTours, getThemes } from "@/lib/queries";

export const dynamic = "force-static";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [tours, dests, themes, articles] = await Promise.all([getPublishedTours(), getDestinations(), getThemes(), getArticles()]);
  const u = (path: string, priority: number, lastModified?: Date | string | null): MetadataRoute.Sitemap[number] => ({
    url: `${SITE_URL}${path}`,
    priority,
    ...(lastModified ? { lastModified } : {}),
  });
  return [
    u("/", 1),
    u("/china-tours", 0.9),
    u("/china-tours-from-usa", 0.8),
    u("/visa-free-china-tours", 0.8),
    u("/tailor-made", 0.8),
    u("/destinations", 0.7),
    u("/travel-guide", 0.7),
    u("/get-a-quote", 0.6),
    u("/about", 0.5),
    u("/contact", 0.5),
    u("/faq", 0.5),
    u("/reviews", 0.4),
    ...tours.map((t) => u(`/china-tours/${t.slug}`, 0.8)),
    ...themes.map((t) => u(`/china-tours/style/${t.slug}`, 0.6)),
    ...dests.map((d) => u(`/destinations/${d.slug}`, 0.7)),
    ...articles.map((a) => u(`/travel-guide/${a.slug}`, 0.6, a.lastReviewedAt)),
    u("/privacy-policy", 0.2),
    u("/terms", 0.2),
    u("/cancellation-policy", 0.2),
  ];
}
