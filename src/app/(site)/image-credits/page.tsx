import credits from "../../../../public/images/credits.json";
import { PlainHeader } from "@/components/site/PageHero";
import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta({ title: "Image credits", description: "Photography credits and licenses.", path: "/image-credits" });

export default async function Credits() {
  const rows = Object.entries(credits as Record<string, { title: string; author?: string; license: string; source: string }>).map(([k, c]) => ({
    id: k,
    alt: String(c.title).replace(/^File:/, "").replace(/\.[a-z]+$/i, ""),
    credit: c.author || "Unknown",
    license: c.license,
    sourceUrl: c.source,
  }));
  return (
    <>
      <PlainHeader title="Image credits" />
      <div className="container-x max-w-4xl py-12 text-[14px]">
        <p className="mb-6 text-ink/75">Photographs on this site are used under the licenses listed below. Images under CC BY / CC BY-SA licenses are credited to their authors; the original files are linked.</p>
        <table className="w-full border-collapse">
          <thead><tr className="border-b border-ink/20 text-left"><th className="py-2 pr-4">Image</th><th className="py-2 pr-4">Author</th><th className="py-2">License</th></tr></thead>
          <tbody>
            {rows.map((m) => (
              <tr key={m.id} className="border-b border-line align-top">
                <td className="py-2 pr-4">{m.sourceUrl ? <a href={m.sourceUrl} className="link" target="_blank" rel="noopener">{m.alt}</a> : m.alt}</td>
                <td className="py-2 pr-4">{m.credit}</td>
                <td className="py-2">{m.license}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
