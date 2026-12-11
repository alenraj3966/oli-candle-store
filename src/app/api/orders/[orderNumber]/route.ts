import type { NextRequest } from "next/server";
import { jsonError, serverError } from "@/lib/api";
import { getOrderByNumber } from "@/lib/orders";

/** GET /api/orders/:orderNumber — order confirmation & receipt details. */
export async function GET(_request: NextRequest, ctx: RouteContext<"/api/orders/[orderNumber]">) {
  const { orderNumber } = await ctx.params;
  try {
    const order = await getOrderByNumber(orderNumber.toUpperCase());
    if (!order) return jsonError(404, "Order not found", "NOT_FOUND");
    return Response.json({ order }, { headers: { "Cache-Control": "private, no-store" } });
  } catch (err) {
    return serverError(err, `GET /api/orders/${orderNumber}`);
  }
}
