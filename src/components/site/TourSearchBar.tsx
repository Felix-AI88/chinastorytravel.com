/** Plain GET form: works without JavaScript and lands on the filterable tour list. */
export function TourSearchBar({ destinations }: { destinations: { slug: string; name: string }[] }) {
  return (
    <form action="/china-tours" method="get" role="search" aria-label="Find a China tour" className="grid gap-px bg-line text-ink shadow-xl sm:grid-cols-2 lg:grid-cols-[1.3fr_1fr_1fr_1fr_auto]">
      <label className="bg-white px-4 py-3">
        <span className="block text-[11px] font-semibold uppercase tracking-wider text-stone">Destination</span>
        <select name="destination" className="mt-0.5 w-full bg-transparent text-[15px] outline-none" defaultValue="">
          <option value="">Anywhere in China</option>
          {destinations.map((d) => <option key={d.slug} value={d.slug}>{d.name}</option>)}
        </select>
      </label>
      <label className="bg-white px-4 py-3">
        <span className="block text-[11px] font-semibold uppercase tracking-wider text-stone">Duration</span>
        <select name="duration" className="mt-0.5 w-full bg-transparent text-[15px] outline-none" defaultValue="">
          <option value="">Any length</option>
          <option value="1-4">Up to 4 days</option>
          <option value="5-7">5–7 days</option>
          <option value="8-10">8–10 days</option>
          <option value="11+">11+ days</option>
        </select>
      </label>
      <label className="bg-white px-4 py-3">
        <span className="block text-[11px] font-semibold uppercase tracking-wider text-stone">Budget (pp)</span>
        <select name="budget" className="mt-0.5 w-full bg-transparent text-[15px] outline-none" defaultValue="">
          <option value="">Any budget</option>
          <option value="under-700">Under $700</option>
          <option value="700-1500">$700–1,500</option>
          <option value="1500-3000">$1,500–3,000</option>
          <option value="3000+">$3,000+</option>
        </select>
      </label>
      <label className="bg-white px-4 py-3">
        <span className="block text-[11px] font-semibold uppercase tracking-wider text-stone">Departure</span>
        <input type="month" name="month" className="mt-0.5 w-full bg-transparent text-[15px] outline-none" />
      </label>
      <button type="submit" className="bg-gold px-8 py-4 font-semibold text-white hover:bg-gold-dark sm:col-span-2 lg:col-span-1">Search tours</button>
    </form>
  );
}
