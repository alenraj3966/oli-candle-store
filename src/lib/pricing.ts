/**
 * Pricing rules shared by the browser (live cart totals) and the server
 * (authoritative order totals). All amounts are whole INR.
 */
export const FREE_SHIPPING_THRESHOLD = 1999;
export const SHIPPING_FEE = 99;
export const COD_FEE = 49;
export const COD_LIMIT = 15000;
export const MAX_QTY_PER_LINE = 10;

export const COUPONS: Record<string, number> = {
  DUSK10: 0.1,
  OLI15: 0.15,
};

export type PaymentMethodKey = "CARD" | "UPI" | "COD";

/**
 * Card and Cash on Delivery are built but switched off for now — only UPI is
 * offered. Flip to `true` to show them at checkout and accept them in the API.
 */
export const ENABLE_EXTRA_PAYMENT_METHODS = false;

export const ENABLED_PAYMENT_METHODS: readonly PaymentMethodKey[] = ENABLE_EXTRA_PAYMENT_METHODS
  ? ["CARD", "UPI", "COD"]
  : ["UPI"];

export const DEFAULT_PAYMENT_METHOD: PaymentMethodKey = "UPI";

export type Totals = {
  subtotal: number;
  itemCount: number;
  discount: number;
  shipping: number;
  codFee: number;
  total: number;
};

export function normalizeCoupon(code: string | null | undefined): string | null {
  const c = (code ?? "").trim().toUpperCase();
  return c && c in COUPONS ? c : null;
}

export function computeTotals(
  lines: ReadonlyArray<{ unitPrice: number; quantity: number }>,
  options: { couponCode?: string | null; paymentMethod?: PaymentMethodKey | null } = {},
): Totals {
  const subtotal = lines.reduce((sum, l) => sum + l.unitPrice * l.quantity, 0);
  const itemCount = lines.reduce((sum, l) => sum + l.quantity, 0);
  const coupon = normalizeCoupon(options.couponCode);
  const discount = coupon ? Math.round(subtotal * COUPONS[coupon]) : 0;
  const shipping = subtotal === 0 || subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : SHIPPING_FEE;
  const codFee = options.paymentMethod === "COD" && subtotal > 0 ? COD_FEE : 0;
  return { subtotal, itemCount, discount, shipping, codFee, total: subtotal - discount + shipping + codFee };
}
