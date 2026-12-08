import "server-only";
import { getSiteConfig } from "./settings";

/** Public base URL for redirects/return URLs. In development the request origin is used. */
export async function publicOrigin(req: Request) {
  if (process.env.NODE_ENV !== "production") return new URL(req.url).origin;
  return (await getSiteConfig()).siteUrl;
}
