import type { Metadata } from "next";
import { CheckoutView } from "@/components/checkout/CheckoutView";

export const metadata: Metadata = { title: "Checkout", robots: { index: false } };

export default function CheckoutPage() {
  return (
    <>
      <section className="page-hero" style={{ padding: "40px 0 34px" }}>
        <div className="wrap">
          <h1 style={{ marginTop: 0 }}>Secure Checkout</h1>
          <div className="steps">
            <span className="st on"><i>1</i>Bag</span>
            <span className="sep" />
            <span className="st on"><i>2</i>Delivery &amp; Payment</span>
            <span className="sep" />
            <span className="st"><i>3</i>Confirmation</span>
          </div>
        </div>
      </section>
      <CheckoutView />
    </>
  );
}
