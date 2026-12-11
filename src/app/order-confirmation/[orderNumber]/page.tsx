import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { CandleSvg } from "@/components/candle/CandleSvg";
import { PrintButton } from "@/components/checkout/PrintButton";
import { formatDate, inr } from "@/lib/format";
import { getOrderByNumber } from "@/lib/orders";
import type { OrderDTO } from "@/lib/types";

export const metadata: Metadata = { title: "Order Confirmed", robots: { index: false, follow: false } };

const STAGES = ["Placed", "Packed", "Shipped", "Delivered"] as const;
const stagesDone = (status: OrderDTO["orderStatus"]) => (status === "DELIVERED" ? 4 : status === "SHIPPED" ? 3 : 1);

function paymentLabel(o: OrderDTO) {
  if (o.paymentMethod === "COD") return "Cash on Delivery";
  if (o.paymentMethod === "UPI") return `UPI · ${o.paymentRef ?? ""}`;
  return o.paymentRef ?? "Card";
}

function OrderReceipt({ order: o }: { order: OrderDTO }) {

  const placedAt = new Date(o.createdAt);
  const eta = new Date(placedAt);
  eta.setDate(eta.getDate() + 5);
  const done = stagesDone(o.orderStatus);
  const isCod = o.paymentMethod === "COD";

  return (
    <div className="wrap confirm">
      <div className="seal">
        <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="#E3C98E" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M5 12.5l4.5 4.5L19 7.5" />
        </svg>
      </div>
      <span className="eyebrow">Order {isCod ? "Placed" : "Confirmed"}</span>
      <h1>Thank you, {o.customerName.split(" ")[0]}.</h1>
      <p className="lead">
        Your candles are being hand-poured in our atelier. A confirmation has been sent to <b>{o.customerEmail}</b> and
        updates will follow on +91 {o.customerPhone}.
      </p>

      <div className="timeline" aria-label={`Order status: ${STAGES[done - 1]}`}>
        <span className="tl-progress" style={{ width: `calc((100% - 80px) * ${(done - 1) / 3})` }} />
        {STAGES.map((s, i) => (
          <div key={s} className={`tl ${i < done ? "done" : ""}`}>
            <i />
            {s}
          </div>
        ))}
      </div>

      <div className="order-card">
        <div className="order-meta">
          <div>
            <span>Order No.</span>
            <b>{o.orderNumber}</b>
          </div>
          <div>
            <span>Date</span>
            <b>{formatDate(placedAt)}</b>
          </div>
          <div>
            <span>Arriving by</span>
            <b>{formatDate(eta)}</b>
          </div>
          <div>
            <span>Total</span>
            <b>{inr(o.totalAmount)}</b>
          </div>
        </div>
        <div className="order-body">
          <div>
            <h4>Items</h4>
            {o.items.map((item) => (
              <div key={item.id} className="line-item">
                <Link href={`/shop/${item.productSlug}`} className="li-thumb" aria-label={item.productName}>
                  <CandleSvg look={item.look} lit={false} />
                </Link>
                <div>
                  <div className="li-name" style={{ fontSize: "1.05rem" }}>{item.productName}</div>
                  <div className="li-meta">
                    {item.variantName} · Qty {item.quantity}
                  </div>
                </div>
                <div className="li-price">{inr(item.unitPrice * item.quantity)}</div>
              </div>
            ))}
            <div className="totals" style={{ marginTop: 16 }}>
              <div>
                <span className="muted">Subtotal</span>
                <span>{inr(o.subtotal)}</span>
              </div>
              {o.discountAmount > 0 && (
                <div>
                  <span className="muted">Discount{o.couponCode ? ` (${o.couponCode})` : ""}</span>
                  <span className="free">− {inr(o.discountAmount)}</span>
                </div>
              )}
              <div>
                <span className="muted">Shipping</span>
                <span className={o.shippingFee ? "" : "free"}>{o.shippingFee ? inr(o.shippingFee) : "Free"}</span>
              </div>
              {o.codFee > 0 && (
                <div>
                  <span className="muted">COD handling</span>
                  <span>{inr(o.codFee)}</span>
                </div>
              )}
              <div className="grand">
                <span>{o.paymentStatus === "PAID" ? "Paid" : "Payable on delivery"}</span>
                <span>{inr(o.totalAmount)}</span>
              </div>
            </div>
          </div>
          <div>
            <h4>Delivering to</h4>
            <address>
              <b>{o.customerName}</b>
              <br />
              {o.shippingAddress}
              <br />
              {o.city}, {o.state} – {o.pincode}
              <br />
              +91 {o.customerPhone}
            </address>
            <h4 style={{ marginTop: 22 }}>Payment</h4>
            <address>
              {paymentLabel(o)}
              <br />
              <span style={{ color: "var(--color-muted)", fontSize: ".8rem" }}>
                {isCod ? "Keep exact change handy" : `Transaction ID ${o.transactionId}`}
              </span>
            </address>
          </div>
        </div>
      </div>

      <div className="no-print" style={{ display: "flex", gap: 12, justifyContent: "center", flexWrap: "wrap" }}>
        <Link href="/shop" className="btn btn-primary">
          Continue Shopping
        </Link>
        <PrintButton />
      </div>
    </div>
  );
}

async function OrderLookup({ params }: { params: PageProps<"/order-confirmation/[orderNumber]">["params"] }) {
  const { orderNumber } = await params;
  const order = await getOrderByNumber(decodeURIComponent(orderNumber).toUpperCase());
  // Streams after the shell, so Next.js serves the not-found UI with a `noindex` meta tag.
  if (!order) notFound();
  return <OrderReceipt order={order} />;
}

function ReceiptSkeleton() {
  return (
    <div className="wrap confirm">
      <div className="skeleton" style={{ width: 110, height: 110, borderRadius: "50%", margin: "0 auto 26px" }} />
      <div className="skeleton" style={{ height: 52, width: "60%", margin: "0 auto 16px" }} />
      <div className="skeleton" style={{ height: 22, width: "80%", margin: "0 auto 40px" }} />
      <div className="skeleton" style={{ height: 340 }} />
    </div>
  );
}

/** Rendered per request from PostgreSQL (orders are never cached). */
export default function OrderConfirmationPage({ params }: PageProps<"/order-confirmation/[orderNumber]">) {
  return (
    <Suspense fallback={<ReceiptSkeleton />}>
      <OrderLookup params={params} />
    </Suspense>
  );
}
