import type { Permission } from "@/lib/rbac";

// Minimal back office (owner decision 2026-12-08): products, content, reviews and settings are maintained
// offline (seed files / database) for now. Only the sales loop that the website depends on is here.
export const ADMIN_NAV: { group: string; items: { href: string; label: string; perm: Permission }[] }[] = [
  { group: "Overview", items: [{ href: "/admin", label: "Dashboard", perm: "dashboard.view" }] },
  {
    group: "Sales",
    items: [
      { href: "/admin/leads", label: "Leads (CRM)", perm: "leads.view" },
      { href: "/admin/quotes", label: "Quotes", perm: "quotes.edit" },
      { href: "/admin/bookings", label: "Bookings & payments", perm: "bookings.view" },
    ],
  },
];
