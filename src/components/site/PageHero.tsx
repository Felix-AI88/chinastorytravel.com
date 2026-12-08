import Image from "next/image";
import { cn } from "@/lib/cn";

export function PageHero({
  image,
  alt,
  eyebrow,
  title,
  children,
  size = "md",
  breadcrumbs,
}: {
  image: string;
  alt: string;
  eyebrow?: string;
  title: string;
  children?: React.ReactNode;
  size?: "sm" | "md" | "lg";
  breadcrumbs?: React.ReactNode;
}) {
  return (
    <section className={cn("relative flex items-end overflow-hidden bg-pine-dark text-white", size === "lg" ? "min-h-[88vh]" : size === "md" ? "min-h-[62vh]" : "min-h-[46vh]")}>
      <Image src={image} alt={alt} fill priority sizes="100vw" className="object-cover" />
      <div className="absolute inset-0 bg-[linear-gradient(to_top,rgba(10,20,16,.78),rgba(10,20,16,.25)_55%,rgba(10,20,16,.35))]" aria-hidden />
      <div className="container-x relative pt-32 pb-12 md:pb-16">
        {breadcrumbs && <div className="mb-5">{breadcrumbs}</div>}
        {eyebrow && <p className="mb-3 text-[12px] font-semibold uppercase tracking-[0.18em] text-white/80">{eyebrow}</p>}
        <h1 className="max-w-4xl text-[40px] leading-[1.05] font-normal sm:text-[52px] md:text-[64px]">{title}</h1>
        {children}
      </div>
    </section>
  );
}

export function PlainHeader({ title, eyebrow, children }: { title: string; eyebrow?: React.ReactNode; children?: React.ReactNode }) {
  return (
    <section className="border-b border-line bg-rice pt-28 pb-10 md:pt-32">
      <div className="container-x">
        {children}
        {eyebrow && <p className="eyebrow mt-4">{eyebrow}</p>}
        <h1 className="mt-2 text-[36px] leading-tight md:text-[48px]">{title}</h1>
      </div>
    </section>
  );
}

export function SectionHeader({ eyebrow, title, intro, action }: { eyebrow?: string; title: string; intro?: string; action?: React.ReactNode }) {
  return (
    <div className="mb-10 flex flex-col justify-between gap-4 md:flex-row md:items-end">
      <div className="max-w-2xl">
        {eyebrow && <p className="eyebrow">{eyebrow}</p>}
        <h2 className="mt-2 text-[32px] leading-tight md:text-[42px]">{title}</h2>
        {intro && <p className="mt-3 text-[17px] text-ink/70">{intro}</p>}
      </div>
      {action}
    </div>
  );
}
