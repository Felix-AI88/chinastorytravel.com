import { NextResponse } from "next/server";
import { z } from "zod";
import { db, schema } from "@/lib/db";
import { rateLimit } from "@/lib/protect";
import { getArticles, getFaqs, getPublishedTours } from "@/lib/queries";
import { getSiteConfig } from "@/lib/settings";
import { aiConfigured, complete } from "@/lib/ai";
import { matchFaq } from "@/lib/faq-match";

const body = z.object({
  sessionId: z.string().max(64),
  messages: z.array(z.object({ role: z.enum(["user", "assistant"]), content: z.string().max(2000) })).min(1).max(12),
});

export async function POST(req: Request) {
  if (!(await rateLimit("chat", 20, 600))) return NextResponse.json({ reply: "You're sending messages quickly — please wait a moment, or email us." }, { status: 429 });
  const p = body.safeParse(await req.json().catch(() => ({})));
  if (!p.success) return NextResponse.json({ reply: "Sorry, I didn't catch that." }, { status: 400 });
  const { sessionId, messages } = p.data;
  const question = messages[messages.length - 1].content;
  const [site, faqs, tours, articles] = await Promise.all([getSiteConfig(), getFaqs(), getPublishedTours(), getArticles()]);
  const faqItems = faqs.map((f) => ({ q: f.question, a: f.answer }));
  await db.insert(schema.chatMessages).values({ sessionId, role: "user", content: question });

  let reply: string;
  if (aiConfigured()) {
    const system = `You are the website assistant for ${site.brandName}, a China-based tour operator selling private China tours to US travelers.
Answer briefly (max 120 words) in friendly American English. Use ONLY the facts below. If you don't know, or the question is about exact prices, availability, refunds or contract terms, say an advisor will confirm and suggest the free quote form (/get-a-quote), email ${site.contact.email}${site.contact.whatsapp ? " or WhatsApp" : ""}.
For visas and entry rules, never state rules as certain: point to /travel-guide/china-visa-requirements-for-us-citizens and the official sources.
FAQ: ${JSON.stringify(faqItems)}
TOURS: ${JSON.stringify(tours.map((t) => ({ title: t.title, url: `/china-tours/${t.slug}`, days: t.durationDays, fromUsd: t.priceFromUsd, sample: !t.priceConfirmed })))}
GUIDES: ${JSON.stringify(articles.map((a) => ({ title: a.title, url: `/travel-guide/${a.slug}` })))}`;
    try {
      reply = await complete(system, messages, 400);
    } catch {
      reply = "Sorry — I'm having trouble right now. Please email us or use the free quote form, and an advisor will reply within 24 hours.";
    }
  } else {
    const hit = matchFaq(question, faqItems);
    reply = hit
      ? `${hit.a}\n\nAnything else? For a personal plan, use the free quote form and an advisor will reply within 24 hours.`
      : `Good question — a travel advisor can answer that personally. Use the free quote form or email ${site.contact.email}, and we'll reply within 24 hours.`;
  }
  await db.insert(schema.chatMessages).values({ sessionId, role: "assistant", content: reply });
  return NextResponse.json({ reply });
}
