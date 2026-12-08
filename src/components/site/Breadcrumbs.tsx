import Link from "next/link";
import { JsonLd } from "./JsonLd";
import { breadcrumbJsonLd, SITE_URL } from "@/lib/seo";
import { cn } from "@/lib/cn";

export function Breadcrumbs({ items, light = false }: { items: { name: string; href: string }[]; light?: boolean }) {
  const all = [{ name: "Home", href: "/" }, ...items];
  return (
    <>
      <nav aria-label="Breadcrumb" className={cn("text-[13px]", light ? "text-white/80" : "text-stone")}>
        <ol className="flex flex-wrap items-center gap-1.5">
          {all.map((it, i) => (
            <li key={it.href} className="flex items-center gap-1.5">
              {i > 0 && <span aria-hidden>/</span>}
              {i === all.length - 1 ? (
                <span aria-current="page" className={light ? "text-white" : "text-ink"}>{it.name}</span>
              ) : (
                <Link href={it.href} className="hover:underline">{it.name}</Link>
              )}
            </li>
          ))}
        </ol>
      </nav>
      <JsonLd data={breadcrumbJsonLd(SITE_URL, all)} />
    </>
  );
}
