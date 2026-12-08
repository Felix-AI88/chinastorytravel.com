// Static site: configuration comes from src/config/site.ts (and NEXT_PUBLIC_* env vars at build time).
import { defaultBusinessSettings, defaultSiteConfig, defaultTrackingSettings } from "@/config/site";

export const getSiteConfig = async () => defaultSiteConfig;
export const getBusinessSettings = async () => defaultBusinessSettings;
export const getTrackingSettings = async () => defaultTrackingSettings;
