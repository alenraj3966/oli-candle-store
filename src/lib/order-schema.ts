import { z } from "zod";
import { ENABLED_PAYMENT_METHODS, MAX_QTY_PER_LINE } from "@/lib/pricing";
import { INDIAN_STATES } from "@/lib/states";

const trimmed = (min: number, max: number, message: string) =>
  z.string().trim().min(min, message).max(max, "Too long");

/** Request body accepted by POST /api/orders. */
export const createOrderSchema = z
  .object({
    customer: z.object({
      name: trimmed(3, 120, "Please enter your full name"),
      email: z.string().trim().toLowerCase().pipe(z.email("Enter a valid email address")),
      phone: z
        .string()
        .transform((v) => v.replace(/\s/g, ""))
        .pipe(z.string().regex(/^[6-9]\d{9}$/, "Enter a valid 10-digit mobile number")),
    }),
    address: z.object({
      line1: trimmed(4, 200, "Please enter your house / flat details"),
      line2: z.string().trim().max(200, "Too long").optional().default(""),
      city: trimmed(2, 80, "Please enter your city"),
      state: z.enum(INDIAN_STATES, { error: "Please select your state" }),
      pincode: z.string().trim().regex(/^[1-9]\d{5}$/, "Enter a valid 6-digit PIN code"),
    }),
    items: z
      .array(
        z.object({
          variantId: z.string().min(1).max(64),
          quantity: z.number().int().min(1).max(MAX_QTY_PER_LINE),
          /** Price the shopper saw; used to detect price changes since adding to bag. */
          unitPrice: z.number().int().nonnegative().optional(),
        }),
      )
      .min(1, "Your bag is empty")
      .max(50, "Too many items"),
    paymentMethod: z.enum(["CARD", "UPI", "COD"]),
    payment: z
      .object({
        cardLast4: z.string().regex(/^\d{4}$/).optional(),
        cardBrand: z.string().max(20).optional(),
        upiId: z
          .string()
          .trim()
          .regex(/^[\w.-]{2,256}@[a-zA-Z]{2,64}$/, "Enter a valid UPI ID")
          .optional(),
      })
      .optional()
      .default({}),
    couponCode: z.string().trim().max(32).nullish(),
  })
  .superRefine((body, ctx) => {
    // CARD and COD remain valid enum values but are rejected while switched off.
    if (!ENABLED_PAYMENT_METHODS.includes(body.paymentMethod)) {
      ctx.addIssue({ code: "custom", path: ["paymentMethod"], message: "That payment method is not available right now" });
    }
    if (body.paymentMethod === "CARD" && !body.payment.cardLast4) {
      ctx.addIssue({ code: "custom", path: ["payment", "cardLast4"], message: "Card details are required" });
    }
    if (body.paymentMethod === "UPI" && !body.payment.upiId) {
      ctx.addIssue({ code: "custom", path: ["payment", "upiId"], message: "UPI ID is required" });
    }
  });

export type CreateOrderInput = z.infer<typeof createOrderSchema>;
