"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { CartLineItem } from "@/components/cart/CartLineItem";
import { ShipBar } from "@/components/cart/ShipBar";
import { TotalsList } from "@/components/cart/TotalsList";
import { useCartTotals } from "@/components/cart/useCartTotals";
import { CloseIcon, EmptyBagIcon, LockIcon } from "@/components/icons";
import { useCartHydrated } from "@/store/cart";
import { useUIStore } from "@/store/ui";

export function CartDrawer() {
  const open = useUIStore((s) => s.cartOpen);
  const close = useUIStore((s) => s.closeCart);
  const hydrated = useCartHydrated();
  const { lines, couponCode, totals } = useCartTotals();
  const closeBtn = useRef<HTMLButtonElement>(null);

  // Lock page scroll, close on Escape, and move focus into the drawer while open.
  useEffect(() => {
    if (!open) return;
    document.body.classList.add("lock");
    closeBtn.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && close();
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.classList.remove("lock");
      window.removeEventListener("keydown", onKey);
    };
  }, [open, close]);

  const items = hydrated ? lines : [];

  return (
    <>
      <div className={`overlay ${open ? "open" : ""}`} onClick={close} aria-hidden="true" />
      <aside
        className={`drawer ${open ? "open" : ""}`}
        aria-label="Shopping bag"
        aria-hidden={!open}
        role="dialog"
        aria-modal="true"
      >
        <div className="drawer-head">
          <h2>
            Your Bag<span>{totals.itemCount && hydrated ? `(${totals.itemCount})` : ""}</span>
          </h2>
          <button ref={closeBtn} className="icon-btn" onClick={close} aria-label="Close bag">
            <CloseIcon />
          </button>
        </div>

        <div style={{ display: "flex", flexDirection: "column", flex: 1, minHeight: 0 }}>
          {items.length === 0 ? (
            <div className="empty">
              <EmptyBagIcon />
              <h3>Your bag is empty</h3>
              <p>Let’s find a scent for your evenings.</p>
              <Link href="/shop" className="btn btn-primary" style={{ marginTop: 22 }} onClick={close}>
                Explore Candles
              </Link>
            </div>
          ) : (
            <>
              <ShipBar subtotal={totals.subtotal} />
              <div className="drawer-items">
                {items.map((l) => (
                  <CartLineItem key={l.variantId} line={l} variant="drawer" onNavigate={close} />
                ))}
              </div>
              <div className="drawer-foot">
                <TotalsList totals={totals} couponCode={couponCode} grandLabel="Estimated Total" excludeCod />
                <Link href="/checkout" className="btn btn-primary btn-block" onClick={close}>
                  <LockIcon /> Secure Checkout
                </Link>
                <div style={{ display: "flex", gap: 6, marginTop: 6 }}>
                  <Link href="/cart" className="btn btn-block" style={{ color: "var(--color-muted)" }} onClick={close}>
                    View Bag
                  </Link>
                  <button className="btn btn-block" style={{ color: "var(--color-muted)" }} onClick={close}>
                    Continue Shopping
                  </button>
                </div>
              </div>
            </>
          )}
        </div>
      </aside>
    </>
  );
}
