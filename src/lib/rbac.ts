export const ROLES = ["owner", "admin", "sales", "content", "finance"] as const;
export type Role = (typeof ROLES)[number];

export const PERMISSIONS = [
  "dashboard.view",
  "leads.view",
  "leads.edit",
  "customers.view",
  "customers.edit",
  "quotes.edit",
  "bookings.view",
  "bookings.edit",
  "payments.view",
  "payments.record",
  "refunds.request",
  "refunds.approve",
  "coupons.edit",
  "content.edit", // tours, destinations, themes, articles, FAQ, media, landing pages
  "reviews.moderate",
  "seo.edit",
  "analytics.view",
  "ai.use",
  "ai.approve",
  "emails.view",
  "staff.manage",
  "settings.edit",
] as const;
export type Permission = (typeof PERMISSIONS)[number];

const ALL = [...PERMISSIONS];
export const ROLE_PERMISSIONS: Record<Role, readonly Permission[]> = {
  owner: ALL,
  admin: ALL.filter((p) => p !== "staff.manage"),
  sales: [
    "dashboard.view",
    "leads.view",
    "leads.edit",
    "customers.view",
    "customers.edit",
    "quotes.edit",
    "bookings.view",
    "bookings.edit",
    "payments.view",
    "refunds.request",
    "ai.use",
    "ai.approve",
    "emails.view",
    "analytics.view",
  ],
  content: ["dashboard.view", "content.edit", "reviews.moderate", "seo.edit", "ai.use"],
  finance: [
    "dashboard.view",
    "bookings.view",
    "payments.view",
    "payments.record",
    "refunds.request",
    "refunds.approve",
    "coupons.edit",
    "customers.view",
    "analytics.view",
    "emails.view",
  ],
};

export const can = (role: string | undefined, perm: Permission) =>
  !!role && (ROLE_PERMISSIONS[role as Role] ?? []).includes(perm);

export const ROLE_LABEL: Record<Role, string> = {
  owner: "Owner (full access)",
  admin: "Administrator",
  sales: "Travel advisor / Sales",
  content: "Content & SEO editor",
  finance: "Finance",
};
