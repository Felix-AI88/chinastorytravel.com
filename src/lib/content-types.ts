import type { tours, destinations, themes, articles, faqs, reviews } from "./db/schema";
export type Tour = typeof tours.$inferSelect;
export type Destination = typeof destinations.$inferSelect;
export type Theme = typeof themes.$inferSelect;
export type Article = typeof articles.$inferSelect;
export type Faq = typeof faqs.$inferSelect;
export type Review = typeof reviews.$inferSelect;
