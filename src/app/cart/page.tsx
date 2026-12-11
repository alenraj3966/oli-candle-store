import type { Metadata } from "next";
import { CartView } from "@/components/cart/CartView";

export const metadata: Metadata = { title: "Your Bag" };

export default function CartPage() {
  return (
    <>
      <section className="page-hero" style={{ padding: "40px 0 34px" }}>
        <div className="wrap">
          <div className="crumbs">Home / Bag</div>
          <h1>Your Bag</h1>
          <div className="steps">
            <span className="st on"><i>1</i>Bag</span>
            <span className="sep" />
            <span className="st"><i>2</i>Delivery &amp; Payment</span>
            <span className="sep" />
            <span className="st"><i>3</i>Confirmation</span>
          </div>
        </div>
      </section>
      <CartView />
    </>
  );
}
