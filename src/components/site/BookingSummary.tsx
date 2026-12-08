import { BOOKING_STATUS_LABEL, type BookingStatus } from "@/config/site";
import { fmtDate, usdCents } from "@/lib/utils";
import type { Booking } from "@/lib/booking";

export function BookingSummary({ b }: { b: Booking }) {
  return (
    <div className="border border-line bg-white p-6 text-[14px]">
      <p className="text-[12px] font-semibold uppercase tracking-wider text-stone">Booking {b.ref}</p>
      <p className="mt-1 font-display text-[22px] leading-snug">{b.tourTitle}</p>
      <p className="mt-1 text-stone">{fmtDate(b.startDate)} – {fmtDate(b.endDate)} · {b.adults} adult{b.adults > 1 ? "s" : ""}{b.children ? `, ${b.children} child${b.children > 1 ? "ren" : ""}` : ""}</p>
      <p className="mt-3"><span className="badge bg-pine-50 text-pine">{BOOKING_STATUS_LABEL[b.status as BookingStatus] ?? b.status}</span></p>
      <dl className="mt-5 space-y-2">
        {b.addOns.map((a) => <div key={a.id} className="flex justify-between gap-3"><dt>{a.name}{a.qty > 1 ? ` × ${a.qty}` : ""}</dt><dd>{usdCents(a.priceUsd * 100 * a.qty)}</dd></div>)}
        {b.discountCents > 0 && <div className="flex justify-between text-ok"><dt>Promo {b.couponCode}</dt><dd>−{usdCents(b.discountCents)}</dd></div>}
        <div className="flex justify-between border-t border-line pt-2 text-[16px] font-semibold"><dt>{b.priceConfirmed ? "Total" : "Estimated total"}</dt><dd>{usdCents(b.totalCents)}</dd></div>
        <div className="flex justify-between"><dt>Deposit ({b.depositPercent}%)</dt><dd>{usdCents(b.depositCents)}</dd></div>
        <div className="flex justify-between"><dt>Paid so far</dt><dd>{usdCents(b.paidCents - b.refundedCents)}</dd></div>
        <div className="flex justify-between"><dt>Balance due by</dt><dd>{fmtDate(b.balanceDueDate)}</dd></div>
      </dl>
    </div>
  );
}
