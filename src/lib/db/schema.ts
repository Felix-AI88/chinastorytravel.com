import {
  pgTable,
  serial,
  text,
  integer,
  boolean,
  timestamp,
  jsonb,
  date,
  uniqueIndex,
  index,
  varchar,
} from "drizzle-orm/pg-core";

const ts = (name: string) => timestamp(name, { withTimezone: true });
const created = () => ts("created_at").defaultNow().notNull();
const updated = () => ts("updated_at").defaultNow().notNull();

/* ----------------------------- Content ----------------------------- */

export type ItineraryDay = {
  day: number;
  title: string;
  description: string;
  meals?: string; // e.g. "B, L"
  overnight?: string;
  activities?: string[];
};
export type AddOn = { id: string; name: string; description?: string; priceUsd: number; per: "person" | "group" };
export type FaqItem = { q: string; a: string };
export type GalleryImage = { src: string; alt: string };
export type RouteStop = { city: string; lat: number; lng: number; nights?: number };

export const destinations = pgTable("destinations", {
  id: serial("id").primaryKey(),
  slug: varchar("slug", { length: 80 }).notNull().unique(),
  name: text("name").notNull(),
  region: text("region").notNull().default(""),
  heroImage: text("hero_image").notNull(),
  heroAlt: text("hero_alt").notNull().default(""),
  summary: text("summary").notNull(),
  body: text("body").notNull().default(""), // markdown travel guide
  bestTime: text("best_time").notNull().default(""),
  howLong: text("how_long").notNull().default(""),
  gettingThere: text("getting_there").notNull().default(""),
  attractions: jsonb("attractions").$type<{ name: string; description: string }[]>().notNull().default([]),
  faq: jsonb("faq").$type<FaqItem[]>().notNull().default([]),
  lat: text("lat"),
  lng: text("lng"),
  seoTitle: text("seo_title"),
  seoDescription: text("seo_description"),
  published: boolean("published").notNull().default(true),
  sort: integer("sort").notNull().default(0),
  createdAt: created(),
  updatedAt: updated(),
});

export const themes = pgTable("themes", {
  id: serial("id").primaryKey(),
  slug: varchar("slug", { length: 80 }).notNull().unique(),
  name: text("name").notNull(),
  description: text("description").notNull(),
  image: text("image").notNull(),
  seoTitle: text("seo_title"),
  seoDescription: text("seo_description"),
  sort: integer("sort").notNull().default(0),
  published: boolean("published").notNull().default(true),
});

export const tours = pgTable(
  "tours",
  {
    id: serial("id").primaryKey(),
    slug: varchar("slug", { length: 120 }).notNull().unique(),
    title: text("title").notNull(),
    subtitle: text("subtitle").notNull().default(""),
    summary: text("summary").notNull().default(""),
    durationDays: integer("duration_days").notNull(),
    priceFromUsd: integer("price_from_usd").notNull(), // whole dollars per person
    priceBasis: text("price_basis").notNull().default("per person, based on 2 travelers sharing, private tour"),
    priceConfirmed: boolean("price_confirmed").notNull().default(false), // false => shown as sample price
    destinations: jsonb("destinations").$type<string[]>().notNull().default([]),
    themes: jsonb("themes").$type<string[]>().notNull().default([]),
    travelStyle: text("travel_style").notNull().default("private"), // private | small-group
    groupSizeMin: integer("group_size_min").notNull().default(1),
    groupSizeMax: integer("group_size_max").notNull().default(12),
    startCity: text("start_city").notNull().default(""),
    endCity: text("end_city").notNull().default(""),
    departures: text("departures").notNull().default("Daily, any date you choose"),
    heroImage: text("hero_image").notNull(),
    heroAlt: text("hero_alt").notNull().default(""),
    gallery: jsonb("gallery").$type<GalleryImage[]>().notNull().default([]),
    highlights: jsonb("highlights").$type<string[]>().notNull().default([]),
    itinerary: jsonb("itinerary").$type<ItineraryDay[]>().notNull().default([]),
    route: jsonb("route").$type<RouteStop[]>().notNull().default([]),
    hotelStandard: text("hotel_standard").notNull().default(""),
    transport: text("transport").notNull().default(""),
    guideService: text("guide_service").notNull().default(""),
    included: jsonb("included").$type<string[]>().notNull().default([]),
    excluded: jsonb("excluded").$type<string[]>().notNull().default([]),
    addOns: jsonb("add_ons").$type<AddOn[]>().notNull().default([]),
    faq: jsonb("faq").$type<FaqItem[]>().notNull().default([]),
    cancellationPolicy: text("cancellation_policy").notNull().default(""),
    goodToKnow: jsonb("good_to_know").$type<string[]>().notNull().default([]),
    featured: boolean("featured").notNull().default(false),
    recommendScore: integer("recommend_score").notNull().default(50),
    status: text("status").notNull().default("published"), // draft | published | archived
    seoTitle: text("seo_title"),
    seoDescription: text("seo_description"),
    createdAt: created(),
    updatedAt: updated(),
  },
  (t) => [index("tours_status_idx").on(t.status)],
);

export const articles = pgTable("articles", {
  id: serial("id").primaryKey(),
  slug: varchar("slug", { length: 140 }).notNull().unique(),
  title: text("title").notNull(),
  excerpt: text("excerpt").notNull(),
  body: text("body").notNull(), // markdown
  category: text("category").notNull().default("Plan your trip"),
  coverImage: text("cover_image").notNull(),
  coverAlt: text("cover_alt").notNull().default(""),
  sources: jsonb("sources").$type<{ label: string; url: string }[]>().notNull().default([]),
  lastReviewedAt: date("last_reviewed_at"),
  requiresOfficialSource: boolean("requires_official_source").notNull().default(false),
  author: text("author").notNull().default("Travel Advisory Team"),
  readingMinutes: integer("reading_minutes").notNull().default(6),
  published: boolean("published").notNull().default(true),
  featured: boolean("featured").notNull().default(false),
  seoTitle: text("seo_title"),
  seoDescription: text("seo_description"),
  faq: jsonb("faq").$type<FaqItem[]>().notNull().default([]),
  createdAt: created(),
  updatedAt: updated(),
});

export const faqs = pgTable("faqs", {
  id: serial("id").primaryKey(),
  category: text("category").notNull().default("General"),
  question: text("question").notNull(),
  answer: text("answer").notNull(),
  showOnHome: boolean("show_on_home").notNull().default(false),
  sort: integer("sort").notNull().default(0),
  published: boolean("published").notNull().default(true),
});

export const reviews = pgTable("reviews", {
  id: serial("id").primaryKey(),
  customerName: text("customer_name").notNull(),
  location: text("location"),
  tourId: integer("tour_id").references(() => tours.id, { onDelete: "set null" }),
  bookingId: integer("booking_id"),
  rating: integer("rating").notNull(),
  title: text("title").notNull(),
  body: text("body").notNull(),
  travelMonth: text("travel_month"),
  verified: boolean("verified").notNull().default(false), // true only when tied to a real booking
  status: text("status").notNull().default("pending"), // pending | approved | rejected
  source: text("source").notNull().default("website"),
  moderatedBy: integer("moderated_by"),
  createdAt: created(),
});

export const landingPages = pgTable("landing_pages", {
  id: serial("id").primaryKey(),
  slug: varchar("slug", { length: 120 }).notNull().unique(),
  headline: text("headline").notNull(),
  subheadline: text("subheadline").notNull().default(""),
  heroImage: text("hero_image").notNull(),
  tourSlugs: jsonb("tour_slugs").$type<string[]>().notNull().default([]),
  bullets: jsonb("bullets").$type<string[]>().notNull().default([]),
  campaign: text("campaign"),
  couponCode: text("coupon_code"),
  published: boolean("published").notNull().default(true),
  createdAt: created(),
});

export const redirects = pgTable("redirects", {
  id: serial("id").primaryKey(),
  fromPath: text("from_path").notNull().unique(),
  toPath: text("to_path").notNull(),
  createdAt: created(),
});

export const media = pgTable("media", {
  id: serial("id").primaryKey(),
  url: text("url").notNull().unique(),
  alt: text("alt").notNull().default(""),
  credit: text("credit"),
  license: text("license"),
  sourceUrl: text("source_url"),
  width: integer("width"),
  height: integer("height"),
  createdAt: created(),
});

/* ------------------------------ Staff ------------------------------ */

export const staffUsers = pgTable("staff_users", {
  id: serial("id").primaryKey(),
  email: varchar("email", { length: 200 }).notNull().unique(),
  name: text("name").notNull(),
  passwordHash: text("password_hash").notNull(),
  role: text("role").notNull().default("sales"), // owner | admin | sales | content | finance
  active: boolean("active").notNull().default(true),
  lastLoginAt: ts("last_login_at"),
  createdAt: created(),
});

export const auditLog = pgTable("audit_log", {
  id: serial("id").primaryKey(),
  staffId: integer("staff_id"),
  action: text("action").notNull(),
  entity: text("entity").notNull(),
  entityId: text("entity_id"),
  detail: jsonb("detail").$type<Record<string, unknown>>(),
  createdAt: created(),
});

export const settings = pgTable("settings", {
  key: varchar("key", { length: 80 }).primaryKey(),
  value: jsonb("value").$type<Record<string, unknown>>().notNull(),
  updatedAt: updated(),
});

/* ------------------------------- CRM ------------------------------- */

export type Attribution = {
  utm_source?: string;
  utm_medium?: string;
  utm_campaign?: string;
  utm_term?: string;
  utm_content?: string;
  gclid?: string;
  fbclid?: string;
  referrer?: string;
  landing?: string;
  firstSeen?: string;
};

export const customers = pgTable("customers", {
  id: serial("id").primaryKey(),
  email: varchar("email", { length: 200 }).notNull().unique(),
  firstName: text("first_name").notNull().default(""),
  lastName: text("last_name").notNull().default(""),
  phone: text("phone"),
  whatsapp: text("whatsapp"),
  country: text("country").default("United States"),
  state: text("state"),
  firstTouch: jsonb("first_touch").$type<Attribution>(),
  marketingOptIn: boolean("marketing_opt_in").notNull().default(false),
  notes: text("notes"),
  createdAt: created(),
  updatedAt: updated(),
});

export const leads = pgTable(
  "leads",
  {
    id: serial("id").primaryKey(),
    ref: varchar("ref", { length: 24 }).notNull().unique(),
    customerId: integer("customer_id").references(() => customers.id).notNull(),
    type: text("type").notNull(), // quote | tailor_made | tour_inquiry | contact | consultation | landing_page | chat
    status: text("status").notNull().default("new"),
    tourId: integer("tour_id").references(() => tours.id, { onDelete: "set null" }),
    destinations: jsonb("destinations").$type<string[]>().notNull().default([]),
    startDate: date("start_date"),
    dateFlexibility: text("date_flexibility"),
    durationDays: integer("duration_days"),
    adults: integer("adults"),
    children: integer("children"),
    budget: text("budget"),
    interests: jsonb("interests").$type<string[]>().notNull().default([]),
    hotelLevel: text("hotel_level"),
    message: text("message"),
    preferredContact: text("preferred_contact"),
    consultationTime: text("consultation_time"),
    assignedTo: integer("assigned_to").references(() => staffUsers.id),
    attribution: jsonb("attribution").$type<Attribution>(),
    pageUrl: text("page_url"),
    lostReason: text("lost_reason"),
    estimatedValueUsd: integer("estimated_value_usd"),
    lastContactedAt: ts("last_contacted_at"),
    followUpCount: integer("follow_up_count").notNull().default(0),
    createdAt: created(),
    updatedAt: updated(),
  },
  (t) => [index("leads_status_idx").on(t.status), index("leads_customer_idx").on(t.customerId)],
);

export const leadActivities = pgTable("lead_activities", {
  id: serial("id").primaryKey(),
  leadId: integer("lead_id").references(() => leads.id, { onDelete: "cascade" }),
  customerId: integer("customer_id").references(() => customers.id),
  staffId: integer("staff_id").references(() => staffUsers.id),
  kind: text("kind").notNull(), // note | email | call | whatsapp | status | system | quote | payment
  body: text("body").notNull(),
  createdAt: created(),
});

/** Partially completed tailor-made forms (only stored after the traveler types an email). */
export const inquiryDrafts = pgTable("inquiry_drafts", {
  id: serial("id").primaryKey(),
  email: varchar("email", { length: 200 }).notNull(),
  data: jsonb("data").$type<Record<string, unknown>>().notNull(),
  reminderSentAt: ts("reminder_sent_at"),
  completedAt: ts("completed_at"),
  createdAt: created(),
  updatedAt: updated(),
});

export type QuoteLine = { label: string; qty: number; unitUsd: number };

export const quotes = pgTable("quotes", {
  id: serial("id").primaryKey(),
  ref: varchar("ref", { length: 24 }).notNull().unique(),
  leadId: integer("lead_id").references(() => leads.id),
  customerId: integer("customer_id").references(() => customers.id).notNull(),
  tourId: integer("tour_id").references(() => tours.id, { onDelete: "set null" }),
  title: text("title").notNull(),
  startDate: date("start_date"),
  travelers: integer("travelers").notNull().default(2),
  lines: jsonb("lines").$type<QuoteLine[]>().notNull().default([]),
  itinerary: jsonb("itinerary").$type<ItineraryDay[]>().notNull().default([]),
  totalUsd: integer("total_usd").notNull().default(0), // cents
  depositPercent: integer("deposit_percent").notNull().default(30),
  validUntil: date("valid_until"),
  notes: text("notes"),
  status: text("status").notNull().default("draft"), // draft | pending_review | sent | accepted | declined | expired
  aiGenerated: boolean("ai_generated").notNull().default(false),
  reviewedBy: integer("reviewed_by").references(() => staffUsers.id),
  createdBy: integer("created_by").references(() => staffUsers.id),
  publicToken: varchar("public_token", { length: 64 }).notNull(),
  createdAt: created(),
  updatedAt: updated(),
});

/* ---------------------------- Bookings ----------------------------- */

export const bookings = pgTable(
  "bookings",
  {
    id: serial("id").primaryKey(),
    ref: varchar("ref", { length: 24 }).notNull().unique(),
    customerId: integer("customer_id").references(() => customers.id).notNull(),
    leadId: integer("lead_id").references(() => leads.id),
    quoteId: integer("quote_id").references(() => quotes.id),
    tourId: integer("tour_id").references(() => tours.id, { onDelete: "set null" }),
    tourTitle: text("tour_title").notNull(),
    startDate: date("start_date"),
    endDate: date("end_date"),
    adults: integer("adults").notNull().default(2),
    children: integer("children").notNull().default(0),
    addOns: jsonb("add_ons").$type<{ id: string; name: string; priceUsd: number; per: string; qty: number }[]>().notNull().default([]),
    hotelLevel: text("hotel_level"),
    specialRequests: text("special_requests"),
    // Money is stored in cents (USD).
    listTotalCents: integer("list_total_cents").notNull().default(0),
    discountCents: integer("discount_cents").notNull().default(0),
    totalCents: integer("total_cents").notNull().default(0),
    priceConfirmed: boolean("price_confirmed").notNull().default(false),
    depositPercent: integer("deposit_percent").notNull().default(30),
    depositCents: integer("deposit_cents").notNull().default(0),
    paidCents: integer("paid_cents").notNull().default(0),
    refundedCents: integer("refunded_cents").notNull().default(0),
    balanceDueDate: date("balance_due_date"),
    couponCode: text("coupon_code"),
    status: text("status").notNull().default("pending_review"),
    accessToken: varchar("access_token", { length: 64 }).notNull(),
    attribution: jsonb("attribution").$type<Attribution>(),
    termsAcceptedAt: ts("terms_accepted_at"),
    lastPaymentReminderAt: ts("last_payment_reminder_at"),
    paymentReminderCount: integer("payment_reminder_count").notNull().default(0),
    reviewInviteSentAt: ts("review_invite_sent_at"),
    internalNotes: text("internal_notes"),
    createdAt: created(),
    updatedAt: updated(),
  },
  (t) => [index("bookings_status_idx").on(t.status), index("bookings_customer_idx").on(t.customerId)],
);

export const payments = pgTable(
  "payments",
  {
    id: serial("id").primaryKey(),
    bookingId: integer("booking_id").references(() => bookings.id).notNull(),
    kind: text("kind").notNull(), // deposit | balance | other
    provider: text("provider").notNull(), // stripe | paypal | airwallex | bank_transfer | dev_simulator | manual
    amountCents: integer("amount_cents").notNull(),
    currency: varchar("currency", { length: 3 }).notNull().default("USD"),
    status: text("status").notNull().default("pending"), // pending | succeeded | failed | cancelled | refunded | partially_refunded
    providerRef: text("provider_ref"),
    checkoutUrl: text("checkout_url"),
    testMode: boolean("test_mode").notNull().default(true),
    raw: jsonb("raw").$type<Record<string, unknown>>(),
    recordedBy: integer("recorded_by"),
    paidAt: ts("paid_at"),
    createdAt: created(),
  },
  (t) => [uniqueIndex("payments_provider_ref_idx").on(t.provider, t.providerRef)],
);

export const refunds = pgTable("refunds", {
  id: serial("id").primaryKey(),
  paymentId: integer("payment_id").references(() => payments.id).notNull(),
  bookingId: integer("booking_id").references(() => bookings.id).notNull(),
  amountCents: integer("amount_cents").notNull(),
  reason: text("reason").notNull(),
  status: text("status").notNull().default("requested"), // requested | approved | processed | rejected | failed
  providerRef: text("provider_ref"),
  requestedBy: integer("requested_by").references(() => staffUsers.id),
  approvedBy: integer("approved_by").references(() => staffUsers.id),
  error: text("error"),
  createdAt: created(),
  updatedAt: updated(),
});

export const coupons = pgTable("coupons", {
  id: serial("id").primaryKey(),
  code: varchar("code", { length: 40 }).notNull().unique(),
  description: text("description").notNull().default(""),
  kind: text("kind").notNull().default("percent"), // percent | fixed
  value: integer("value").notNull(), // percent (e.g. 5) or fixed USD dollars
  minTotalUsd: integer("min_total_usd").notNull().default(0),
  validFrom: date("valid_from"),
  validTo: date("valid_to"),
  maxUses: integer("max_uses"),
  uses: integer("uses").notNull().default(0),
  campaign: text("campaign"),
  active: boolean("active").notNull().default(true),
  createdAt: created(),
});

/* --------------------------- Customer auth -------------------------- */

export const customerTokens = pgTable("customer_tokens", {
  id: serial("id").primaryKey(),
  email: varchar("email", { length: 200 }).notNull(),
  tokenHash: varchar("token_hash", { length: 128 }).notNull().unique(),
  expiresAt: ts("expires_at").notNull(),
  usedAt: ts("used_at"),
  createdAt: created(),
});

/* ------------------------- Messaging & AI -------------------------- */

export const emailLog = pgTable("email_log", {
  id: serial("id").primaryKey(),
  to: text("to").notNull(),
  subject: text("subject").notNull(),
  template: text("template").notNull(),
  html: text("html"),
  status: text("status").notNull(), // sent | not_configured | failed
  providerId: text("provider_id"),
  error: text("error"),
  leadId: integer("lead_id"),
  bookingId: integer("booking_id"),
  createdAt: created(),
});

export const aiTasks = pgTable("ai_tasks", {
  id: serial("id").primaryKey(),
  kind: text("kind").notNull(), // itinerary | quote | sales_email | follow_up | travel_guide | sales_summary | chat_handoff
  leadId: integer("lead_id").references(() => leads.id, { onDelete: "cascade" }),
  bookingId: integer("booking_id"),
  input: jsonb("input").$type<Record<string, unknown>>().notNull(),
  output: text("output"),
  status: text("status").notNull().default("pending_review"), // not_configured | pending_review | approved | rejected | sent | failed
  requiresHumanReview: boolean("requires_human_review").notNull().default(true),
  reviewedBy: integer("reviewed_by").references(() => staffUsers.id),
  error: text("error"),
  createdAt: created(),
  updatedAt: updated(),
});

export const chatMessages = pgTable("chat_messages", {
  id: serial("id").primaryKey(),
  sessionId: varchar("session_id", { length: 64 }).notNull(),
  role: text("role").notNull(), // user | assistant | system
  content: text("content").notNull(),
  createdAt: created(),
});
