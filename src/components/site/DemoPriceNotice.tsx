export function DemoPriceNotice({ show }: { show: boolean }) {
  if (!show) return null;
  return (
    <p className="text-[12px] leading-snug text-stone">
      Prices shown are sample &ldquo;from&rdquo; prices per person and are not yet confirmed for sale. Your advisor confirms the exact price for your dates before any payment.
    </p>
  );
}
