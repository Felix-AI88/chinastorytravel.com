import { notFound } from "next/navigation";
import { loadPaymentPage } from "@/lib/checkout-page";
import { devSimulatorAllowed } from "@/lib/payments";
import { PlainHeader } from "@/components/site/PageHero";
import { usdCents } from "@/lib/utils";

export const dynamic = "force-dynamic";
export const metadata = { robots: { index: false } };

/** Development-only payment simulator. Never available in production builds. */
export default async function Simulate({ params, searchParams }: { params: Promise<{ ref: string }>; searchParams: Promise<{ t?: string; payment?: string }> }) {
  if (!devSimulatorAllowed()) notFound();
  const [{ ref }, sp] = await Promise.all([params, searchParams]);
  const { b, p } = await loadPaymentPage(ref, sp.t, sp.payment, "dev_simulator");
  return (
    <>
      <PlainHeader title="TEST MODE — simulated payment" eyebrow="Development only" />
      <div className="container-x max-w-2xl py-12">
        <p className="border-2 border-dashed border-gold bg-gold/10 p-5 text-[15px]">
          This page exists only in local development to test the booking flow end-to-end. <strong>No money moves and no card is involved.</strong> It is disabled automatically in production.
        </p>
        <p className="mt-6 text-[17px]">Simulate a {p.kind} payment of <strong>{usdCents(p.amountCents)}</strong> for {b.ref}:</p>
        <form action="/api/payments/simulate" method="post" className="mt-6 flex gap-3">
          <input type="hidden" name="ref" value={b.ref} />
          <input type="hidden" name="t" value={sp.t ?? ""} />
          <input type="hidden" name="payment" value={p.id} />
          <button name="outcome" value="success" className="btn-primary">Simulate success</button>
          <button name="outcome" value="fail" className="btn-outline">Simulate failure</button>
        </form>
      </div>
    </>
  );
}
