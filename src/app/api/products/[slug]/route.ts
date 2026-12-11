import type { NextRequest } from "next/server";
import { jsonError, serverError } from "@/lib/api";
import { getProductBySlug } from "@/lib/catalog";

/** GET /api/products/:slug — full detail including the scent pyramid and jar sizes. */
export async function GET(_request: NextRequest, ctx: RouteContext<"/api/products/[slug]">) {
  const { slug } = await ctx.params;
  if (!/^[a-z0-9-]{1,96}$/.test(slug)) {
    return jsonError(400, "Invalid product slug", "INVALID_SLUG");
  }

  try {
    const product = await getProductBySlug(slug);
    if (!product) return jsonError(404, "Candle not found", "NOT_FOUND");

    return Response.json({
      product,
      scentPyramid: {
        top: { notes: product.topNotes, description: "First 15 minutes" },
        heart: { notes: product.heartNotes, description: "The soul of the scent" },
        base: { notes: product.baseNotes, description: "Lingers for hours" },
      },
    });
  } catch (err) {
    return serverError(err, `GET /api/products/${slug}`);
  }
}
