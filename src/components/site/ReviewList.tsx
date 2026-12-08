import Link from "next/link";
import { Star } from "lucide-react";

type R = { id: number; customerName: string; location: string | null; rating: number; title: string; body: string; travelMonth: string | null; verified: boolean };

/** Shows ONLY approved reviews submitted by real travelers. Never seeded with fake content. */
export function ReviewList({ reviews }: { reviews: R[] }) {
  if (!reviews.length)
    return (
      <div className="max-w-2xl border border-dashed border-line bg-white/60 p-8">
        <p className="text-[17px]">We publish reviews only from travelers who have actually taken a trip with us — never paid, edited or invented.</p>
        <p className="mt-2 text-[15px] text-ink/70">
          Our direct-booking service is new, so verified reviews will appear here as our first travelers return home. Traveled with us? <Link href="/reviews#write" className="link">Share your experience</Link>.
        </p>
      </div>
    );
  return (
    <div className="grid gap-8 md:grid-cols-3">
      {reviews.map((r) => (
        <figure key={r.id} className="flex flex-col border-t border-ink/15 pt-6">
          <div className="flex gap-0.5 text-gold" aria-label={`${r.rating} out of 5 stars`}>
            {Array.from({ length: 5 }).map((_, i) => <Star key={i} size={16} fill={i < r.rating ? "currentColor" : "none"} aria-hidden />)}
          </div>
          <p className="mt-3 font-semibold">{r.title}</p>
          <blockquote className="mt-2 text-[15px] leading-relaxed text-ink/80">“{r.body}”</blockquote>
          <figcaption className="mt-4 text-[13px] text-stone">
            {r.customerName}{r.location ? `, ${r.location}` : ""}{r.travelMonth ? ` · traveled ${r.travelMonth}` : ""}
            {r.verified && <span className="ml-2 font-semibold text-ok">✓ Verified booking</span>}
          </figcaption>
        </figure>
      ))}
    </div>
  );
}
