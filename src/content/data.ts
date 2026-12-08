/**
 * Site content for the static build. Edit the seed files under src/lib/db/seed/ to change tours,
 * destinations, travel styles, guides and FAQ, then rebuild/redeploy.
 */
import type { Tour, Destination, Theme, Article, Faq, Review } from "@/lib/content-types";
import { tourSeeds } from "@/lib/db/seed/tours";
import { destinationSeeds, themeSeeds } from "@/lib/db/seed/destinations";
import { articleSeeds, faqSeeds } from "@/lib/db/seed/articles";

const EPOCH = new Date("2026-12-08T00:00:00Z");

export const TOURS: Tour[] = tourSeeds.map((t, i) => ({
  id: i + 1,
  subtitle: "",
  summary: "",
  priceBasis: "per person, based on 2 travelers sharing, private tour",
  priceConfirmed: false,
  destinations: [],
  themes: [],
  travelStyle: "private",
  groupSizeMin: 1,
  groupSizeMax: 12,
  startCity: "",
  endCity: "",
  departures: "Daily, any date you choose",
  heroAlt: "",
  gallery: [],
  highlights: [],
  itinerary: [],
  route: [],
  hotelStandard: "",
  transport: "",
  guideService: "",
  included: [],
  excluded: [],
  addOns: [],
  faq: [],
  cancellationPolicy: "",
  goodToKnow: [],
  featured: false,
  recommendScore: 50,
  status: "published",
  seoTitle: null,
  seoDescription: null,
  createdAt: EPOCH,
  updatedAt: EPOCH,
  ...t,
})) as Tour[];

export const DESTINATIONS: Destination[] = destinationSeeds.map((d, i) => ({
  id: i + 1,
  region: "",
  heroAlt: "",
  body: "",
  bestTime: "",
  howLong: "",
  gettingThere: "",
  attractions: [],
  faq: [],
  lat: null,
  lng: null,
  seoTitle: null,
  seoDescription: null,
  published: true,
  sort: i,
  createdAt: EPOCH,
  updatedAt: EPOCH,
  ...d,
})) as Destination[];

export const THEMES: Theme[] = themeSeeds.map((t, i) => ({ id: i + 1, seoTitle: null, seoDescription: null, published: true, ...t })) as Theme[];

export const ARTICLES: Article[] = articleSeeds.map((a, i) => ({
  id: i + 1,
  category: "Plan your trip",
  coverAlt: "",
  sources: [],
  lastReviewedAt: null,
  requiresOfficialSource: false,
  author: "Travel Advisory Team",
  readingMinutes: 6,
  published: true,
  featured: false,
  seoTitle: null,
  seoDescription: null,
  faq: [],
  createdAt: EPOCH,
  updatedAt: EPOCH,
  ...a,
})) as Article[];

export const FAQS: Faq[] = faqSeeds.map((f, i) => ({ id: i + 1, published: true, ...f })) as Faq[];

/** Real, verified traveler reviews only. Leave empty until you have them — never invent reviews. */
export const REVIEWS: Review[] = [];

export const LANDING_PAGES = [
  {
    slug: "private-china-tours",
    headline: "Private China Tours, Planned by Local Experts",
    subheadline: "Your own guide and driver, hand-picked hotels and an itinerary built around you. Get a free, no-obligation quote within 24 hours.",
    heroImage: "/images/hero-great-wall.jpg",
    tourSlugs: ["classic-china-golden-triangle", "imperial-china-beijing-xian", "ultimate-china-private-journey"],
    bullets: ["Private English-speaking guides", "No forced shopping — ever", "Transparent USD pricing", "Free changes while you plan"],
    campaign: "google-ads-private-tours",
  },
];
