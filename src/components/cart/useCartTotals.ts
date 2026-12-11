"use client";

import { useMemo } from "react";
import { computeTotals, type PaymentMethodKey } from "@/lib/pricing";
import { useCartStore } from "@/store/cart";

export function useCartTotals(paymentMethod: PaymentMethodKey | null = null) {
  const lines = useCartStore((s) => s.lines);
  const couponCode = useCartStore((s) => s.couponCode);
  const totals = useMemo(
    () => computeTotals(lines.map((l) => ({ unitPrice: l.unitPrice, quantity: l.quantity })), { couponCode, paymentMethod }),
    [lines, couponCode, paymentMethod],
  );
  return { lines, couponCode, totals };
}
