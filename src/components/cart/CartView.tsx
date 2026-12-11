"use client";

import Link from "next/link";
import { CartLineItem } from "@/components/cart/CartLineItem";
import { CouponForm } from "@/components/cart/CouponForm";
import { ShipBar } from "@/components/cart/ShipBar";
import { TotalsList } from "@/components/cart/TotalsList";
import { useCartTotals } from "@/components/cart/useCartTotals";
import { EmptyBagIcon, LockIcon } from "@/components/icons";
import { useCartHydrated } from "@/store/cart";

export function CartView() {
  const hydrated = useCartHydrated();
  const { lines, couponCode, totals } = useCartTotals();

  if (!hydrated) {
    return (
      <div className="wrap cart-page">
        <div className="skeleton" style={{ height: 320 }} />
        <div className="skeleton" style={{ height: 320 }} />
      </div>
    );
  }

  if (!lines.length) {
    return (
      <div className="wrap empty" style={{ padding: "80px 20px 100px" }}>
        <EmptyBagIcon />
        <h3>Your bag is empty</h3>
        <p>Let’s find a scent for your evenings.</p>
        <Link href="/shop" className="btn btn-primary" style={{ marginTop: 22 }}>
          Explore Candles
        </Link>
      </div>
    );
  }

  return (
    <div className="wrap cart-page">
      <div className="panel">
        <div className="panel-title" style={{ marginBottom: 6 }}>
          <h2>
            {totals.itemCount} {totals.itemCount === 1 ? "Candle" : "Candles"}
          </h2>
        </div>
        {lines.map((l) => (
          <CartLineItem key={l.variantId} line={l} variant="page" />
        ))}
        <div style={{ marginTop: 20 }}>
          <Link href="/shop" className="remove">
            ← Continue shopping
          </Link>
        </div>
      </div>

      <aside className="panel summary">
        <div className="panel-title" style={{ marginBottom: 14 }}>
          <h2>Order Summary</h2>
        </div>
        <ShipBar subtotal={totals.subtotal} compact />
        <CouponForm />
        <TotalsList totals={totals} couponCode={couponCode} showCount grandLabel="Estimated Total" excludeCod />
        <Link href="/checkout" className="btn btn-primary btn-block">
          <LockIcon /> Proceed to Checkout
        </Link>
        <div className="secure">
          <LockIcon /> Secure checkout · Prices in INR
        </div>
      </aside>
    </div>
  );
}
