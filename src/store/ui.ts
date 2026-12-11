"use client";

import type { ReactNode } from "react";
import { create } from "zustand";

export type Toast = {
  id: number;
  message: ReactNode;
  action?: { label: string; onClick: () => void };
  leaving?: boolean;
};

type UIState = {
  cartOpen: boolean;
  /** Increments whenever something is added, to replay the badge "bump". */
  bumpKey: number;
  toasts: Toast[];
  openCart: () => void;
  closeCart: () => void;
  bump: () => void;
  toast: (message: ReactNode, action?: Toast["action"]) => void;
  dismissToast: (id: number) => void;
};

let toastSeq = 0;

export const useUIStore = create<UIState>()((set, get) => ({
  cartOpen: false,
  bumpKey: 0,
  toasts: [],
  openCart: () => set({ cartOpen: true }),
  closeCart: () => set({ cartOpen: false }),
  bump: () => set((s) => ({ bumpKey: s.bumpKey + 1 })),
  toast: (message, action) => {
    const id = ++toastSeq;
    set((s) => ({ toasts: [...s.toasts.slice(-3), { id, message, action }] }));
    setTimeout(() => get().dismissToast(id), 3200);
  },
  dismissToast: (id) => {
    set((s) => ({ toasts: s.toasts.map((t) => (t.id === id ? { ...t, leaving: true } : t)) }));
    setTimeout(() => set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) })), 350);
  },
}));
