import { cache } from "react";
import { eq } from "drizzle-orm";
import { db, schema } from "./db";
import {
  defaultBusinessSettings,
  defaultSiteConfig,
  defaultTrackingSettings,
  type BusinessSettings,
  type SiteConfig,
  type TrackingSettings,
} from "@/config/site";

function deepMerge<T>(base: T, over: unknown): T {
  if (!over || typeof over !== "object" || Array.isArray(over)) return base;
  const out: any = Array.isArray(base) ? [...(base as any)] : { ...(base as any) };
  for (const [k, v] of Object.entries(over as object)) {
    if (v === undefined) continue;
    const b = (base as any)?.[k];
    out[k] = b && typeof b === "object" && !Array.isArray(b) && v && typeof v === "object" && !Array.isArray(v) ? deepMerge(b, v) : v;
  }
  return out;
}

async function read(key: string) {
  try {
    const [row] = await db.select().from(schema.settings).where(eq(schema.settings.key, key));
    return row?.value ?? null;
  } catch {
    return null; // DB unavailable: fall back to defaults so public pages still render
  }
}

export const getSiteConfig = cache(async (): Promise<SiteConfig> => deepMerge(defaultSiteConfig, await read("site")));
export const getBusinessSettings = cache(
  async (): Promise<BusinessSettings> => deepMerge(defaultBusinessSettings, await read("business")),
);
export const getTrackingSettings = cache(
  async (): Promise<TrackingSettings> => deepMerge(defaultTrackingSettings, await read("tracking")),
);

export async function saveSetting(key: "site" | "business" | "tracking", value: Record<string, unknown>) {
  await db
    .insert(schema.settings)
    .values({ key, value })
    .onConflictDoUpdate({ target: schema.settings.key, set: { value, updatedAt: new Date() } });
}
