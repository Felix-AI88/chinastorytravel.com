import { z } from "zod";

const str = (max: number) => z.string().trim().max(max);
const optStr = (max: number) => z.string().trim().max(max).optional().nullable().transform((v) => (v ? v : undefined));
const date = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/)
  .optional()
  .nullable()
  .transform((v) => v ?? undefined);

export const inquirySchema = z.object({
  type: z.enum(["quote", "tailor_made", "tour_inquiry", "contact", "consultation", "landing_page"]),
  firstName: str(80).min(1, "Please enter your first name"),
  lastName: optStr(80),
  email: z.string().trim().toLowerCase().email("Please enter a valid email").max(200),
  phone: optStr(40),
  tourSlug: optStr(120),
  landingSlug: optStr(120),
  destinations: z.array(str(40)).max(20).default([]),
  startDate: date,
  dateFlexibility: optStr(40),
  durationDays: z.coerce.number().int().min(1).max(90).optional().nullable(),
  adults: z.coerce.number().int().min(1).max(60).optional().nullable(),
  children: z.coerce.number().int().min(0).max(40).optional().nullable(),
  budget: optStr(40),
  hotelLevel: optStr(40),
  interests: z.array(str(60)).max(30).default([]),
  message: optStr(4000),
  preferredContact: optStr(40),
  consultationTime: optStr(200),
  marketingOptIn: z.boolean().optional(),
  pageUrl: optStr(300),
  source: optStr(80),
  // anti-spam
  company_website: z.string().optional(),
  startedAt: z.number().optional(),
  turnstileToken: z.string().optional(),
});
export type InquiryInput = z.infer<typeof inquirySchema>;

export const bookingSchema = z.object({
  tourSlug: str(120).min(1),
  startDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Please choose a start date"),
  adults: z.coerce.number().int().min(1).max(40),
  children: z.coerce.number().int().min(0).max(20).default(0),
  addOns: z.array(str(60)).max(20).default([]),
  hotelLevel: optStr(40),
  couponCode: optStr(40),
  firstName: str(80).min(1, "Please enter your first name"),
  lastName: str(80).min(1, "Please enter your last name"),
  email: z.string().trim().toLowerCase().email().max(200),
  phone: str(40).min(5, "Please enter a phone number"),
  country: optStr(80),
  state: optStr(80),
  specialRequests: optStr(4000),
  acceptTerms: z.literal(true, { message: "Please accept the terms to continue" }),
  marketingOptIn: z.boolean().optional(),
  company_website: z.string().optional(),
  startedAt: z.number().optional(),
  turnstileToken: z.string().optional(),
});
export type BookingInput = z.infer<typeof bookingSchema>;

export function firstError(e: z.ZodError) {
  return e.issues[0]?.message ?? "Invalid input";
}
