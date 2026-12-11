"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type ReactNode } from "react";
import { CandleSvg, lookOf } from "@/components/candle/CandleSvg";
import { QtyStepper } from "@/components/cart/QtyStepper";
import { FlameIcon, GiftIcon, ReturnIcon, TruckIcon } from "@/components/icons";
import { useAddToBag } from "@/components/product/useAddToBag";
import { inr, stars } from "@/lib/format";
import { FREE_SHIPPING_THRESHOLD, MAX_QTY_PER_LINE } from "@/lib/pricing";
import { DEFAULT_SIZE_LABEL, jarSizeMeta } from "@/lib/sizes";
import type { ProductDTO } from "@/lib/types";

type Props = { product: ProductDTO; children?: ReactNode };

export function ProductDetail({ product: p, children }: Props) {
  const router = useRouter();
  const addToBag = useAddToBag();

  const initial =
    p.variants.find((v) => v.label === DEFAULT_SIZE_LABEL && v.stockCount > 0) ??
    p.variants.find((v) => v.stockCount > 0) ??
    p.variants[0];
  const [variantId, setVariantId] = useState(initial?.id);
  const [qty, setQty] = useState(1);

  const variant = p.variants.find((v) => v.id === variantId) ?? initial;
  if (!variant) return null;

  const meta = jarSizeMeta(variant.label);
  const maxQty = Math.max(1, Math.min(MAX_QTY_PER_LINE, variant.stockCount));
  const soldOut = variant.stockCount <= 0;

  const selectVariant = (id: string) => {
    setVariantId(id);
    const v = p.variants.find((x) => x.id === id);
    if (v) setQty((q) => Math.max(1, Math.min(q, v.stockCount, MAX_QTY_PER_LINE)));
  };

  return (
    <div className="pdp">
      <div className="pdp-visual fade-in">
        <div className="arch-in" />
        <div className="plinth" />
        <CandleSvg look={lookOf(p)} style={{ transform: `scale(${meta.scale / 0.9})` }} />
        <span className="burn-badge" style={{ top: 20, left: 20 }}>
          <FlameIcon />
          {variant.burnTime} hr burn
        </span>
      </div>

      <div className="pdp-info fade-in" style={{ animationDelay: ".1s" }}>
        <div className="crumbs">
          <Link href="/">Home</Link> / <Link href="/shop">Shop</Link> /{" "}
          <Link href={`/shop?category=${p.category.slug}`}>{p.category.name}</Link>
        </div>
        <span className="eyebrow">{p.category.name} Collection</span>
        <h1>{p.name}</h1>
        <div className="rating-row">
          <span className="stars" aria-hidden="true">{stars(p.rating)}</span>
          <span>
            {p.rating} · {p.reviewCount} reviews
          </span>
        </div>
        <div className="pdp-price">
          <span className="price" aria-live="polite">{inr(variant.price * qty)}</span>
          <span className="tax-note">Shipping calculated at checkout</span>
        </div>
        <p className="pdp-desc">{p.description}</p>

        <div className="label-row">
          <span className="label">Jar Size</span>
          <span className="tax-note">
            {variant.label} · {variant.jarSize} · ~{variant.burnTime} hours
          </span>
        </div>
        <div className="sizes" role="radiogroup" aria-label="Jar size">
          {p.variants.map((v) => {
            const m = jarSizeMeta(v.label);
            const active = v.id === variant.id;
            return (
              <button
                key={v.id}
                type="button"
                className={`size-opt ${active ? "active" : ""}`}
                role="radio"
                aria-checked={active}
                onClick={() => selectVariant(v.id)}
                disabled={v.stockCount <= 0}
              >
                <div className="jar-ico">
                  <i style={{ width: m.bar[0], height: m.bar[1] }} />
                </div>
                <b>{v.label}</b>
                <span>
                  {v.jarSize} · {v.burnTime}h
                </span>
                <span style={{ color: "var(--color-ink)", fontWeight: 500, marginTop: 4 }}>
                  {v.stockCount > 0 ? inr(v.price) : "Sold out"}
                </span>
              </button>
            );
          })}
        </div>

        <div className="label" style={{ marginBottom: 12 }}>
          Quantity
        </div>
        <div className="buy-row">
          <QtyStepper value={qty} onChange={setQty} min={1} max={maxQty} size="md" />
          <button
            className="btn btn-outline"
            disabled={soldOut}
            onClick={() => addToBag(p, variant, qty, { openDrawer: true })}
          >
            Add to Bag
          </button>
          <button
            className="btn btn-primary"
            disabled={soldOut}
            onClick={() => {
              if (addToBag(p, variant, qty, { silent: true })) router.push("/checkout");
            }}
          >
            Buy Now
          </button>
        </div>
        {!soldOut && variant.stockCount <= 5 && (
          <p className="stock-note">Only {variant.stockCount} left in this size.</p>
        )}

        <div className="perks">
          <div className="perk">
            <TruckIcon />
            Free shipping over {inr(FREE_SHIPPING_THRESHOLD)}
          </div>
          <div className="perk">
            <GiftIcon width={20} height={20} />
            Complimentary gift box
          </div>
          <div className="perk">
            <ReturnIcon />
            7-day easy returns
          </div>
        </div>

        {children}
      </div>
    </div>
  );
}
