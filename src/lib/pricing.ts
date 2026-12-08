/** Pure pricing helpers (unit-tested). All money in cents. */
export type PriceAddOn = { id: string; name: string; priceUsd: number; per: "person" | "group" | string };
export type CouponRule = {
  code: string;
  kind: "percent" | "fixed" | string;
  value: number;
  minTotalUsd: number;
  validFrom: string | null;
  validTo: string | null;
  maxUses: number | null;
  uses: number;
  active: boolean;
};

export function couponProblem(c: CouponRule | undefined, listTotalCents: number, today = new Date().toISOString().slice(0, 10)) {
  if (!c || !c.active) return "This code is not valid.";
  if (c.validFrom && today < c.validFrom) return "This code is not active yet.";
  if (c.validTo && today > c.validTo) return "This code has expired.";
  if (c.maxUses != null && c.uses >= c.maxUses) return "This code has reached its usage limit.";
  if (listTotalCents < c.minTotalUsd * 100) return `This code requires a minimum trip value of US$${c.minTotalUsd}.`;
  return null;
}

export function quoteTour(input: {
  priceFromUsd: number;
  adults: number;
  children: number;
  addOns: PriceAddOn[];
  selectedAddOnIds: string[];
  coupon?: CouponRule;
  depositPercent: number;
}) {
  const travelers = Math.max(1, input.adults + input.children);
  const base = input.priceFromUsd * 100 * travelers;
  const chosen = input.addOns.filter((a) => input.selectedAddOnIds.includes(a.id));
  const addOnLines = chosen.map((a) => {
    const qty = a.per === "group" ? 1 : travelers;
    return { ...a, qty, cents: a.priceUsd * 100 * qty };
  });
  const listTotal = base + addOnLines.reduce((s, l) => s + l.cents, 0);
  let discount = 0;
  let couponError: string | null = null;
  if (input.coupon) {
    couponError = couponProblem(input.coupon, listTotal);
    if (!couponError) {
      discount = input.coupon.kind === "percent" ? Math.round((listTotal * input.coupon.value) / 100) : input.coupon.value * 100;
      discount = Math.min(discount, listTotal);
    }
  }
  const total = listTotal - discount;
  const deposit = depositFor(total, input.depositPercent);
  return { travelers, baseCents: base, addOnLines, listTotalCents: listTotal, discountCents: discount, totalCents: total, depositCents: deposit, couponError };
}

export function depositFor(totalCents: number, percent: number) {
  const p = Math.min(100, Math.max(0, percent));
  return Math.round((totalCents * p) / 100);
}

/** Next amount the traveler owes: deposit first, then the balance. */
export function amountDue(b: { totalCents: number; depositCents: number; paidCents: number; refundedCents?: number }) {
  const netPaid = b.paidCents - (b.refundedCents ?? 0);
  if (b.totalCents <= 0) return { kind: "none" as const, cents: 0 };
  if (netPaid < b.depositCents) return { kind: "deposit" as const, cents: b.depositCents - netPaid };
  if (netPaid < b.totalCents) return { kind: "balance" as const, cents: b.totalCents - netPaid };
  return { kind: "none" as const, cents: 0 };
}
