"use client";
import { useMemo, useState } from "react";
import { useRouter, useSearchParams, usePathname } from "next/navigation";
import { SlidersHorizontal, X } from "lucide-react";
import { TourCard } from "./TourCard";
import { filterTours, type Tour, type TourFilters } from "@/lib/tour-filter";

const KEYS: (keyof TourFilters)[] = ["destination", "duration", "budget", "theme", "style", "group", "month", "sort", "q"];

export function TourExplorer({
  tours,
  destinations,
  themes,
  fixed = {},
}: {
  tours: Tour[];
  destinations: { slug: string; name: string }[];
  themes: { slug: string; name: string }[];
  fixed?: Partial<TourFilters>;
}) {
  const sp = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const [showFilters, setShowFilters] = useState(false);

  const f: TourFilters = useMemo(() => {
    const o: TourFilters = {};
    for (const k of KEYS) {
      const v = sp.get(k);
      if (v) (o as Record<string, string>)[k] = v;
    }
    return { ...o, ...fixed };
  }, [sp, fixed]);

  const list = useMemo(() => filterTours(tours, f), [tours, f]);

  function set(k: keyof TourFilters, v: string) {
    const p = new URLSearchParams(sp.toString());
    if (v) p.set(k, v);
    else p.delete(k);
    router.replace(`${pathname}${p.size ? `?${p}` : ""}`, { scroll: false });
  }
  const active = KEYS.filter((k) => k !== "sort" && f[k] && !(k in fixed));

  const Select = ({ k, label, options }: { k: keyof TourFilters; label: string; options: [string, string][] }) => (
    <label className="block">
      <span className="label">{label}</span>
      <select className="field" value={f[k] ?? ""} onChange={(e) => set(k, e.target.value)} disabled={k in fixed}>
        {options.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
      </select>
    </label>
  );

  const filters = (
    <div className="space-y-5">
      <label className="block">
        <span className="label">Search</span>
        <input className="field" type="search" placeholder="e.g. Great Wall, pandas" defaultValue={f.q ?? ""} onChange={(e) => set("q", e.target.value)} />
      </label>
      <Select k="destination" label="Destination" options={[["", "Anywhere"], ...destinations.map((d) => [d.slug, d.name] as [string, string])]} />
      <Select k="duration" label="Duration" options={[["", "Any length"], ["1-4", "Up to 4 days"], ["5-7", "5–7 days"], ["8-10", "8–10 days"], ["11+", "11+ days"]]} />
      <Select k="budget" label="Budget (from price per person)" options={[["", "Any budget"], ["under-700", "Under $700"], ["700-1500", "$700–1,500"], ["1500-3000", "$1,500–3,000"], ["3000+", "$3,000+"]]} />
      <Select k="theme" label="Travel style" options={[["", "All styles"], ...themes.map((t) => [t.slug, t.name] as [string, string])]} />
      <Select k="group" label="Group size" options={[["", "Any"], ["1", "1 traveler"], ["2", "2 travelers"], ["4", "3–4 travelers"], ["6", "5–6 travelers"], ["10", "7–10 travelers"], ["12", "11+ travelers"]]} />
      <label className="block">
        <span className="label">Departure month</span>
        <input className="field" type="month" value={f.month ?? ""} onChange={(e) => set("month", e.target.value)} />
        <span className="mt-1 block text-[12px] text-stone">Private tours depart daily — any date works.</span>
      </label>
      <fieldset>
        <legend className="label">Tour type</legend>
        <div className="flex gap-2">
          {[["", "All"], ["private", "Private tour"], ["small-group", "Small group"]].map(([v, l]) => (
            <button key={v} type="button" className="chip" data-active={(f.style ?? "") === v} onClick={() => set("style", v)}>{l}</button>
          ))}
        </div>
      </fieldset>
    </div>
  );

  return (
    <div className="grid gap-10 lg:grid-cols-[280px_1fr]">
      <aside className="hidden lg:block" aria-label="Filters">{filters}</aside>
      <div>
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3 border-b border-line pb-4">
          <p className="text-[15px] text-stone" aria-live="polite"><strong className="text-ink">{list.length}</strong> {list.length === 1 ? "tour" : "tours"}</p>
          <div className="flex items-center gap-3">
            <button type="button" className="btn-outline !py-2 lg:hidden" onClick={() => setShowFilters(true)}>
              <SlidersHorizontal size={16} /> Filters{active.length ? ` (${active.length})` : ""}
            </button>
            <label className="flex items-center gap-2 text-sm">
              <span className="hidden sm:inline">Sort by</span>
              <select className="field !w-auto !py-2" value={f.sort ?? "recommended"} onChange={(e) => set("sort", e.target.value === "recommended" ? "" : e.target.value)} aria-label="Sort tours">
                <option value="recommended">Recommended</option>
                <option value="price-asc">Price: low to high</option>
                <option value="price-desc">Price: high to low</option>
                <option value="days-asc">Duration: shortest</option>
                <option value="days-desc">Duration: longest</option>
              </select>
            </label>
          </div>
        </div>
        {active.length > 0 && (
          <div className="mb-6 flex flex-wrap gap-2">
            {active.map((k) => (
              <button key={k} type="button" className="chip !py-1 text-[13px]" onClick={() => set(k, "")}>
                {k}: {f[k]} <X size={13} className="ml-1" />
              </button>
            ))}
            <button type="button" className="text-[13px] text-pine underline" onClick={() => router.replace(pathname, { scroll: false })}>Clear all</button>
          </div>
        )}
        {list.length ? (
          <div className="grid gap-x-8 gap-y-12 sm:grid-cols-2 xl:grid-cols-3">
            {list.map((t) => <TourCard key={t.id} tour={t} />)}
          </div>
        ) : (
          <div className="border border-dashed border-line p-10 text-center">
            <p className="text-lg">No tours match these filters.</p>
            <p className="mt-2 text-ink/70">Every trip can be tailor-made — tell us what you're looking for.</p>
            <a href="/tailor-made" className="btn-primary mt-5">Plan a tailor-made trip</a>
          </div>
        )}
      </div>
      {showFilters && (
        <div className="fixed inset-0 z-[70] flex flex-col bg-paper lg:hidden" role="dialog" aria-label="Filters">
          <div className="flex items-center justify-between border-b border-line p-4">
            <p className="font-semibold">Filters</p>
            <button onClick={() => setShowFilters(false)} aria-label="Close filters"><X /></button>
          </div>
          <div className="flex-1 overflow-y-auto p-5">{filters}</div>
          <div className="border-t border-line p-4">
            <button className="btn-primary w-full" onClick={() => setShowFilters(false)}>Show {list.length} tours</button>
          </div>
        </div>
      )}
    </div>
  );
}
