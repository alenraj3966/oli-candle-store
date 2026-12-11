import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ProductCard } from "@/components/product/ProductCard";
import { ProductDetail } from "@/components/product/ProductDetail";
import { ProductAccordion, ScentPyramid } from "@/components/product/ScentPyramid";
import { getProductBySlug, getProductSlugs, getProducts } from "@/lib/catalog";

export async function generateStaticParams() {
  const slugs = await getProductSlugs();
  return slugs.map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: PageProps<"/shop/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) return { title: "Candle not found" };
  return {
    title: product.name,
    description: product.description,
    openGraph: { title: `${product.name} — Oli`, description: product.description, images: [product.imageUrl] },
  };
}

async function ProductContent({ slug }: { slug: string }) {
  const [product, all] = await Promise.all([getProductBySlug(slug), getProducts()]);
  if (!product) notFound();

  const related = [
    ...all.filter((x) => x.category.slug === product.category.slug && x.id !== product.id),
    ...all.filter((x) => x.category.slug !== product.category.slug),
  ].slice(0, 3);

  return (
    <div className="wrap">
      <ProductDetail product={product}>
        <ScentPyramid top={product.topNotes} heart={product.heartNotes} base={product.baseNotes} />
        <ProductAccordion />
      </ProductDetail>
      <div style={{ paddingBottom: 90 }}>
        <div className="section-head" style={{ marginBottom: 36 }}>
          <span className="eyebrow">Pairs Beautifully With</span>
          <h2>You May Also Love</h2>
        </div>
        <div className="grid cols-3">
          {related.map((p, i) => (
            <ProductCard key={p.id} product={p} index={i} />
          ))}
        </div>
      </div>
    </div>
  );
}

function ProductSkeleton() {
  return (
    <div className="wrap">
      <div className="pdp">
        <div className="skeleton" style={{ aspectRatio: "1/1.08", borderRadius: 22 }} />
        <div style={{ display: "grid", gap: 18, alignContent: "start" }}>
          <div className="skeleton" style={{ height: 18, width: "40%" }} />
          <div className="skeleton" style={{ height: 56, width: "80%" }} />
          <div className="skeleton" style={{ height: 34, width: "30%" }} />
          <div className="skeleton" style={{ height: 96 }} />
          <div className="skeleton" style={{ height: 110 }} />
        </div>
      </div>
    </div>
  );
}

export default async function ProductPage({ params }: PageProps<"/shop/[slug]">) {
  const { slug } = await params;
  // Check existence before the Suspense boundary so unknown slugs get a real 404 status.
  if (!(await getProductBySlug(slug))) notFound();
  return (
    <Suspense fallback={<ProductSkeleton />}>
      <ProductContent slug={slug} />
    </Suspense>
  );
}
