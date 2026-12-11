"use client";

import { useCallback } from "react";
import { lookOf } from "@/components/candle/CandleSvg";
import type { ProductDTO, VariantDTO } from "@/lib/types";
import { cartLineCap, useCartStore } from "@/store/cart";
import { useUIStore } from "@/store/ui";

type Options = { openDrawer?: boolean; silent?: boolean };

/** Adds a jar to the bag with the design's toast / badge-bump / drawer behaviour. */
export function useAddToBag() {
  const addItem = useCartStore((s) => s.addItem);
  const { bump, toast, openCart } = useUIStore.getState();

  return useCallback(
    (product: ProductDTO, variant: VariantDTO, quantity = 1, opts: Options = {}) => {
      const existing = useCartStore.getState().lines.find((l) => l.variantId === variant.id);
      const cap = cartLineCap({ maxQuantity: variant.stockCount });
      if (variant.stockCount <= 0) {
        toast(`${product.name} (${variant.label}) is sold out`);
        return false;
      }
      if (existing && existing.quantity >= cap) {
        toast(`You already have the maximum of ${product.name} (${variant.label}) in your bag`);
        return false;
      }

      addItem(
        {
          variantId: variant.id,
          productId: product.id,
          slug: product.slug,
          name: product.name,
          variantLabel: variant.label,
          jarSize: variant.jarSize,
          burnTime: variant.burnTime,
          unitPrice: variant.price,
          maxQuantity: variant.stockCount,
          look: lookOf(product),
        },
        quantity,
      );
      bump();
      if (opts.openDrawer) openCart();
      else if (!opts.silent) {
        toast(
          <>
            <b>{product.name}</b> ({variant.label}) added
          </>,
          { label: "View bag", onClick: openCart },
        );
      }
      return true;
    },
    [addItem, bump, toast, openCart],
  );
}
