import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import type { Prisma } from "@/generated/prisma/client";
import { prisma } from "@/lib/prisma";
import type { CategoryDTO, ProductDTO } from "@/lib/types";

/** Cache tag for every catalogue read; expired after orders change stock. */
export const CATALOG_TAG = "products";

const productInclude = {
  category: { select: { id: true, name: true, slug: true } },
  variants: { orderBy: { priceAdjustment: "asc" } },
} satisfies Prisma.ProductInclude;

type ProductRow = Prisma.ProductGetPayload<{ include: typeof productInclude }>;

function toProductDTO(p: ProductRow): ProductDTO {
  return {
    id: p.id,
    name: p.name,
    slug: p.slug,
    description: p.description,
    price: p.price,
    burnTime: p.burnTime,
    weight: p.weight,
    topNotes: p.topNotes,
    heartNotes: p.heartNotes,
    baseNotes: p.baseNotes,
    imageUrl: p.imageUrl,
    isBestseller: p.isBestseller,
    inStock: p.inStock,
    shortNotes: p.shortNotes,
    jarColor: p.jarColor,
    waxColor: p.waxColor,
    rating: p.rating,
    reviewCount: p.reviewCount,
    createdAt: p.createdAt.toISOString(),
    category: p.category,
    variants: p.variants.map((v) => ({
      id: v.id,
      label: v.label,
      jarSize: v.jarSize,
      priceAdjustment: v.priceAdjustment,
      price: p.price + v.priceAdjustment,
      burnTime: v.burnTime,
      sku: v.sku,
      stockCount: v.stockCount,
    })),
  };
}

export type ProductFilters = { category?: string | null; bestseller?: boolean };

export async function getProducts(filters: ProductFilters = {}): Promise<ProductDTO[]> {
  "use cache";
  cacheLife("hours");
  cacheTag(CATALOG_TAG);

  const where: Prisma.ProductWhereInput = {};
  if (filters.category) where.category = { slug: filters.category };
  if (filters.bestseller) where.isBestseller = true;

  const rows = await prisma.product.findMany({
    where,
    include: productInclude,
    orderBy: [{ isBestseller: "desc" }, { reviewCount: "desc" }],
  });
  return rows.map(toProductDTO);
}

export async function getProductBySlug(slug: string): Promise<ProductDTO | null> {
  "use cache";
  cacheLife("hours");
  cacheTag(CATALOG_TAG);

  const row = await prisma.product.findUnique({ where: { slug }, include: productInclude });
  return row ? toProductDTO(row) : null;
}

export async function getCategories(): Promise<CategoryDTO[]> {
  "use cache";
  cacheLife("hours");
  cacheTag(CATALOG_TAG);

  const rows = await prisma.category.findMany({
    orderBy: { sortOrder: "asc" },
    include: { _count: { select: { products: true } } },
  });
  return rows.map((c) => ({
    id: c.id,
    name: c.name,
    slug: c.slug,
    blurb: c.blurb,
    gradient: c.gradient,
    productCount: c._count.products,
  }));
}

export async function getProductSlugs(): Promise<string[]> {
  "use cache";
  cacheLife("hours");
  cacheTag(CATALOG_TAG);

  const rows = await prisma.product.findMany({ select: { slug: true } });
  return rows.map((r) => r.slug);
}
