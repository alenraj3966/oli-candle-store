import type { SVGProps } from "react";

type P = SVGProps<SVGSVGElement>;
const stroke = { fill: "none", stroke: "currentColor" } as const;

export const FlameIcon = (p: P) => (
  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" {...p}>
    <path d="M12 2c1 3.5 5 5.5 5 11a5 5 0 0 1-10 0c0-2.5 1.2-4 2.3-5.2.2 1.7 1 2.7 2.2 3.2C11 8.5 11.3 5 12 2z" />
  </svg>
);
export const PlusIcon = (p: P) => (
  <svg width="16" height="16" viewBox="0 0 24 24" {...stroke} strokeWidth="1.6" aria-hidden="true" {...p}>
    <path d="M12 5v14M5 12h14" />
  </svg>
);
export const ArrowIcon = (p: P) => (
  <svg width="16" height="16" viewBox="0 0 24 24" {...stroke} strokeWidth="1.5" aria-hidden="true" {...p}>
    <path d="M5 12h14M13 6l6 6-6 6" />
  </svg>
);
export const CheckIcon = (p: P) => (
  <svg width="16" height="16" viewBox="0 0 24 24" {...stroke} strokeWidth="2" aria-hidden="true" {...p}>
    <path d="M5 12l5 5 9-10" />
  </svg>
);
export const LockIcon = (p: P) => (
  <svg width="14" height="14" viewBox="0 0 24 24" {...stroke} strokeWidth="1.6" aria-hidden="true" {...p}>
    <rect x="5" y="11" width="14" height="10" rx="2" />
    <path d="M8 11V8a4 4 0 0 1 8 0v3" />
  </svg>
);
export const TruckIcon = (p: P) => (
  <svg width="20" height="20" viewBox="0 0 24 24" {...stroke} strokeWidth="1.4" aria-hidden="true" {...p}>
    <path d="M3 6h11v10H3zM14 10h4l3 3v3h-7" />
    <circle cx="7" cy="17.5" r="1.8" />
    <circle cx="17.5" cy="17.5" r="1.8" />
  </svg>
);
export const LeafIcon = (p: P) => (
  <svg width="22" height="22" viewBox="0 0 24 24" {...stroke} strokeWidth="1.4" aria-hidden="true" {...p}>
    <path d="M5 19C5 10 11 4 20 4c0 9-6 15-15 15z" />
    <path d="M5 19l8-8" />
  </svg>
);
export const HandIcon = (p: P) => (
  <svg width="22" height="22" viewBox="0 0 24 24" {...stroke} strokeWidth="1.4" aria-hidden="true" {...p}>
    <path d="M7 11V6a1.5 1.5 0 0 1 3 0v4M10 10V4.5a1.5 1.5 0 0 1 3 0V10M13 10V5.5a1.5 1.5 0 0 1 3 0V12M16 9.5a1.5 1.5 0 0 1 3 0V14a7 7 0 0 1-7 7h-1a6 6 0 0 1-5-2.7L3.5 15a1.5 1.5 0 0 1 2.4-1.8L7 14.5V11" />
  </svg>
);
export const WickIcon = (p: P) => (
  <svg width="22" height="22" viewBox="0 0 24 24" {...stroke} strokeWidth="1.4" aria-hidden="true" {...p}>
    <path d="M12 3c.8 2 3 3 3 6a3 3 0 0 1-6 0c0-1.5.8-2.3 1.5-3" />
    <path d="M12 12v3M6 15h12v6H6z" />
  </svg>
);
export const GiftIcon = (p: P) => (
  <svg width="22" height="22" viewBox="0 0 24 24" {...stroke} strokeWidth="1.4" aria-hidden="true" {...p}>
    <rect x="3" y="9" width="18" height="12" rx="1" />
    <path d="M3 13h18M12 9v12M12 9C10 5 6 5 6.5 7.5S12 9 12 9zM12 9c2-4 6-4 5.5-1.5S12 9 12 9z" />
  </svg>
);
export const ReturnIcon = (p: P) => (
  <svg width="20" height="20" viewBox="0 0 24 24" {...stroke} strokeWidth="1.4" aria-hidden="true" {...p}>
    <path d="M4 9h11a5 5 0 0 1 0 10H8" />
    <path d="M8 5L4 9l4 4" />
  </svg>
);
export const CardIcon = (p: P) => (
  <svg width="24" height="24" viewBox="0 0 24 24" {...stroke} strokeWidth="1.4" aria-hidden="true" {...p}>
    <rect x="2.5" y="5" width="19" height="14" rx="2" />
    <path d="M2.5 9.5h19M6 15h4" />
  </svg>
);
export const UpiIcon = (p: P) => (
  <svg width="24" height="24" viewBox="0 0 24 24" {...stroke} strokeWidth="1.4" aria-hidden="true" {...p}>
    <rect x="6" y="2.5" width="12" height="19" rx="2.5" />
    <path d="M10 6l3.5 6-3.5 6M13 6l3 6-3 6" />
  </svg>
);
export const CashIcon = (p: P) => (
  <svg width="24" height="24" viewBox="0 0 24 24" {...stroke} strokeWidth="1.4" aria-hidden="true" {...p}>
    <rect x="2.5" y="6" width="19" height="12" rx="1.5" />
    <circle cx="12" cy="12" r="2.6" />
    <path d="M6 9v.01M18 15v.01" />
  </svg>
);
export const BagIcon = (p: P) => (
  <svg width="21" height="21" viewBox="0 0 24 24" {...stroke} strokeWidth="1.5" aria-hidden="true" {...p}>
    <path d="M5 8h14l-1.2 11.2a2 2 0 0 1-2 1.8H8.2a2 2 0 0 1-2-1.8L5 8z" />
    <path d="M9 8V6a3 3 0 0 1 6 0v2" />
  </svg>
);
export const EmptyBagIcon = (p: P) => (
  <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="#8B1E24" strokeWidth="1" aria-hidden="true" {...p}>
    <path d="M5 8h14l-1.2 11.2a2 2 0 0 1-2 1.8H8.2a2 2 0 0 1-2-1.8L5 8z" />
    <path d="M9 8V6a3 3 0 0 1 6 0v2" />
  </svg>
);
export const SearchIcon = (p: P) => (
  <svg width="20" height="20" viewBox="0 0 24 24" {...stroke} strokeWidth="1.5" aria-hidden="true" {...p}>
    <circle cx="11" cy="11" r="7" />
    <path d="M20 20l-4-4" />
  </svg>
);
export const MenuIcon = (p: P) => (
  <svg width="22" height="22" viewBox="0 0 24 24" {...stroke} strokeWidth="1.5" aria-hidden="true" {...p}>
    <path d="M3 7h18M3 12h18M3 17h12" />
  </svg>
);
export const CloseIcon = (p: P) => (
  <svg width="20" height="20" viewBox="0 0 24 24" {...stroke} strokeWidth="1.5" aria-hidden="true" {...p}>
    <path d="M6 6l12 12M18 6L6 18" />
  </svg>
);
