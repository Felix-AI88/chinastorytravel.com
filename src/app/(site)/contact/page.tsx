import { Mail, MessageCircle, Clock, CalendarCheck } from "lucide-react";
import { PlainHeader } from "@/components/site/PageHero";
import { Breadcrumbs } from "@/components/site/Breadcrumbs";
import { QuickQuoteForm } from "@/components/forms/QuickQuoteForm";
import { ConsultationForm } from "@/components/forms/ConsultationForm";
import { getSiteConfig } from "@/lib/settings";
import { whatsappLink } from "@/lib/contact";
import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta({
  title: "Contact Our China Travel Experts",
  description: "Email, WhatsApp or book a free call with a local China travel advisor. We reply within 24 hours.",
  path: "/contact",
});

export default async function ContactPage() {
  const site = await getSiteConfig();
  return (
    <>
      <PlainHeader title="Talk to a China travel expert" eyebrow="Contact us">
        <Breadcrumbs items={[{ name: "Contact", href: "/contact" }]} />
      </PlainHeader>
      <div className="container-x grid gap-14 py-14 lg:grid-cols-[340px_1fr]">
        <aside className="space-y-7 text-[15px]">
          <div className="flex gap-3"><Mail className="mt-0.5 text-gold" size={20} /><div><p className="font-semibold">Email</p><a className="link" href={`mailto:${site.contact.email}`}>{site.contact.email}</a></div></div>
          <p className="link"><a href="https://t.me/Felix2008650" target="_blank" rel="noopener noreferrer">Telegram: @Felix2008650</a></p>
          <div className="flex gap-3"><MessageCircle className="mt-0.5 text-gold" size={20} /><div><p className="font-semibold">WhatsApp</p>{site.contact.whatsapp.map((w) => <p key={w.number}><a className="link" href={whatsappLink(w.number, "Hi! I'm planning a trip to China.") ?? undefined} target="_blank" rel="noopener">{w.display}</a> <span className="text-stone">({w.label})</span></p>)}</div></div>
          <div className="flex gap-3"><Clock className="mt-0.5 text-gold" size={20} /><div><p className="font-semibold">Response time</p><p className="text-ink/75">{site.contact.officeHours}</p></div></div>
          <div className="flex gap-3"><CalendarCheck className="mt-0.5 text-gold" size={20} /><div><p className="font-semibold">Advisor call</p><a className="link" href="#advisor-call">Book a free 20-minute call</a></div></div>
          {site.company.offices.length > 0 && <div><p className="font-semibold">Our offices in China</p><p className="text-ink/75">{site.company.offices.join(" · ")}</p></div>}
        </aside>
        <div className="space-y-16">
          <section>
            <h2 className="text-[30px]">Send us a message</h2>
            <div className="mt-6 max-w-2xl"><QuickQuoteForm type="quote" source="contact" /></div>
          </section>
          <section id="advisor-call" className="scroll-mt-28 border-t border-line pt-12">
            <h2 className="text-[30px]">Book a free advisor call</h2>
            <p className="mt-2 text-ink/70">Talk through your ideas with a local expert by video, phone or WhatsApp.</p>
            {site.advisorBookingUrl ? (
              <a href={site.advisorBookingUrl} target="_blank" rel="noopener" className="btn-primary mt-6">Choose a time in our calendar</a>
            ) : (
              <div className="mt-6 max-w-2xl"><ConsultationForm /></div>
            )}
          </section>
        </div>
      </div>
    </>
  );
}
