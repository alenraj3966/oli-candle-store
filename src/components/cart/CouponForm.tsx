"use client";

import { useState } from "react";
import { COUPONS } from "@/lib/pricing";
import { useCartStore } from "@/store/cart";
import { useUIStore } from "@/store/ui";

export function CouponForm() {
  const couponCode = useCartStore((s) => s.couponCode);
  const applyCoupon = useCartStore((s) => s.applyCoupon);
  const removeCoupon = useCartStore((s) => s.removeCoupon);
  const toast = useUIStore((s) => s.toast);
  const [code, setCode] = useState("");

  return (
    <form
      className="coupon"
      onSubmit={(e) => {
        e.preventDefault();
        if (couponCode) {
          removeCoupon();
          setCode("");
          toast("Gift code removed");
          return;
        }
        const c = code.trim().toUpperCase();
        if (applyCoupon(c)) toast(`${c} applied — ${Math.round(COUPONS[c] * 100)}% off`);
        else toast("That code isn’t valid. Try DUSK10");
      }}
    >
      <input
        placeholder="Gift code (try DUSK10)"
        aria-label="Gift code"
        value={couponCode ?? code}
        readOnly={!!couponCode}
        onChange={(e) => setCode(e.target.value)}
      />
      <button type="submit">{couponCode ? "Remove" : "Apply"}</button>
    </form>
  );
}
