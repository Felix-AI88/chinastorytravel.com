/**
 * Seeds sample content and the first owner account. Safe to re-run:
 * existing rows (matched by slug / email) are NOT overwritten unless --reset-content is passed.
 */
import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import bcrypt from "bcryptjs";
import { readFileSync } from "node:fs";
import { sql } from "drizzle-orm";
import { loadEnv } from "./env";
import * as schema from "../src/lib/db/schema";
import { tourSeeds } from "../src/lib/db/seed/tours";
import { destinationSeeds, themeSeeds } from "../src/lib/db/seed/destinations";
import { articleSeeds, faqSeeds } from "../src/lib/db/seed/articles";

loadEnv();
const url = process.env.DATABASE_URL!;
const pool = new Pool({ connectionString: url, max: 1, ssl: /127\.0\.0\.1|localhost/.test(url) || process.env.DATABASE_SSL === "false" ? undefined : { rejectUnauthorized: false } });
const db = drizzle(pool, { schema });
const reset = process.argv.includes("--reset-content");

async function upsert<T extends Record<string, unknown>>(table: any, rows: T[], key: string) {
  for (const row of rows) {
    const q = db.insert(table).values(row as any);
    if (reset) {
      const { [key]: _k, ...rest } = row;
      await q.onConflictDoUpdate({ target: table[key], set: rest as any });
    } else {
      await q.onConflictDoNothing({ target: table[key] });
    }
  }
}

await upsert(schema.destinations, destinationSeeds as any[], "slug");
await upsert(schema.themes, themeSeeds, "slug");
await upsert(schema.tours, tourSeeds as any[], "slug");
await upsert(schema.articles, articleSeeds as any[], "slug");

const faqCount = await db.select({ n: sql<number>`count(*)::int` }).from(schema.faqs);
if (faqCount[0].n === 0) await db.insert(schema.faqs).values(faqSeeds);

await upsert(
  schema.landingPages,
  [
    {
      slug: "private-china-tours",
      headline: "Private China Tours, Planned by Local Experts",
      subheadline: "Your own guide and driver, hand-picked hotels and an itinerary built around you. Get a free, no-obligation quote in 24 hours.",
      heroImage: "/images/hero-great-wall.jpg",
      tourSlugs: ["classic-china-golden-triangle", "imperial-china-beijing-xian", "ultimate-china-private-journey"],
      bullets: ["Private English-speaking guides", "No forced shopping — ever", "Transparent USD pricing", "Pay a deposit online, balance before you travel"],
      campaign: "google-ads-private-tours",
    },
  ],
  "slug",
);

// Image credits -> media library
const credits = JSON.parse(readFileSync("public/images/credits.json", "utf8")) as Record<string, any>;
await upsert(
  schema.media,
  Object.entries(credits).map(([k, c]) => ({
    url: `/images/${k}.jpg`,
    alt: String(c.title).replace(/^File:/, "").replace(/\.[a-z]+$/i, ""),
    credit: c.author || "Unknown",
    license: c.license,
    sourceUrl: c.source,
    width: c.width,
    height: c.height,
  })),
  "url",
);

await db
  .insert(schema.settings)
  .values({ key: "bootstrap", value: { seededAt: new Date().toISOString() } })
  .onConflictDoUpdate({ target: schema.settings.key, set: { value: { seededAt: new Date().toISOString() } } });

const email = process.env.ADMIN_EMAIL;
const password = process.env.ADMIN_PASSWORD;
if (email && password) {
  if (password.length < 12) throw new Error("ADMIN_PASSWORD must be at least 12 characters");
  await db
    .insert(schema.staffUsers)
    .values({ email: email.toLowerCase(), name: "Owner", role: "owner", passwordHash: await bcrypt.hash(password, 12) })
    .onConflictDoNothing({ target: schema.staffUsers.email });
  console.log(`Owner account ensured: ${email}`);
} else {
  console.log("ADMIN_EMAIL / ADMIN_PASSWORD not set — no owner account created.");
}
console.log("Seed complete.");
await pool.end();
