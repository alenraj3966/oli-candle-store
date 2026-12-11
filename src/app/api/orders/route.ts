import type { NextRequest } from "next/server";
import { revalidateTag } from "next/cache";
import { z } from "zod";
import { jsonError, serverError } from "@/lib/api";
import { CATALOG_TAG } from "@/lib/catalog";
import { createOrderSchema } from "@/lib/order-schema";
import { OrderError, createOrder } from "@/lib/orders";

/** POST /api/orders — validates the bag against live prices/stock and places the order. */
export async function POST(request: NextRequest) {
  if (!request.headers.get("content-type")?.includes("application/json")) {
    return jsonError(415, "Expected a JSON body", "UNSUPPORTED_MEDIA_TYPE");
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return jsonError(400, "Malformed JSON body", "INVALID_JSON");
  }

  const parsed = createOrderSchema.safeParse(body);
  if (!parsed.success) {
    return jsonError(422, "Please check the highlighted fields", "VALIDATION_ERROR", z.flattenError(parsed.error));
  }

  try {
    const order = await createOrder(parsed.data);
    // Stock changed — expire cached catalogue reads so availability stays accurate.
    revalidateTag(CATALOG_TAG, { expire: 0 });
    return Response.json(order, { status: 201, headers: { Location: `/api/orders/${order.orderNumber}` } });
  } catch (err) {
    if (err instanceof OrderError) return jsonError(err.status, err.message, err.code, err.details);
    return serverError(err, "POST /api/orders");
  }
}
