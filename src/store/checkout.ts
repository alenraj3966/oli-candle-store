"use client";

import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

export type AddressFields = {
  name: string;
  phone: string;
  email: string;
  line1: string;
  line2: string;
  city: string;
  pin: string;
  state: string;
};

export const emptyAddress: AddressFields = {
  name: "", phone: "", email: "", line1: "", line2: "", city: "", pin: "", state: "",
};

type CheckoutState = {
  address: AddressFields;
  setField: (key: keyof AddressFields, value: string) => void;
};

/** Remembers the delivery address between visits (never payment details). */
export const useCheckoutStore = create<CheckoutState>()(
  persist(
    (set) => ({
      address: emptyAddress,
      setField: (key, value) => set((s) => ({ address: { ...s.address, [key]: value } })),
    }),
    {
      name: "oli-address",
      version: 1,
      // `window.` keeps the server (where Node may expose its own localStorage) from persisting.
      storage: createJSONStorage(() => window.localStorage),
      partialize: (s) => ({ address: s.address }),
      skipHydration: true,
    },
  ),
);
