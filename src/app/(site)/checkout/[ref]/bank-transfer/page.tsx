import Link from "next/link";
import { loadPaymentPage } from "@/lib/checkout-page";
import { getBusinessSettings } from "@/lib/settings";
import { PlainHeader } from "@/components/site/PageHero";
import { usdCents } from "@/lib/utils";

export const dynamic = "force-dynamic";
export const metadata = { robots: { index: false } };

export default async function BankTransfer({ params, searchParams }: { params: Promise<{ ref: string }>; searchParams: Promise<{ t?: string; payment?: string }> }) {
  const [{ ref }, sp] = await Promise.all([params, searchParams]);
  const { b, p } = await loadPaymentPage(ref, sp.t, sp.payment, "bank_transfer");
  const biz = await getBusinessSettings();
  return (
    <>
      <PlainHeader title="Pay by bank transfer" eyebrow={`Booking ${b.ref}`} />
      <div className="container-x max-w-3xl py-12 text-[16px]">
        <p>Please transfer <strong>{usdCents(p.amountCents)}</strong> (USD) and include the reference <strong className="font-mono">{b.ref}</strong>.</p>
        <div className="mt-6 whitespace-pre-line border border-line bg-white p-6">{biz.bankTransferInstructions}</div>
        <p className="mt-6 text-[14px] text-stone">Your booking will be updated once our finance team confirms receipt (usually 2–5 business days for international wires). Bank fees are the sender&apos;s responsibility unless agreed otherwise.</p>
        <Link href={`/booking/confirmation/${b.ref}?t=${sp.t}`} className="btn-outline mt-8">View my booking</Link>
      </div>
    </>
  );
}
