/** Plain, serialisable shapes shared between server and client components. */

export type CategoryDTO = {
  id: string;
  name: string;
  slug: string;
  blurb: string;
  gradient: string;
  productCount: number;
};

export type VariantDTO = {
  id: string;
  label: string;
  jarSize: string;
  priceAdjustment: number;
  /** Final price in INR (product.price + priceAdjustment) */
  price: number;
  burnTime: number;
  sku: string;
  stockCount: number;
};

export type ProductDTO = {
  id: string;
  name: string;
  slug: string;
  description: string;
  price: number;
  burnTime: number;
  weight: string;
  topNotes: string[];
  heartNotes: string[];
  baseNotes: string[];
  imageUrl: string;
  isBestseller: boolean;
  inStock: boolean;
  shortNotes: string;
  jarColor: string;
  waxColor: string;
  rating: number;
  reviewCount: number;
  createdAt: string;
  category: { id: string; name: string; slug: string };
  variants: VariantDTO[];
};

/** The subset of a product needed to draw its candle illustration. */
export type CandleLook = Pick<ProductDTO, "jarColor" | "waxColor" | "shortNotes"> & {
  categorySlug: string;
};

export type OrderItemDTO = {
  id: string;
  productId: string;
  productSlug: string;
  productName: string;
  variantId: string;
  variantName: string;
  quantity: number;
  unitPrice: number;
  look: CandleLook;
};

export type OrderDTO = {
  orderNumber: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  shippingAddress: string;
  city: string;
  state: string;
  pincode: string;
  subtotal: number;
  discountAmount: number;
  couponCode: string | null;
  shippingFee: number;
  codFee: number;
  totalAmount: number;
  paymentMethod: "CARD" | "UPI" | "COD";
  paymentStatus: "PENDING" | "PAID" | "FAILED";
  paymentRef: string | null;
  transactionId: string | null;
  orderStatus: "PROCESSING" | "SHIPPED" | "DELIVERED";
  createdAt: string;
  items: OrderItemDTO[];
};

export type ApiError = { error: string; code?: string; details?: unknown };
