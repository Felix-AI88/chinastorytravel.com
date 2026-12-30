/**
 * Global, brand-level configuration.
 *
 * Every value here is a DEFAULT. Admins can override all of them at runtime in
 * Admin > Settings (stored in the `settings` table, key "site"). Anything marked
 * PLACEHOLDER must be replaced with verified company information before launch.
 */
export type SiteConfig = {
  brandName: string;
  brandShort: string;
  tagline: string;
  logoText: string;
  logoUrl: string | null;
  siteUrl: string;
  contact: {
    email: string;
    phoneUS: string | null;
    phoneCN: string | null;
    // WhatsApp numbers shown on the site. number: digits only, international format; display: as shown to visitors.
    whatsapp: { number: string; display: string; label: string }[];
    wechatId: string | null;
    officeHours: string;
    address: string | null;
  };
  company: {
    legalName: string | null;
    chinaTravelAgencyLicense: string | null; // 旅行社业务经营许可证编号
    foundedYear: number | null;
    registeredAddress: string | null;
    offices: string[];
  };
  social: { instagram?: string; facebook?: string; youtube?: string; tiktok?: string };
  advisorBookingUrl: string | null; // e.g. Calendly link for advisor calls
  liveChat: { enabled: boolean; provider: "builtin" | "none" };
  currency: "USD";
  locale: "en-US";
  legalPagesReviewed: boolean; // set true in Admin once a lawyer has approved the legal pages
};

export const defaultSiteConfig: SiteConfig = {
  brandName: process.env.NEXT_PUBLIC_BRAND_NAME ?? "China Story Travel",
  brandShort: process.env.NEXT_PUBLIC_BRAND_SHORT ?? "China Story",
  tagline: "Premium China Travel, Designed by Local Experts.",
  logoText: process.env.NEXT_PUBLIC_BRAND_NAME ?? "China Story Travel",
  logoUrl: null,
  siteUrl: (process.env.NEXT_PUBLIC_SITE_URL ?? "https://chinastorytravel.com").replace(/\/$/, ""),
  contact: {
    email: process.env.NEXT_PUBLIC_CONTACT_EMAIL ?? "inquiry@chinastorytravel.com",
    phoneUS: null,
    phoneCN: null,
    whatsapp: [
      { number: "8618683692216", display: "+86 186 8369 2216", label: "China" },
      { number: "85284806634", display: "+852 8480 6634", label: "Hong Kong" },
    ],
    wechatId: null,
    officeHours: "Advisors reply within 24 hours, 7 days a week",
    address: null,
  },
  company: {
    // Chinese name as shown on youliketravel.cn; the English rendering is a transliteration, not a registered English name.
    legalName: "Cainixihuan (Beijing) Travel Agency Co., Ltd. (猜你喜欢（北京）旅行社有限公司)",
    chinaTravelAgencyLicense: null,
    foundedYear: null,
    registeredAddress: null,
    // Source: the company's Chinese website (youliketravel.cn). Confirm before launch.
    offices: ["Beijing (headquarters)", "Xi'an (branch office)"],
  },
  social: {},
  advisorBookingUrl: null,
  liveChat: { enabled: true, provider: "builtin" },
  currency: "USD",
  locale: "en-US",
  legalPagesReviewed: false,
};

/** Business rules that admins can change (Admin > Settings > Payments & policy). */
export type BusinessSettings = {
  depositPercent: number; // default 30
  balanceDueDaysBeforeDeparture: number; // default 30
  depositDueHours: number; // how long a payment link stays open before reminders
  allowInstantDeposit: boolean; // let travelers pay the deposit before an advisor confirms the price
  showDemoPriceNotice: boolean; // show "sample price" notice while prices are not confirmed
  enabledPaymentProviders: Array<"stripe" | "paypal" | "airwallex" | "bank_transfer">;
  bankTransferInstructions: string;
  inquiryReminderHours: number;
  paymentReminderHours: number;
  reviewInviteDaysAfterTrip: number;
};

export const defaultBusinessSettings: BusinessSettings = {
  depositPercent: 30,
  balanceDueDaysBeforeDeparture: 30,
  depositDueHours: 72,
  allowInstantDeposit: false,
  showDemoPriceNotice: true,
  enabledPaymentProviders: ["stripe", "paypal", "bank_transfer"],
  bankTransferInstructions:
    "[PLACEHOLDER] Bank name, account name, SWIFT code and reference instructions will be provided by your advisor.",
  inquiryReminderHours: 24,
  paymentReminderHours: 48,
  reviewInviteDaysAfterTrip: 3,
};

export type TrackingSettings = {
  gtmId: string | null;
  ga4Id: string | null;
  googleAdsId: string | null; // AW-XXXXXXX
  googleAdsLeadLabel: string | null;
  googleAdsBookingLabel: string | null;
  metaPixelId: string | null;
  searchConsoleVerification: string | null;
};

export const defaultTrackingSettings: TrackingSettings = {
  gtmId: process.env.NEXT_PUBLIC_GTM_ID ?? "GTM-TRDZFVV7",
  ga4Id: process.env.NEXT_PUBLIC_GA4_ID ?? "G-TK2XQ8GZ4H",
  googleAdsId: process.env.NEXT_PUBLIC_GOOGLE_ADS_ID ?? null,
  googleAdsLeadLabel: process.env.NEXT_PUBLIC_GOOGLE_ADS_LEAD_LABEL ?? null,
  googleAdsBookingLabel: process.env.NEXT_PUBLIC_GOOGLE_ADS_BOOKING_LABEL ?? null,
  metaPixelId: process.env.NEXT_PUBLIC_META_PIXEL_ID ?? null,
  searchConsoleVerification: process.env.NEXT_PUBLIC_GSC_VERIFICATION ?? "Y2VS_yvWYrVRaHAnUvSGlUEL1dD3MovylO_VXTTv5x0",
};

export const CRM_STAGES = [
  "new",
  "contacted",
  "qualified",
  "quoted",
  "deposit_paid",
  "confirmed",
  "traveling",
  "completed",
] as const;
export const CRM_CLOSED = ["lost", "cancelled"] as const;
export type LeadStatus = (typeof CRM_STAGES)[number] | (typeof CRM_CLOSED)[number];
export const LEAD_STATUS_LABEL: Record<LeadStatus, string> = {
  new: "New Lead",
  contacted: "Contacted",
  qualified: "Qualified",
  quoted: "Quoted",
  deposit_paid: "Deposit Paid",
  confirmed: "Confirmed",
  traveling: "Traveling",
  completed: "Completed",
  lost: "Lost",
  cancelled: "Cancelled",
};

export const BOOKING_STATUSES = [
  "pending_review",
  "awaiting_deposit",
  "deposit_paid",
  "confirmed",
  "balance_due",
  "paid_in_full",
  "traveling",
  "completed",
  "cancelled",
] as const;
export type BookingStatus = (typeof BOOKING_STATUSES)[number];
export const BOOKING_STATUS_LABEL: Record<BookingStatus, string> = {
  pending_review: "Awaiting advisor confirmation",
  awaiting_deposit: "Awaiting deposit",
  deposit_paid: "Deposit received",
  confirmed: "Confirmed",
  balance_due: "Balance due",
  paid_in_full: "Paid in full",
  traveling: "Traveling",
  completed: "Completed",
  cancelled: "Cancelled",
};

export const DESTINATION_OPTIONS = [
  "beijing",
  "shanghai",
  "xian",
  "chengdu",
  "chongqing",
  "zhangjiajie",
  "guilin-yangshuo",
  "yunnan",
  "hong-kong",
  "hangzhou",
  "suzhou",
] as const;

export const BUDGET_OPTIONS = [
  { value: "under-150", label: "Under $150 per person / day" },
  { value: "150-250", label: "$150–250 per person / day" },
  { value: "250-400", label: "$250–400 per person / day" },
  { value: "400-plus", label: "$400+ per person / day (luxury)" },
  { value: "unsure", label: "Not sure yet" },
] as const;

export const INTEREST_OPTIONS = [
  "History & heritage",
  "Food & cooking",
  "Nature & hiking",
  "Pandas & wildlife",
  "Photography",
  "Modern cities & tech",
  "Local life & villages",
  "Tea & crafts",
  "Family-friendly",
  "Slow pace / relaxing",
  "Luxury stays",
  "Festivals & performances",
] as const;
