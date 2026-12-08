import type { tours } from "./db/schema";

export type Tour = typeof tours.$inferSelect;

/* -------- Tour filtering (used by /china-tours; pure and unit-tested) -------- */

export type TourFilters = {
  destination?: string;
  duration?: string; // "1-4" | "5-7" | "8-10" | "11+"
  budget?: string; // "under-700" | "700-1500" | "1500-3000" | "3000+"
  theme?: string;
  style?: string; // private | small-group
  group?: string; // number of travelers
  month?: string; // YYYY-MM (private tours depart daily; kept for the booking form)
  sort?: string; // recommended | price-asc | price-desc | days-asc | days-desc
  q?: string;
};

export function filterTours(all: Tour[], f: TourFilters) {
  let list = [...all];
  if (f.destination) list = list.filter((t) => t.destinations.includes(f.destination!));
  if (f.theme) list = list.filter((t) => t.themes.includes(f.theme!));
  if (f.style) list = list.filter((t) => t.travelStyle === f.style);
  if (f.duration) {
    const [min, max] = f.duration === "11+" ? [11, 99] : f.duration.split("-").map(Number);
    list = list.filter((t) => t.durationDays >= min && t.durationDays <= (max ?? 99));
  }
  if (f.budget) {
    const map: Record<string, [number, number]> = {
      "under-700": [0, 699],
      "700-1500": [700, 1500],
      "1500-3000": [1501, 3000],
      "3000+": [3001, 1e9],
    };
    const r = map[f.budget];
    if (r) list = list.filter((t) => t.priceFromUsd >= r[0] && t.priceFromUsd <= r[1]);
  }
  if (f.group) {
    const n = Number(f.group);
    if (n > 0) list = list.filter((t) => n >= t.groupSizeMin && n <= t.groupSizeMax);
  }
  if (f.q) {
    const q = f.q.toLowerCase();
    list = list.filter((t) => [t.title, t.subtitle, t.summary, ...t.destinations, ...t.highlights].join(" ").toLowerCase().includes(q));
  }
  switch (f.sort) {
    case "price-asc":
      list.sort((a, b) => a.priceFromUsd - b.priceFromUsd);
      break;
    case "price-desc":
      list.sort((a, b) => b.priceFromUsd - a.priceFromUsd);
      break;
    case "days-asc":
      list.sort((a, b) => a.durationDays - b.durationDays);
      break;
    case "days-desc":
      list.sort((a, b) => b.durationDays - a.durationDays);
      break;
    default:
      list.sort((a, b) => b.recommendScore - a.recommendScore);
  }
  return list;
}
