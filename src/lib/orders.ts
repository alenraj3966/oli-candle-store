import "server-only";
import { randomBytes, randomInt } from "node:crypto";
import { Prisma } from "@/generated/prisma/client";
import { prisma } from "@/lib/prisma";
import type { CreateOrderInput } from "@/lib/order-schema";
import { COD_LIMIT, MAX_QTY_PER_LINE, computeTotals, normalizeCoupon } from "@/lib/pricing";
import { inr } from "@/lib/format";
import type { OrderDTO } from "@/lib/types";

/** A business-rule failure that maps directly to an HTTP response. */
export class OrderError extends Error {
  constructor(
    message: string,
    public readonly status: number,
    public readonly code: string,
    public readonly details?: unknown,
  ) {
    super(message);
    this.name = "OrderError";
  }
}

const ORDER_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
// Accepts the legacy "SJ" prefix so links to orders placed before the rebrand keep working.
export const ORDER_NUMBER_PATTERN = /^(OL|SJ)\d{2}-[A-Z2-9]{8}$/;

/** e.g. OL26-7KQ4M2XP — long enough to be unguessable, short enough to read aloud. */
function generateOrderNumber(now = new Date()) {
  let code = "";
  for (let i = 0; i < 8; i++) code += ORDER_ALPHABET[randomInt(ORDER_ALPHABET.length)];
  return `OL${String(now.getFullYear()).slice(2)}-${code}`;
}

const generateTransactionId = () => "TXN" + randomBytes(6).toString("hex").toUpperCase();

function isUniqueViolation(err: unknown, field: string) {
  if (!(err instanceof Prisma.PrismaClientKnownRequestError) || err.code !== "P2002") return false;
  const target = (err.meta as { target?: unknown } | undefined)?.target;
  // Older engines report the column list; driver adapters may only report the constraint.
  return target === undefined || JSON.stringify(target).includes(field);
}

export async function createOrder(input: CreateOrderInput) {
  // Merge duplicate lines for the same jar.
  const lines = new Map<string, { quantity: number; unitPrice?: number }>();
  for (const item of input.items) {
    const existing = lines.get(item.variantId);
    if (existing) existing.quantity += item.quantity;
    else lines.set(item.variantId, { quantity: item.quantity, unitPrice: item.unitPrice });
  }
  for (const [variantId, line] of lines) {
    if (line.quantity > MAX_QTY_PER_LINE) {
      throw new OrderError(`You can order at most ${MAX_QTY_PER_LINE} of each jar.`, 422, "QUANTITY_LIMIT", { variantId });
    }
  }

  const couponCode = input.couponCode ? normalizeCoupon(input.couponCode) : null;
  if (input.couponCode && !couponCode) {
    throw new OrderError("That gift code isn’t valid.", 422, "INVALID_COUPON");
  }

  for (let attempt = 0; attempt < 5; attempt++) {
    const orderNumber = generateOrderNumber();
    try {
      return await prisma.$transaction(
        async (tx) => {
          const variantIds = [...lines.keys()];
          const variants = await tx.productVariant.findMany({
            where: { id: { in: variantIds } },
            include: { product: { select: { id: true, name: true, price: true } } },
          });
          const byId = new Map(variants.map((v) => [v.id, v]));

          const missing = variantIds.filter((id) => !byId.has(id));
          if (missing.length) {
            throw new OrderError("Some items in your bag are no longer available.", 422, "ITEM_UNAVAILABLE", { variantIds: missing });
          }

          // Validate against live database prices.
          const priced = variantIds.map((id) => {
            const v = byId.get(id)!;
            const line = lines.get(id)!;
            return { variant: v, quantity: line.quantity, claimed: line.unitPrice, unitPrice: v.product.price + v.priceAdjustment };
          });
          const changed = priced.filter((l) => l.claimed !== undefined && l.claimed !== l.unitPrice);
          if (changed.length) {
            throw new OrderError("Prices changed since you added these candles. Please review your bag.", 409, "PRICE_CHANGED", {
              items: changed.map((l) => ({ variantId: l.variant.id, unitPrice: l.unitPrice })),
            });
          }

          const totals = computeTotals(priced, { couponCode, paymentMethod: input.paymentMethod });
          if (input.paymentMethod === "COD" && totals.total > COD_LIMIT) {
            throw new OrderError(`Cash on Delivery is available up to ${inr(COD_LIMIT)}.`, 422, "COD_LIMIT");
          }

          // Atomically decrement stock; the conditional update fails if stock ran out concurrently.
          for (const l of priced) {
            const res = await tx.productVariant.updateMany({
              where: { id: l.variant.id, stockCount: { gte: l.quantity } },
              data: { stockCount: { decrement: l.quantity } },
            });
            if (res.count !== 1) {
              throw new OrderError(
                `Only ${l.variant.stockCount} of ${l.variant.product.name} (${l.variant.label}) left in stock.`,
                409,
                "OUT_OF_STOCK",
                { variantId: l.variant.id, available: l.variant.stockCount },
              );
            }
          }

          const { customer, address, payment, paymentMethod } = input;
          const paymentRef =
            paymentMethod === "CARD"
              ? `${payment.cardBrand || "Card"} ending ${payment.cardLast4}`
              : paymentMethod === "UPI"
                ? payment.upiId!
                : null;

          const order = await tx.order.create({
            data: {
              orderNumber,
              customerName: customer.name,
              customerEmail: customer.email,
              customerPhone: customer.phone,
              shippingAddress: [address.line1, address.line2].filter(Boolean).join(", "),
              city: address.city,
              state: address.state,
              pincode: address.pincode,
              subtotal: totals.subtotal,
              discountAmount: totals.discount,
              couponCode,
              shippingFee: totals.shipping,
              codFee: totals.codFee,
              totalAmount: totals.total,
              paymentMethod,
              // Card/UPI are captured by the (simulated) gateway at checkout; COD is collected on delivery.
              paymentStatus: paymentMethod === "COD" ? "PENDING" : "PAID",
              paymentRef,
              transactionId: paymentMethod === "COD" ? null : generateTransactionId(),
              items: {
                create: priced.map((l) => ({
                  productId: l.variant.productId,
                  variantId: l.variant.id,
                  quantity: l.quantity,
                  unitPrice: l.unitPrice,
                  productName: l.variant.product.name,
                  variantName: `${l.variant.label} · ${l.variant.jarSize}`,
                })),
              },
            },
            select: { orderNumber: true, totalAmount: true },
          });

          // Mark products sold out when every jar size has hit zero.
          const productIds = [...new Set(priced.map((l) => l.variant.productId))];
          await tx.product.updateMany({
            where: { id: { in: productIds }, variants: { none: { stockCount: { gt: 0 } } } },
            data: { inStock: false },
          });

          return order;
        },
        { maxWait: 5000, timeout: 15000 },
      );
    } catch (err) {
      if (isUniqueViolation(err, "orderNumber")) continue; // vanishingly rare collision — retry
      throw err;
    }
  }
  throw new OrderError("Could not allocate an order number. Please try again.", 503, "ORDER_NUMBER_EXHAUSTED");
}

export async function getOrderByNumber(orderNumber: string): Promise<OrderDTO | null> {
  if (!ORDER_NUMBER_PATTERN.test(orderNumber)) return null;

  const order = await prisma.order.findUnique({
    where: { orderNumber },
    include: {
      items: {
        orderBy: { id: "asc" },
        include: {
          product: {
            select: { slug: true, jarColor: true, waxColor: true, shortNotes: true, category: { select: { slug: true } } },
          },
        },
      },
    },
  });
  if (!order) return null;

  return {
    orderNumber: order.orderNumber,
    customerName: order.customerName,
    customerEmail: order.customerEmail,
    customerPhone: order.customerPhone,
    shippingAddress: order.shippingAddress,
    city: order.city,
    state: order.state,
    pincode: order.pincode,
    subtotal: order.subtotal,
    discountAmount: order.discountAmount,
    couponCode: order.couponCode,
    shippingFee: order.shippingFee,
    codFee: order.codFee,
    totalAmount: order.totalAmount,
    paymentMethod: order.paymentMethod,
    paymentStatus: order.paymentStatus,
    paymentRef: order.paymentRef,
    transactionId: order.transactionId,
    orderStatus: order.orderStatus,
    createdAt: order.createdAt.toISOString(),
    items: order.items.map((i) => ({
      id: i.id,
      productId: i.productId,
      productSlug: i.product.slug,
      productName: i.productName,
      variantId: i.variantId,
      variantName: i.variantName,
      quantity: i.quantity,
      unitPrice: i.unitPrice,
      look: {
        jarColor: i.product.jarColor,
        waxColor: i.product.waxColor,
        shortNotes: i.product.shortNotes,
        categorySlug: i.product.category.slug,
      },
    })),
  };
}
