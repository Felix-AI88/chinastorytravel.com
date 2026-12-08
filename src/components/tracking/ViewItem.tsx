"use client";
import { useEffect } from "react";
import { trackEvent } from "@/lib/track-client";

export function ViewItem({ id, name, value }: { id: string; name: string; value: number }) {
  useEffect(() => {
    trackEvent("view_item", { currency: "USD", value, items: [{ item_id: id, item_name: name, price: value }] });
  }, [id, name, value]);
  return null;
}
