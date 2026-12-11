"use client";

import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useMemo } from "react";
import { ProductCard } from "@/components/product/ProductCard";
import { plural } from "@/lib/format";
import type { CategoryDTO, ProductDTO } from "@/lib/types";

const SORTS = {
  featured: { label: "Featured", fn: (a: ProductDTO, b: ProductDTO) => Number(b.isBestseller) - Number(a.isBestseller) || b.reviewCount - a.reviewCount },
  low: { label: "Price: Low to High", fn: (a: ProductDTO, b: ProductDTO) => a.price - b.price },
  high: { label: "Price: High to Low", fn: (a: ProductDTO, b: ProductDTO) => b.price - a.price },
  burn: { label: "Longest Burn", fn: (a: ProductDTO, b: ProductDTO) => b.burnTime - a.burnTime },
  rating: { label: "Top Rated", fn: (a: ProductDTO, b: ProductDTO) => b.rating - a.rating },
} as const;
type SortKey = keyof typeof SORTS;

type Props = { products: ProductDTO[]; categories: CategoryDTO[] };

/** Reads ?category= and ?sort= from the URL — render inside <Suspense>. */
export function ShopCatalog({ products, categories }: Props) {
  const params = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();

  const categorySlug = params.get("category");
  const category = categories.find((c) => c.slug === categorySlug) ?? null;
  const sortParam = params.get("sort");
  const sort: SortKey = sortParam && sortParam in SORTS ? (sortParam as SortKey) : "featured";

  const list = useMemo(
    () => products.filter((p) => !category || p.category.slug === category.slug).sort(SORTS[sort].fn),
    [products, category, sort],
  );

  const hrefFor = (slug: string | null) => {
    const q = new URLSearchParams();
    if (slug) q.set("category", slug);
    if (sort !== "featured") q.set("sort", sort);
    const s = q.toString();
    return s ? `${pathname}?${s}` : pathname;
  };

  return (
    <>
      <section className="page-hero">
        <div className="wrap">
          <div className="crumbs">
            <Link href="/">Home</Link> / {category ? <Link href="/shop">Shop</Link> : "Shop"}
            {category && <> / {category.name}</>}
          </div>
          <h1>{category ? category.name : "The Collection"}</h1>
          <p>
            {category
              ? category.blurb
              : `${products.length} hand-poured candles across ${categories.length} scent families.`}
          </p>
        </div>
      </section>

      <div className="wrap" style={{ paddingBottom: 90 }}>
        <div className="toolbar">
          <div className="pills" role="tablist" aria-label="Scent family">
            <Link href={hrefFor(null)} scroll={false} className={`pill ${!category ? "active" : ""}`} role="tab" aria-selected={!category}>
              All<span className="count">{products.length}</span>
            </Link>
            {categories.map((c) => (
              <Link
                key={c.slug}
                href={hrefFor(c.slug)}
                scroll={false}
                className={`pill ${category?.slug === c.slug ? "active" : ""}`}
                role="tab"
                aria-selected={category?.slug === c.slug}
              >
                {c.name}
                <span className="count">{products.filter((p) => p.category.slug === c.slug).length}</span>
              </Link>
            ))}
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
            <span className="result-count">{plural(list.length, "candle")}</span>
            <select
              className="select"
              aria-label="Sort products"
              value={sort}
              onChange={(e) => {
                const q = new URLSearchParams(params.toString());
                if (e.target.value === "featured") q.delete("sort");
                else q.set("sort", e.target.value);
                const s = q.toString();
                router.replace(s ? `${pathname}?${s}` : pathname, { scroll: false });
              }}
            >
              {Object.entries(SORTS).map(([key, s]) => (
                <option key={key} value={key}>
                  {s.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        {list.length ? (
          <div className="grid cols-3">
            {list.map((p, i) => (
              <ProductCard key={`${category?.slug ?? "all"}-${p.id}`} product={p} index={i} showSizes />
            ))}
          </div>
        ) : (
          <div className="empty">
            <h3>No candles here yet</h3>
            <p>New pours are on their way.</p>
          </div>
        )}
      </div>
    </>
  );
}

export function ShopCatalogFallback() {
  return (
    <>
      <section className="page-hero">
        <div className="wrap">
          <div className="crumbs">Home / Shop</div>
          <h1>The Collection</h1>
          <p>&nbsp;</p>
        </div>
      </section>
      <div className="wrap" style={{ paddingBottom: 90 }}>
        <div className="toolbar">
          <div className="skeleton" style={{ height: 42, width: 420, maxWidth: "100%", borderRadius: 99 }} />
        </div>
        <div className="grid cols-3">
          {Array.from({ length: 6 }, (_, i) => (
            <div key={i} className="skeleton" style={{ aspectRatio: "1/1.6" }} />
          ))}
        </div>
      </div>
    </>
  );
}
