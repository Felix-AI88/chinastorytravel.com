"use client";
import { useSearchParams } from "next/navigation";
import { QuickQuoteForm } from "./QuickQuoteForm";

export function QuoteForTour({ tours }: { tours: { slug: string; title: string }[] }) {
  const slug = useSearchParams().get("tour");
  const tour = tours.find((t) => t.slug === slug);
  return (
    <>
      {tour && <p className="mb-6 border-l-2 border-gold pl-4 text-[16px]">Tour: <strong>{tour.title}</strong></p>}
      <QuickQuoteForm tour={tour?.slug} tourTitle={tour?.title} />
    </>
  );
}
