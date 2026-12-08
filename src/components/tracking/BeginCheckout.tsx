"use client";
import { useEffect } from "react";
import { trackEvent } from "@/lib/track-client";

export function BeginCheckout({ value, ref_ }: { value: number; ref_: string }) {
  useEffect(() => {
    trackEvent("begin_checkout", { currency: "USD", value, booking_ref: ref_ });
  }, [value, ref_]);
  return null;
}

export function Purchase({ value, id }: { value: number; id: string }) {
  useEffect(() => {
    const key = `cst_purchase_${id}`;
    if (sessionStorage.getItem(key)) return;
    sessionStorage.setItem(key, "1");
    trackEvent("purchase", { currency: "USD", value, transaction_id: id });
  }, [value, id]);
  return null;
}
