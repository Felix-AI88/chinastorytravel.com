import { getFaqs } from "@/lib/queries";
import { PlainHeader } from "@/components/site/PageHero";
import { Breadcrumbs } from "@/components/site/Breadcrumbs";
import { Faq } from "@/components/site/Faq";
import { JsonLd } from "@/components/site/JsonLd";
import { faqJsonLd, pageMeta } from "@/lib/seo";

export const revalidate = 300;
export const metadata = pageMeta({ title: "China Tour FAQ — Booking, Payments & Travel", description: "Answers to common questions about booking a private China tour: deposits, payments, visas, guides and more.", path: "/faq" });

export default async function FaqPage() {
  const faqs = await getFaqs();
  const cats = [...new Set(faqs.map((f) => f.category))];
  return (
    <>
      <PlainHeader title="Frequently asked questions" eyebrow="FAQ"><Breadcrumbs items={[{ name: "FAQ", href: "/faq" }]} /></PlainHeader>
      <div className="container-x max-w-4xl py-14">
        {cats.map((c) => (
          <section key={c} className="mb-12">
            <h2 className="mb-4 text-[28px]">{c}</h2>
            <Faq schema={false} items={faqs.filter((f) => f.category === c).map((f) => ({ q: f.question, a: f.answer }))} />
          </section>
        ))}
      </div>
      <JsonLd data={faqJsonLd(faqs.map((f) => ({ q: f.question, a: f.answer })))} />
    </>
  );
}
