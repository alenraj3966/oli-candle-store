"use client";

import Link from "next/link";
import { useState } from "react";
import { CandleSvg, lookOf } from "@/components/candle/CandleSvg";
import { FlameIcon, PlusIcon } from "@/components/icons";
import { useAddToBag } from "@/components/product/useAddToBag";
import { inr } from "@/lib/format";
import { DEFAULT_SIZE_LABEL } from "@/lib/sizes";
import type { ProductDTO } from "@/lib/types";

type Props = {
  product: ProductDTO;
  index?: number;
  /** Show the jar-size selector (shop grid). Otherwise shows "from" pricing like the home page. */
  showSizes?: boolean;
};

export function ProductCard({ product: p, index = 0, showSizes = false }: Props) {
  const addToBag = useAddToBag();
  const defaultVariant =
    p.variants.find((v) => v.label === DEFAULT_SIZE_LABEL && v.stockCount > 0) ??
    p.variants.find((v) => v.stockCount > 0) ??
    p.variants[0];
  const [variantId, setVariantId] = useState(defaultVariant?.id);
  const selected = p.variants.find((v) => v.id === variantId) ?? defaultVariant;
  const fromPrice = Math.min(...p.variants.map((v) => v.price));
  const soldOut = !p.inStock || !selected || selected.stockCount <= 0;

  return (
    <article className="card fade-in" style={{ animationDelay: `${index * 60}ms` }}>
      <Link href={`/shop/${p.slug}`} className="card-media" aria-label={p.name}>
        <CandleSvg look={lookOf(p)} />
        <span className="burn-badge">
          <FlameIcon />
          {(showSizes ? selected?.burnTime : defaultVariant?.burnTime) ?? p.burnTime} hr burn
        </span>
        {p.isBestseller && <span className="best-tag">Bestseller</span>}
        {!p.inStock && <span className="soldout-tag">Sold out</span>}
      </Link>
      <div className="card-body">
        <span className="card-cat">{p.category.name}</span>
        <h3>
          <Link href={`/shop/${p.slug}`}>{p.name}</Link>
        </h3>
        <p className="card-notes">
          {p.topNotes[0]} · {p.heartNotes[0]} · {p.baseNotes[0]}
        </p>

        {showSizes && (
          <div className="size-chips" role="radiogroup" aria-label={`Jar size for ${p.name}`}>
            {p.variants.map((v) => (
              <button
                key={v.id}
                type="button"
                role="radio"
                aria-checked={v.id === selected?.id}
                className={`size-chip ${v.id === selected?.id ? "active" : ""}`}
                onClick={() => setVariantId(v.id)}
                disabled={v.stockCount <= 0}
                title={`${v.label} · ${v.jarSize} · ${inr(v.price)}`}
              >
                {v.label}
              </button>
            ))}
          </div>
        )}

        <div className="card-foot">
          {showSizes && selected ? (
            <span className="price">
              <small>{selected.jarSize}</small>
              {inr(selected.price)}
            </span>
          ) : (
            <span className="price">
              <small>from</small>
              {inr(fromPrice)}
            </span>
          )}
          <button
            className="quick-add"
            onClick={() => selected && addToBag(p, selected)}
            disabled={soldOut}
            aria-label={`Add ${p.name} (${selected?.label ?? ""}) to bag`}
          >
            <PlusIcon />
          </button>
        </div>
      </div>
    </article>
  );
}
