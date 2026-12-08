import Image from "next/image";
import Link from "next/link";
import { Clock, MapPin } from "lucide-react";
import { usd } from "@/lib/format";
import type { Tour } from "@/lib/tour-filter";

const DEST_NAMES: Record<string, string> = {
  beijing: "Beijing",
  shanghai: "Shanghai",
  xian: "Xi'an",
  chengdu: "Chengdu",
  chongqing: "Chongqing",
  zhangjiajie: "Zhangjiajie",
  "guilin-yangshuo": "Guilin & Yangshuo",
  yunnan: "Yunnan",
  "hong-kong": "Hong Kong",
  hangzhou: "Hangzhou",
  suzhou: "Suzhou",
};
export const destName = (s: string) => DEST_NAMES[s] ?? s;

export function TourCard({ tour, priority = false }: { tour: Tour; priority?: boolean }) {
  return (
    <article className="group flex flex-col">
      <Link href={`/china-tours/${tour.slug}`} className="relative block aspect-[4/3] overflow-hidden bg-rice">
        <Image
          src={tour.heroImage}
          alt={tour.heroAlt || tour.title}
          fill
          sizes="(min-width:1024px) 400px, (min-width:640px) 50vw, 100vw"
          className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
          priority={priority}
        />
        <span className="absolute top-3 left-3 bg-white/95 px-2.5 py-1 text-[12px] font-semibold tracking-wide text-ink uppercase">
          {tour.travelStyle === "private" ? "Private tour" : "Small group"}
        </span>
      </Link>
      <div className="flex flex-1 flex-col pt-4">
        <p className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[13px] text-stone">
          <span className="inline-flex items-center gap-1"><Clock size={14} aria-hidden /> {tour.durationDays} days</span>
          <span className="inline-flex items-center gap-1"><MapPin size={14} aria-hidden /> {tour.destinations.map(destName).join(" · ")}</span>
        </p>
        <h3 className="mt-2 text-[21px] leading-snug">
          <Link href={`/china-tours/${tour.slug}`} className="hover:underline decoration-1 underline-offset-4">{tour.title}</Link>
        </h3>
        <p className="mt-2 line-clamp-2 text-[15px] text-ink/70">{tour.subtitle}</p>
        <div className="mt-auto flex items-end justify-between pt-4">
          <p className="text-[13px] text-stone">
            From <span className="text-[20px] font-semibold text-ink">{usd(tour.priceFromUsd)}</span> pp
            {!tour.priceConfirmed && <span className="ml-1 text-[11px] text-gold-dark">· sample price</span>}
          </p>
          <Link href={`/china-tours/${tour.slug}`} className="text-[14px] font-semibold text-pine hover:underline" aria-label={`View ${tour.title}`}>
            View tour →
          </Link>
        </div>
      </div>
    </article>
  );
}
