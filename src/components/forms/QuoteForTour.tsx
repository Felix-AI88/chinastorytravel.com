"use client";
import { useSearchParams } from "next/navigation";
import { QuickQuoteForm } from "./QuickQuoteForm";

export function QuoteForTour({ tours }: { tours: { slug: string; title: string }[] }) {
  const params = useSearchParams();
  const slug = params.get("tour");
  const count = Number(params.get("adults"));
  const tour = tours.find((t) => t.slug === slug);
  return (
    <>
      {tour && <p className="mb-6 border-l-2 border-gold pl-4 text-[16px]">Tour: <strong>{tour.title}</strong></p>}
      <QuickQuoteForm initialAdults={[2,4,6].includes(count) ? count : 2} tour={tour?.slug} tourTitle={tour?.title} />
    </>
  );
}
