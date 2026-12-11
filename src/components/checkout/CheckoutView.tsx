"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type ReactNode } from "react";
import { CartLineItem } from "@/components/cart/CartLineItem";
import { CouponForm } from "@/components/cart/CouponForm";
import { ShipBar } from "@/components/cart/ShipBar";
import { TotalsList } from "@/components/cart/TotalsList";
import { useCartTotals } from "@/components/cart/useCartTotals";
import { CardIcon, CashIcon, CheckIcon, EmptyBagIcon, LockIcon, UpiIcon } from "@/components/icons";
import { cardBrand, check, type FieldKey } from "@/lib/checkout-validation";
import { inr } from "@/lib/format";
import {
  COD_FEE,
  COD_LIMIT,
  DEFAULT_PAYMENT_METHOD,
  ENABLE_EXTRA_PAYMENT_METHODS,
  ENABLED_PAYMENT_METHODS,
  type PaymentMethodKey,
} from "@/lib/pricing";
import { INDIAN_STATES } from "@/lib/states";
import type { ApiError } from "@/lib/types";
import { useCartHydrated, useCartStore } from "@/store/cart";
import { useCheckoutStore, type AddressFields } from "@/store/checkout";
import { useUIStore } from "@/store/ui";

type CardFields = { cnum: string; cname: string; cexp: string; ccvv: string };
type Errors = Partial<Record<FieldKey, string>>;

const ADDRESS_KEYS: (keyof AddressFields)[] = ["name", "phone", "email", "line1", "city", "pin", "state"];
const UPI_APPS = [
  { label: "Google Pay", handle: "@okaxis" },
  { label: "PhonePe", handle: "@ybl" },
  { label: "Paytm", handle: "@paytm" },
  { label: "BHIM", handle: "@upi" },
];

// Card and COD stay wired up below but are only rendered when ENABLE_EXTRA_PAYMENT_METHODS is on.
const PAYMENT_TABS = (
  [
    ["CARD", <CardIcon key="i" />, "Credit / Debit Card"],
    ["UPI", <UpiIcon key="i" />, "UPI / QR"],
    ["COD", <CashIcon key="i" />, "Cash on Delivery"],
  ] as const
).filter(([key]) => ENABLED_PAYMENT_METHODS.includes(key));

function Field({
  id,
  label,
  error,
  full,
  prefix,
  children,
}: {
  id: string;
  label: string;
  error?: string;
  full?: boolean;
  prefix?: string;
  children: ReactNode;
}) {
  return (
    <div className={`field ${full ? "full" : ""} ${error ? "invalid" : ""}`}>
      <label htmlFor={`f-${id}`}>{label}</label>
      {prefix ? (
        <div className="input-prefix">
          <span>{prefix}</span>
          {children}
        </div>
      ) : (
        children
      )}
      {error && (
        <small className="err" id={`f-${id}-err`}>
          {error}
        </small>
      )}
    </div>
  );
}

export function CheckoutView() {
  const router = useRouter();
  const hydrated = useCartHydrated();
  const toast = useUIStore((s) => s.toast);
  const clearCart = useCartStore((s) => s.clear);
  const updatePrices = useCartStore((s) => s.updatePrices);
  const address = useCheckoutStore((s) => s.address);
  const setAddressField = useCheckoutStore((s) => s.setField);

  const [method, setMethod] = useState<PaymentMethodKey>(DEFAULT_PAYMENT_METHOD);
  const { lines, couponCode, totals } = useCartTotals(method);
  const [card, setCard] = useState<CardFields>({ cnum: "", cname: "", cexp: "", ccvv: "" });
  const [upi, setUpi] = useState({ id: "", app: "", verified: false, verifying: false });
  const [errors, setErrors] = useState<Errors>({});
  const [submitting, setSubmitting] = useState(false);
  const [placed, setPlaced] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const valueOf = (key: FieldKey): string => {
    if (key in card) return card[key as keyof CardFields];
    if (key === "upi") return upi.id;
    return address[key as keyof AddressFields] ?? "";
  };

  const validate = (key: FieldKey, value = valueOf(key)) => {
    const err = check(key, value);
    setErrors((e) => ({ ...e, [key]: err ?? undefined }));
    return !err;
  };
  /** Live re-validation only once a field has been flagged. */
  const revalidate = (key: FieldKey, value: string) => {
    if (errors[key]) validate(key, value);
  };

  const inputProps = (key: FieldKey) => ({
    id: `f-${key}`,
    name: key,
    "aria-invalid": errors[key] ? true : undefined,
    "aria-describedby": errors[key] ? `f-${key}-err` : undefined,
    onBlur: () => {
      if (valueOf(key)) validate(key);
    },
  });

  const onAddress = (key: keyof AddressFields, raw: string) => {
    const value = key === "phone" || key === "pin" ? raw.replace(/[^\d ]/g, "") : raw;
    setAddressField(key, value);
    revalidate(key, value);
  };

  const onCard = (key: keyof CardFields, value: string) => {
    setCard((c) => ({ ...c, [key]: value }));
    revalidate(key, value);
  };

  const cardDigits = card.cnum.replace(/\D/g, "");

  if (!hydrated) {
    return (
      <div className="wrap checkout">
        <div className="skeleton" style={{ height: 520 }} />
        <div className="skeleton" style={{ height: 420 }} />
      </div>
    );
  }

  if (placed) {
    return (
      <div className="wrap empty" style={{ padding: "100px 20px" }}>
        <span className="spinner" style={{ margin: "0 auto 18px", borderColor: "rgba(139,30,36,.2)", borderTopColor: "var(--color-crimson)", width: 32, height: 32 }} />
        <h3>Preparing your receipt…</h3>
      </div>
    );
  }

  if (!lines.length) {
    return (
      <div className="wrap empty" style={{ padding: "80px 20px 100px" }}>
        <EmptyBagIcon />
        <h3>Your bag is empty</h3>
        <p>Add a candle or two to begin checkout.</p>
        <Link href="/shop" className="btn btn-primary" style={{ marginTop: 22 }}>
          Shop Candles
        </Link>
      </div>
    );
  }

  const placeOrder = async () => {
    setFormError(null);
    const payKeys: FieldKey[] = method === "CARD" ? ["cnum", "cname", "cexp", "ccvv"] : method === "UPI" ? ["upi"] : [];
    const nextErrors: Errors = {};
    for (const k of [...ADDRESS_KEYS, ...payKeys]) {
      const err = check(k, valueOf(k));
      if (err) nextErrors[k] = err;
    }
    setErrors(nextErrors);
    const bad = Object.keys(nextErrors) as FieldKey[];
    if (bad.length) {
      const first = document.getElementById(`f-${bad[0]}`);
      first?.scrollIntoView({ behavior: "smooth", block: "center" });
      setTimeout(() => first?.focus({ preventScroll: true }), 400);
      toast("Please check the highlighted fields");
      return;
    }
    if (method === "COD" && totals.total > COD_LIMIT) {
      toast(`Cash on Delivery is available up to ${inr(COD_LIMIT)}`);
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customer: { name: address.name, email: address.email, phone: address.phone },
          address: {
            line1: address.line1,
            line2: address.line2,
            city: address.city,
            state: address.state,
            pincode: address.pin,
          },
          items: lines.map((l) => ({ variantId: l.variantId, quantity: l.quantity, unitPrice: l.unitPrice })),
          paymentMethod: method,
          // Only non-sensitive references leave the browser — never the full card number or CVV.
          payment:
            method === "CARD"
              ? { cardLast4: cardDigits.slice(-4), cardBrand: cardBrand(cardDigits) }
              : method === "UPI"
                ? { upiId: upi.id.trim() }
                : {},
          couponCode,
        }),
      });
      const data: unknown = await res.json().catch(() => ({}));

      if (res.ok) {
        const { orderNumber } = data as { orderNumber: string };
        setPlaced(true);
        clearCart();
        router.push(`/order-confirmation/${orderNumber}`);
        return;
      }

      const err = data as ApiError;
      if (err.code === "PRICE_CHANGED") {
        const items = (err.details as { items?: { variantId: string; unitPrice: number }[] })?.items ?? [];
        updatePrices(items);
      }
      setFormError(err.error ?? "We couldn’t place your order. Please try again.");
      toast(err.error ?? "We couldn’t place your order");
    } catch {
      setFormError("Network error — please check your connection and try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const verifyUpi = () => {
    if (!validate("upi")) return;
    setUpi((u) => ({ ...u, verifying: true }));
    // Simulated VPA lookup — replace with your payment gateway's VPA validation API.
    setTimeout(() => setUpi((u) => ({ ...u, verifying: false, verified: true })), 900);
  };

  const placeLabel = method === "COD" ? `Place Order · ${inr(totals.total)}` : `Pay ${inr(totals.total)}`;

  return (
    <div className="wrap checkout">
      <div>
        <form className="panel" noValidate onSubmit={(e) => e.preventDefault()} aria-labelledby="addr-title">
          <div className="panel-title">
            <span className="num">1</span>
            <h2 id="addr-title">Delivery Address</h2>
          </div>
          <div className="form-grid">
            <Field id="name" label="Full Name" error={errors.name}>
              <input {...inputProps("name")} placeholder="Priya Sharma" autoComplete="name" value={address.name} onChange={(e) => onAddress("name", e.target.value)} />
            </Field>
            <Field id="phone" label="Mobile Number" error={errors.phone} prefix="+91">
              <input {...inputProps("phone")} type="tel" inputMode="numeric" maxLength={11} placeholder="98765 43210" autoComplete="tel-national" value={address.phone} onChange={(e) => onAddress("phone", e.target.value)} />
            </Field>
            <Field id="email" label="Email Address" error={errors.email} full>
              <input {...inputProps("email")} type="email" placeholder="priya@example.com" autoComplete="email" value={address.email} onChange={(e) => onAddress("email", e.target.value)} />
            </Field>
            <Field id="line1" label="Flat, House No., Building" error={errors.line1} full>
              <input {...inputProps("line1")} placeholder="Flat 402, Lotus Residency" autoComplete="address-line1" value={address.line1} onChange={(e) => onAddress("line1", e.target.value)} />
            </Field>
            <Field id="line2" label="Area, Street, Landmark" full>
              <input {...inputProps("line2")} placeholder="MG Road, near City Mall" autoComplete="address-line2" value={address.line2} onChange={(e) => onAddress("line2", e.target.value)} />
            </Field>
            <Field id="city" label="City" error={errors.city}>
              <input {...inputProps("city")} placeholder="Mumbai" autoComplete="address-level2" value={address.city} onChange={(e) => onAddress("city", e.target.value)} />
            </Field>
            <Field id="pin" label="PIN Code" error={errors.pin}>
              <input {...inputProps("pin")} inputMode="numeric" maxLength={6} placeholder="400001" autoComplete="postal-code" value={address.pin} onChange={(e) => onAddress("pin", e.target.value)} />
            </Field>
            <Field id="state" label="State" error={errors.state} full>
              <select
                {...inputProps("state")}
                autoComplete="address-level1"
                value={address.state}
                onChange={(e) => {
                  onAddress("state", e.target.value);
                  validate("state", e.target.value);
                }}
              >
                <option value="">Select state</option>
                {INDIAN_STATES.map((s) => (
                  <option key={s}>{s}</option>
                ))}
              </select>
            </Field>
          </div>
        </form>

        <div className="panel">
          <div className="panel-title">
            <span className="num">2</span>
            <h2>Payment Method</h2>
          </div>
          <div
            className="pay-tabs"
            role="tablist"
            aria-label="Payment method"
            style={{ gridTemplateColumns: `repeat(${PAYMENT_TABS.length}, 1fr)` }}
          >
            {PAYMENT_TABS.map(([key, icon, label]) => (
              <button
                key={key}
                type="button"
                role="tab"
                aria-selected={method === key}
                aria-controls={`pay-${key}`}
                className={`pay-tab ${method === key ? "active" : ""}`}
                onClick={() => setMethod(key)}
              >
                {icon}
                {label}
              </button>
            ))}
          </div>

          {ENABLE_EXTRA_PAYMENT_METHODS && method === "CARD" && (
            <div className="pay-panel" id="pay-CARD" role="tabpanel">
              <div className="card-preview" aria-hidden="true">
                <div className="cp-top">Oli Privé</div>
                <div className="brand">{cardBrand(cardDigits)}</div>
                <div className="chip" />
                <div className="cp-num">
                  {(cardDigits + "•".repeat(Math.max(0, 16 - cardDigits.length))).replace(/(.{4})/g, "$1 ").trim()}
                </div>
                <div className="cp-row">
                  <div>
                    Card Holder<b>{card.cname.toUpperCase() || "YOUR NAME"}</b>
                  </div>
                  <div style={{ textAlign: "right" }}>
                    Expires<b>{card.cexp || "MM/YY"}</b>
                  </div>
                </div>
              </div>
              <div className="form-grid">
                <Field id="cnum" label="Card Number" error={errors.cnum} full>
                  <input
                    {...inputProps("cnum")}
                    inputMode="numeric"
                    placeholder="1234 5678 9012 3456"
                    maxLength={19}
                    autoComplete="cc-number"
                    value={card.cnum}
                    onChange={(e) => {
                      const d = e.target.value.replace(/\D/g, "").slice(0, 16);
                      onCard("cnum", d.replace(/(.{4})/g, "$1 ").trim());
                    }}
                  />
                </Field>
                <Field id="cname" label="Name on Card" error={errors.cname} full>
                  <input {...inputProps("cname")} placeholder="As printed on card" autoComplete="cc-name" value={card.cname} onChange={(e) => onCard("cname", e.target.value)} />
                </Field>
                <Field id="cexp" label="Expiry (MM/YY)" error={errors.cexp}>
                  <input
                    {...inputProps("cexp")}
                    inputMode="numeric"
                    placeholder="08/29"
                    maxLength={5}
                    autoComplete="cc-exp"
                    value={card.cexp}
                    onChange={(e) => {
                      let d = e.target.value.replace(/\D/g, "").slice(0, 4);
                      if (d.length === 1 && Number(d) > 1) d = "0" + d;
                      const deleting = (e.nativeEvent as InputEvent).inputType === "deleteContentBackward";
                      onCard("cexp", d.length > 2 ? `${d.slice(0, 2)}/${d.slice(2)}` : d.length === 2 && !deleting ? `${d}/` : d);
                    }}
                  />
                </Field>
                <Field id="ccvv" label="CVV" error={errors.ccvv}>
                  <input {...inputProps("ccvv")} type="password" inputMode="numeric" placeholder="•••" maxLength={4} autoComplete="cc-csc" value={card.ccvv} onChange={(e) => onCard("ccvv", e.target.value.replace(/\D/g, ""))} />
                </Field>
              </div>
              <p className="hint">
                <LockIcon /> Demo gateway — try 4111 1111 1111 1111 with any future expiry. Card details never leave your
                browser.
              </p>
            </div>
          )}

          {method === "UPI" && (
            <div className="pay-panel" id="pay-UPI" role="tabpanel">
              <div className="label" style={{ marginBottom: 10 }}>
                Pay with your UPI app
              </div>
              <div className="upi-apps">
                {UPI_APPS.map((a) => (
                  <button
                    key={a.handle}
                    type="button"
                    className={`upi-app ${upi.app === a.handle ? "active" : ""}`}
                    onClick={() => {
                      const handle =
                        upi.id.split("@")[0] || (address.name || "yourname").toLowerCase().replace(/[^a-z0-9]/g, "");
                      const id = handle + a.handle;
                      setUpi({ id, app: a.handle, verified: false, verifying: false });
                      validate("upi", id);
                      document.getElementById("f-upi")?.focus();
                    }}
                  >
                    {a.label}
                  </button>
                ))}
              </div>
              <div className="upi-row">
                <Field id="upi" label="UPI ID" error={errors.upi}>
                  <input
                    {...inputProps("upi")}
                    placeholder="yourname@okaxis"
                    autoComplete="off"
                    value={upi.id}
                    onChange={(e) => {
                      setUpi({ id: e.target.value, app: "", verified: false, verifying: false });
                      revalidate("upi", e.target.value);
                    }}
                  />
                </Field>
                <button className="verify-btn" type="button" onClick={verifyUpi} disabled={upi.verifying}>
                  {upi.verifying ? (
                    <span className="spinner" style={{ borderColor: "rgba(139,30,36,.2)", borderTopColor: "var(--color-crimson)" }} />
                  ) : upi.verified ? (
                    "Verified"
                  ) : (
                    "Verify"
                  )}
                </button>
              </div>
              {upi.verified && (
                <div className="verified">
                  <CheckIcon />
                  <span>Verified · {(address.name || "Account holder").toUpperCase()}</span>
                </div>
              )}
              <p className="hint">
                <LockIcon /> You’ll receive a payment request on your UPI app, or can scan the QR code shown by the
                gateway.
              </p>
            </div>
          )}

          {ENABLE_EXTRA_PAYMENT_METHODS && method === "COD" && (
            <div className="pay-panel" id="pay-COD" role="tabpanel">
              <div className="cod-box">
                <p>
                  <b>Pay when your candles arrive.</b> Cash or UPI accepted at the doorstep.
                </p>
                <p style={{ marginTop: 8 }}>
                  A handling fee of <b>{inr(COD_FEE)}</b> applies to Cash on Delivery orders. Available for orders up to{" "}
                  {inr(COD_LIMIT)}.
                </p>
              </div>
            </div>
          )}
        </div>
      </div>

      <aside className="panel summary" aria-label="Order summary">
        <div className="panel-title" style={{ marginBottom: 10 }}>
          <h2>Order Summary</h2>
        </div>
        <div>
          {lines.map((l) => (
            <CartLineItem key={l.variantId} line={l} variant="summary" />
          ))}
        </div>
        <CouponForm />
        <ShipBar subtotal={totals.subtotal} compact />
        <TotalsList totals={totals} couponCode={couponCode} showCount style={{ marginTop: 18 }} />
        {formError && (
          <div className="form-alert" role="alert">
            {formError}
          </div>
        )}
        <button className="btn btn-primary btn-block" onClick={placeOrder} disabled={submitting}>
          {submitting ? (
            <>
              <span className="spinner" /> {method === "COD" ? "Placing order…" : "Processing payment…"}
            </>
          ) : (
            <>
              <LockIcon /> {placeLabel}
            </>
          )}
        </button>
        <div className="secure">
          <LockIcon /> 256-bit SSL encrypted · PCI-DSS compliant
        </div>
      </aside>
    </div>
  );
}
