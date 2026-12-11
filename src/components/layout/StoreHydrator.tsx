"use client";

import { useEffect } from "react";
import { useCartStore } from "@/store/cart";
import { useCheckoutStore } from "@/store/checkout";

/** Restores persisted stores from localStorage after the first client render. */
export function StoreHydrator() {
  useEffect(() => {
    void useCartStore.persist.rehydrate();
    void useCheckoutStore.persist.rehydrate();
  }, []);
  return null;
}
