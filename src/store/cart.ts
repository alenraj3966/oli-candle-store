"use client";

import { useSyncExternalStore } from "react";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { MAX_QTY_PER_LINE, normalizeCoupon } from "@/lib/pricing";
import type { CandleLook } from "@/lib/types";

export type CartLine = {
  variantId: string;
  productId: string;
  slug: string;
  name: string;
  variantLabel: string;
  jarSize: string;
  burnTime: number;
  /** Price at the time it was added; the server re-validates on checkout. */
  unitPrice: number;
  /** Max purchasable right now (stock at the time it was added). */
  maxQuantity: number;
  quantity: number;
  look: CandleLook;
};

type CartState = {
  lines: CartLine[];
  couponCode: string | null;
  addItem: (line: Omit<CartLine, "quantity">, quantity?: number) => void;
  setQuantity: (variantId: string, quantity: number) => void;
  removeItem: (variantId: string) => void;
  applyCoupon: (code: string) => boolean;
  removeCoupon: () => void;
  /** Sync prices after the server reports they changed. */
  updatePrices: (prices: ReadonlyArray<{ variantId: string; unitPrice: number }>) => void;
  clear: () => void;
};

const lineCap = (line: Pick<CartLine, "maxQuantity">) => Math.max(0, Math.min(MAX_QTY_PER_LINE, line.maxQuantity));

export const useCartStore = create<CartState>()(
  persist(
    (set) => ({
      lines: [],
      couponCode: null,

      addItem: (line, quantity = 1) =>
        set((state) => {
          const existing = state.lines.find((l) => l.variantId === line.variantId);
          if (existing) {
            return {
              lines: state.lines.map((l) =>
                l.variantId === line.variantId
                  ? { ...l, ...line, quantity: Math.min(lineCap(line), l.quantity + quantity) }
                  : l,
              ),
            };
          }
          return { lines: [...state.lines, { ...line, quantity: Math.min(lineCap(line), quantity) }] };
        }),

      setQuantity: (variantId, quantity) =>
        set((state) => ({
          lines:
            quantity <= 0
              ? state.lines.filter((l) => l.variantId !== variantId)
              : state.lines.map((l) => (l.variantId === variantId ? { ...l, quantity: Math.min(lineCap(l), quantity) } : l)),
        })),

      removeItem: (variantId) => set((state) => ({ lines: state.lines.filter((l) => l.variantId !== variantId) })),

      applyCoupon: (code) => {
        const coupon = normalizeCoupon(code);
        if (coupon) set({ couponCode: coupon });
        return coupon !== null;
      },
      removeCoupon: () => set({ couponCode: null }),

      updatePrices: (prices) =>
        set((state) => ({
          lines: state.lines.map((l) => {
            const p = prices.find((x) => x.variantId === l.variantId);
            return p ? { ...l, unitPrice: p.unitPrice } : l;
          }),
        })),

      clear: () => set({ lines: [], couponCode: null }),
    }),
    {
      name: "oli-cart",
      version: 1,
      // `window.` keeps the server (where Node may expose its own localStorage) from persisting.
      storage: createJSONStorage(() => window.localStorage),
      partialize: (s) => ({ lines: s.lines, couponCode: s.couponCode }),
      // Rehydrated manually after mount (see <StoreHydrator />) to avoid SSR mismatches.
      skipHydration: true,
    },
  ),
);

/** True once the cart has been restored from localStorage on the client. */
export function useCartHydrated() {
  return useSyncExternalStore(
    (onChange) => useCartStore.persist.onFinishHydration(onChange),
    () => useCartStore.persist.hasHydrated(),
    () => false,
  );
}

export const cartLineCap = lineCap;
