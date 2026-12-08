import { notFound } from "next/navigation";
import { getTour } from "@/lib/queries";
import { getBusinessSettings } from "@/lib/settings";
import { PlainHeader } from "@/components/site/PageHero";
import { Breadcrumbs } from "@/components/site/Breadcrumbs";
import { BookingForm } from "@/components/forms/BookingForm";
import { DemoPriceNotice } from "@/components/site/DemoPriceNotice";
import { pageMeta } from "@/lib/seo";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const t = await getTour((await params).slug);
  return pageMeta({ title: t ? `Book: ${t.title}` : "Book", description: "Request to book your private China tour.", path: `/book/${(await params).slug}`, noindex: true });
}

export default async function BookPage({ params, searchParams }: { params: Promise<{ slug: string }>; searchParams: Promise<{ month?: string }> }) {
  const [{ slug }, sp] = await Promise.all([params, searchParams]);
  const [tour, biz] = await Promise.all([getTour(slug), getBusinessSettings()]);
  if (!tour) notFound();
  const initialDate = sp.month && /^\d{4}-\d{2}$/.test(sp.month) ? `${sp.month}-01` : undefined;
  return (
    <>
      <PlainHeader title={`Book: ${tour.title}`} eyebrow="Booking">
        <Breadcrumbs items={[{ name: "China Tours", href: "/china-tours" }, { name: tour.title, href: `/china-tours/${tour.slug}` }, { name: "Book", href: `/book/${tour.slug}` }]} />
      </PlainHeader>
      <div className="container-x py-12">
        <BookingForm
          tour={{ slug: tour.slug, title: tour.title, priceFromUsd: tour.priceFromUsd, addOns: tour.addOns, groupSizeMax: tour.groupSizeMax, durationDays: tour.durationDays, priceConfirmed: tour.priceConfirmed }}
          depositPercent={biz.depositPercent}
          instantDeposit={biz.allowInstantDeposit}
          initialDate={initialDate}
        />
        <div className="mt-8 max-w-2xl"><DemoPriceNotice show={!tour.priceConfirmed && biz.showDemoPriceNotice} /></div>
      </div>
    </>
  );
}
