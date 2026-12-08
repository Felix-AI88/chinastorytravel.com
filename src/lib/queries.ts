import { ARTICLES, DESTINATIONS, FAQS, REVIEWS, THEMES, TOURS } from "@/content/data";
import type { Tour } from "./content-types";
export type { Tour, Destination, Theme, Article } from "./content-types";

const published = () => TOURS.filter((t) => t.status === "published").sort((a, b) => b.recommendScore - a.recommendScore);

export const getPublishedTours = async () => published();
export const getTour = async (slug: string) => published().find((t) => t.slug === slug) ?? null;
export const getDestinations = async () => DESTINATIONS.filter((d) => d.published).sort((a, b) => a.sort - b.sort);
export const getDestination = async (slug: string) => DESTINATIONS.find((d) => d.slug === slug && d.published) ?? null;
export const getThemes = async () => THEMES.filter((t) => t.published).sort((a, b) => a.sort - b.sort);
export const getTheme = async (slug: string) => THEMES.find((t) => t.slug === slug && t.published) ?? null;
export const getArticles = async () =>
  ARTICLES.filter((a) => a.published).sort((a, b) => Number(b.featured) - Number(a.featured) || a.id - b.id);
export const getArticle = async (slug: string) => ARTICLES.find((a) => a.slug === slug && a.published) ?? null;
export const getFaqs = async () => FAQS.filter((f) => f.published).sort((a, b) => a.sort - b.sort);
export const getApprovedReviews = async (tourId?: number) =>
  REVIEWS.filter((r) => r.status === "approved" && (!tourId || r.tourId === tourId));

export async function toursBySlugs(slugs: string[]) {
  const all = published();
  return slugs.map((s) => all.find((t) => t.slug === s)).filter(Boolean) as Tour[];
}

export function relatedTours(all: Tour[], tour: Tour, n = 3) {
  return all
    .filter((t) => t.id !== tour.id)
    .map((t) => ({
      t,
      score: t.destinations.filter((d) => tour.destinations.includes(d)).length * 3 + t.themes.filter((x) => tour.themes.includes(x)).length + t.recommendScore / 100,
    }))
    .sort((a, b) => b.score - a.score)
    .slice(0, n)
    .map((x) => x.t);
}

export { filterTours, type TourFilters } from "./tour-filter";
