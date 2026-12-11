"use client";

import Link from "next/link";
import { CandleSvg } from "@/components/candle/CandleSvg";
import { QtyStepper } from "@/components/cart/QtyStepper";
import { inr } from "@/lib/format";
import { cartLineCap, useCartStore, type CartLine } from "@/store/cart";
import { useUIStore } from "@/store/ui";

type Props = {
  line: CartLine;
  /** "drawer"/"page" show the remove link; "summary" shows the qty bubble. */
  variant?: "drawer" | "page" | "summary";
  onNavigate?: () => void;
};

export function CartLineItem({ line, variant = "drawer", onNavigate }: Props) {
  const setQuantity = useCartStore((s) => s.setQuantity);
  const removeItem = useCartStore((s) => s.removeItem);
  const toast = useUIStore((s) => s.toast);

  const remove = () => {
    removeItem(line.variantId);
    toast(`${line.name} removed`);
  };

  return (
    <div className="line-item">
      <Link href={`/shop/${line.slug}`} className="li-thumb" onClick={onNavigate} aria-label={line.name}>
        <CandleSvg look={line.look} lit={false} />
        {variant === "summary" && <span className="q">{line.quantity}</span>}
      </Link>
      <div>
        <div className="li-name" style={variant === "summary" ? { fontSize: "1.05rem" } : undefined}>
          {line.name}
        </div>
        <div className="li-meta" style={variant === "summary" ? { margin: "2px 0 8px" } : undefined}>
          {line.variantLabel} · {line.jarSize}
          {variant !== "summary" && <> · {line.burnTime}h burn</>}
        </div>
        <QtyStepper
          value={line.quantity}
          max={cartLineCap(line)}
          onChange={(q) => (q <= 0 ? remove() : setQuantity(line.variantId, q))}
          label={`quantity of ${line.name}`}
        />
      </div>
      <div className="li-right">
        <span className="li-price">{inr(line.unitPrice * line.quantity)}</span>
        {variant !== "summary" && (
          <button className="remove" onClick={remove}>
            Remove
          </button>
        )}
      </div>
    </div>
  );
}
