import type { NextRequest } from "next/server";
import { z } from "zod";
import { jsonError, serverError } from "@/lib/api";
import { getProducts } from "@/lib/catalog";

const querySchema = z.object({
  category: z
    .string()
    .trim()
    .toLowerCase()
    .regex(/^[a-z0-9-]{1,64}$/, "Invalid category slug")
    .optional(),
  bestseller: z.enum(["true", "false", "1", "0"]).optional(),
});

/** GET /api/products?category=woody&bestseller=true */
export async function GET(request: NextRequest) {
  const parsed = querySchema.safeParse(Object.fromEntries(request.nextUrl.searchParams));
  if (!parsed.success) {
    return jsonError(400, "Invalid query parameters", "INVALID_QUERY", z.flattenError(parsed.error).fieldErrors);
  }

  try {
    const { category, bestseller } = parsed.data;
    const products = await getProducts({
      category: category ?? null,
      bestseller: bestseller === "true" || bestseller === "1",
    });
    return Response.json({ products, count: products.length });
  } catch (err) {
    return serverError(err, "GET /api/products");
  }
}
