import { PlainHeader } from "./PageHero";
import { Markdown } from "./Markdown";

export function LegalPage({ title, body, reviewed }: { title: string; body: string; reviewed: boolean }) {
  return (
    <>
      <PlainHeader title={title} eyebrow="Legal" />
      <div className="container-x max-w-3xl py-12">
        {!reviewed && (
          <p className="mb-8 border border-gold/50 bg-gold/10 p-4 text-[14px]">
            <strong>Draft pending legal review.</strong> This document is a template and has not yet been approved. Contact us with any questions before booking.
          </p>
        )}
        <Markdown source={body} />
      </div>
    </>
  );
}
