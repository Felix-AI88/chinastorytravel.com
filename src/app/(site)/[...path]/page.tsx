import { notFound, permanentRedirect } from "next/navigation";
import { eq } from "drizzle-orm";
import { db, schema } from "@/lib/db";

/** Admin-managed redirects (Admin › SEO › Redirects). Anything else is a 404. */
export default async function CatchAll({ params }: { params: Promise<{ path: string[] }> }) {
  const path = "/" + (await params).path.join("/");
  const [r] = await db.select().from(schema.redirects).where(eq(schema.redirects.fromPath, path));
  if (r) permanentRedirect(r.toPath);
  notFound();
}
