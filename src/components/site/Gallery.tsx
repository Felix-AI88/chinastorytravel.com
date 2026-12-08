"use client";
import Image from "next/image";
import { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, X, Images } from "lucide-react";

export function Gallery({ images }: { images: { src: string; alt: string }[] }) {
  const [idx, setIdx] = useState<number | null>(null);
  useEffect(() => {
    if (idx === null) return;
    const on = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIdx(null);
      if (e.key === "ArrowRight") setIdx((i) => ((i ?? 0) + 1) % images.length);
      if (e.key === "ArrowLeft") setIdx((i) => ((i ?? 0) - 1 + images.length) % images.length);
    };
    window.addEventListener("keydown", on);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", on);
      document.body.style.overflow = "";
    };
  }, [idx, images.length]);
  if (!images.length) return null;
  const shown = images.slice(0, 5);
  return (
    <>
      <div className="grid grid-cols-4 gap-2">
        {shown.map((im, i) => (
          <button
            key={im.src + i}
            type="button"
            onClick={() => setIdx(i)}
            className={`relative overflow-hidden bg-rice ${i === 0 ? "col-span-4 aspect-[16/9] sm:col-span-2 sm:row-span-2 sm:aspect-auto" : "aspect-[4/3]"}`}
            aria-label={`Open photo: ${im.alt}`}
          >
            <Image src={im.src} alt={im.alt} fill sizes={i === 0 ? "(min-width:640px) 50vw, 100vw" : "25vw"} className="object-cover hover:opacity-90" />
            {i === shown.length - 1 && images.length > 1 && (
              <span className="absolute right-2 bottom-2 inline-flex items-center gap-1 bg-white/95 px-2 py-1 text-[12px] font-semibold">
                <Images size={14} /> {images.length} photos
              </span>
            )}
          </button>
        ))}
      </div>
      {idx !== null && (
        <div className="fixed inset-0 z-[80] flex items-center justify-center bg-black/92" role="dialog" aria-label="Photo gallery">
          <button className="absolute top-4 right-4 p-2 text-white" onClick={() => setIdx(null)} aria-label="Close"><X size={28} /></button>
          <button className="absolute left-2 p-3 text-white" onClick={() => setIdx((idx - 1 + images.length) % images.length)} aria-label="Previous photo"><ChevronLeft size={32} /></button>
          <figure className="relative h-[80vh] w-[92vw]">
            <Image src={images[idx].src} alt={images[idx].alt} fill sizes="92vw" className="object-contain" />
            <figcaption className="absolute inset-x-0 -bottom-8 text-center text-sm text-white/80">{images[idx].alt} · {idx + 1}/{images.length}</figcaption>
          </figure>
          <button className="absolute right-2 p-3 text-white" onClick={() => setIdx((idx + 1) % images.length)} aria-label="Next photo"><ChevronRight size={32} /></button>
        </div>
      )}
    </>
  );
}
