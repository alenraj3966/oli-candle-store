/**
 * Jar sizes offered for every candle.
 * Multipliers are used by the seed to derive variant prices/burn times from the
 * base (Classic) product; `scale` and `bar` drive the size-selector visuals.
 */
export type JarSizeMeta = {
  label: "Petite" | "Classic" | "Grand";
  jarSize: string;
  priceMultiplier: number;
  burnMultiplier: number;
  /** Visual scale of the candle illustration on the product page */
  scale: number;
  /** Width/height (px) of the little jar glyph in the size selector */
  bar: readonly [number, number];
  skuSuffix: string;
};

export const JAR_SIZES: readonly JarSizeMeta[] = [
  { label: "Petite", jarSize: "180 g", priceMultiplier: 0.62, burnMultiplier: 0.58, scale: 0.78, bar: [18, 22], skuSuffix: "P180" },
  { label: "Classic", jarSize: "320 g", priceMultiplier: 1, burnMultiplier: 1, scale: 0.9, bar: [22, 28], skuSuffix: "C320" },
  { label: "Grand", jarSize: "550 g", priceMultiplier: 1.55, burnMultiplier: 1.6, scale: 1, bar: [26, 34], skuSuffix: "G550" },
];

export const DEFAULT_SIZE_LABEL = "Classic";

export function jarSizeMeta(label: string): JarSizeMeta {
  return JAR_SIZES.find((s) => s.label === label) ?? JAR_SIZES[1];
}
