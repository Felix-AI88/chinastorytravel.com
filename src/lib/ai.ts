import "server-only";
import { eq } from "drizzle-orm";
import { db, schema } from "./db";
import { getSiteConfig } from "./settings";

/**
 * AI integration point. Provider: Anthropic Messages API (set ANTHROPIC_API_KEY).
 * Everything that commits the company (prices, itineraries, refunds, contract terms)
 * is saved as an ai_tasks row with status "pending_review" and is never sent automatically.
 */
export const aiConfigured = () => !!process.env.ANTHROPIC_API_KEY;

export async function complete(system: string, messages: { role: "user" | "assistant"; content: string }[], maxTokens = 1500) {
  if (!aiConfigured()) throw new Error("AI_NOT_CONFIGURED");
  const res = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: {
      "x-api-key": process.env.ANTHROPIC_API_KEY!,
      "anthropic-version": "2023-06-01",
      "content-type": "application/json",
    },
    body: JSON.stringify({ model: process.env.AI_MODEL ?? "claude-sonnet-5-5", max_tokens: maxTokens, system, messages }),
  });
  const j = (await res.json()) as any;
  if (!res.ok) throw new Error(j?.error?.message ?? `AI HTTP ${res.status}`);
  return (j.content as { type: string; text?: string }[]).filter((c) => c.type === "text").map((c) => c.text).join("\n");
}

export type AiTaskKind = "itinerary" | "quote" | "sales_email" | "follow_up" | "travel_guide" | "sales_summary";

const INSTRUCTIONS: Record<AiTaskKind, string> = {
  itinerary:
    "Draft a day-by-day private China itinerary for this traveler. Use realistic travel times (high-speed rail, flights). Mark anything uncertain. Output Markdown with a heading per day.",
  quote:
    "Draft an itemized preliminary quote in USD per person for this trip, using the company's published 'from' prices as anchors. Clearly label it DRAFT — FOR ADVISOR REVIEW. Do not promise availability.",
  sales_email:
    "Write a warm, concise first-reply email in American English from a travel advisor. Ask at most three clarifying questions. No pressure tactics, no invented facts or discounts.",
  follow_up:
    "Write a short, friendly follow-up email to a traveler who has not replied. Offer a call or WhatsApp chat. No pressure, no invented discounts.",
  travel_guide:
    "Write a practical pre-departure guide for this booked trip: packing, apps, payments, etiquette and what to expect each day. Refer travelers to official sources for visa and entry rules rather than stating them.",
  sales_summary: "Summarize these sales figures for the owner in five bullet points with one recommendation.",
};

export async function createAiDraft(kind: AiTaskKind, input: Record<string, unknown>, ids: { leadId?: number; bookingId?: number } = {}) {
  const [task] = await db
    .insert(schema.aiTasks)
    .values({ kind, input, leadId: ids.leadId, bookingId: ids.bookingId, status: aiConfigured() ? "pending_review" : "not_configured" })
    .returning();
  if (!aiConfigured()) return task;
  try {
    const site = await getSiteConfig();
    const system = `You are a drafting assistant for ${site.brandName}, a China-based inbound tour operator serving US travelers. ${INSTRUCTIONS[kind]} Never invent reviews, credentials, prices that contradict the data, visa rules or policies. A human advisor reviews everything you write.`;
    const output = await complete(system, [{ role: "user", content: JSON.stringify(input, null, 2) }], 2000);
    const [t] = await db.update(schema.aiTasks).set({ output, updatedAt: new Date() }).where(eq(schema.aiTasks.id, task.id)).returning();
    return t;
  } catch (err) {
    const [t] = await db.update(schema.aiTasks).set({ status: "failed", error: String(err), updatedAt: new Date() }).where(eq(schema.aiTasks.id, task.id)).returning();
    return t;
  }
}
