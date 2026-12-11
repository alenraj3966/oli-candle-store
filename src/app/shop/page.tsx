import type { Metadata } from "next";
import { Suspense } from "react";
import { ShopCatalog, ShopCatalogFallback } from "@/components/product/ShopCatalog";
import { getCategories, getProducts } from "@/lib/catalog";

export const metadata: Metadata = {
  title: "Shop Candles",
  description: "Browse Oli's hand-poured luxury candles across Sandal & Woody, Crimson Floral and Amber & Spiced.",
};

export default async function ShopPage() {
  const [products, categories] = await Promise.all([getProducts(), getCategories()]);
  return (
    <Suspense fallback={<ShopCatalogFallback />}>
      <ShopCatalog products={products} categories={categories} />
    </Suspense>
  );
}
