import { Plus } from "lucide-react";
import { JsonLd } from "./JsonLd";
import { faqJsonLd } from "@/lib/seo";

export function Faq({ items, schema = true }: { items: { q: string; a: string }[]; schema?: boolean }) {
  if (!items.length) return null;
  return (
    <>
      <div className="divide-y divide-line border-y border-line">
        {items.map((f, i) => (
          <details key={i} className="group py-5">
            <summary className="flex cursor-pointer list-none items-start justify-between gap-6 text-[17px] font-medium marker:hidden">
              {f.q}
              <Plus size={20} className="mt-0.5 shrink-0 text-gold transition-transform group-open:rotate-45" aria-hidden />
            </summary>
            <p className="mt-3 max-w-3xl text-[16px] leading-relaxed text-ink/80">{f.a}</p>
          </details>
        ))}
      </div>
      {schema && <JsonLd data={faqJsonLd(items)} />}
    </>
  );
}
