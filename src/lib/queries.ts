import { cache } from "react";
import { and, asc, desc, eq, inArray } from "drizzle-orm";
import { db, schema } from "./db";

export type Tour = typeof schema.tours.$inferSelect;
export type Destination = typeof schema.destinations.$inferSelect;
export type Theme = typeof schema.themes.$inferSelect;
export type Article = typeof schema.articles.$inferSelect;

export const getPublishedTours = cache(async () =>
  db.select().from(schema.tours).where(eq(schema.tours.status, "published")).orderBy(desc(schema.tours.recommendScore)),
);

export const getTour = cache(async (slug: string) => {
  const [t] = await db
    .select()
    .from(schema.tours)
    .where(and(eq(schema.tours.slug, slug), eq(schema.tours.status, "published")));
  return t ?? null;
});

export const getDestinations = cache(async () =>
  db.select().from(schema.destinations).where(eq(schema.destinations.published, true)).orderBy(asc(schema.destinations.sort)),
);
export const getDestination = cache(async (slug: string) => {
  const [d] = await db
    .select()
    .from(schema.destinations)
    .where(and(eq(schema.destinations.slug, slug), eq(schema.destinations.published, true)));
  return d ?? null;
});

export const getThemes = cache(async () =>
  db.select().from(schema.themes).where(eq(schema.themes.published, true)).orderBy(asc(schema.themes.sort)),
);
export const getTheme = cache(async (slug: string) => {
  const [t] = await db.select().from(schema.themes).where(and(eq(schema.themes.slug, slug), eq(schema.themes.published, true)));
  return t ?? null;
});

export const getArticles = cache(async () =>
  db.select().from(schema.articles).where(eq(schema.articles.published, true)).orderBy(desc(schema.articles.featured), asc(schema.articles.id)),
);
export const getArticle = cache(async (slug: string) => {
  const [a] = await db.select().from(schema.articles).where(and(eq(schema.articles.slug, slug), eq(schema.articles.published, true)));
  return a ?? null;
});

export const getFaqs = cache(async () =>
  db.select().from(schema.faqs).where(eq(schema.faqs.published, true)).orderBy(asc(schema.faqs.sort)),
);

export const getApprovedReviews = cache(async (tourId?: number) => {
  const where = tourId
    ? and(eq(schema.reviews.status, "approved"), eq(schema.reviews.tourId, tourId))
    : eq(schema.reviews.status, "approved");
  return db.select().from(schema.reviews).where(where).orderBy(desc(schema.reviews.createdAt)).limit(50);
});

export async function toursBySlugs(slugs: string[]) {
  if (!slugs.length) return [];
  const rows = await db
    .select()
    .from(schema.tours)
    .where(and(inArray(schema.tours.slug, slugs), eq(schema.tours.status, "published")));
  return slugs.map((s) => rows.find((r) => r.slug === s)).filter(Boolean) as Tour[];
}

export function relatedTours(all: Tour[], tour: Tour, n = 3) {
  return all
    .filter((t) => t.id !== tour.id)
    .map((t) => ({
      t,
      score:
        t.destinations.filter((d) => tour.destinations.includes(d)).length * 3 +
        t.themes.filter((x) => tour.themes.includes(x)).length +
        t.recommendScore / 100,
    }))
    .sort((a, b) => b.score - a.score)
    .slice(0, n)
    .map((x) => x.t);
}

export { filterTours, type TourFilters } from "./tour-filter";
