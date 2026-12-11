export const inr = (n: number) => "₹" + Math.round(n).toLocaleString("en-IN");

export const stars = (rating: number) => {
  const r = Math.max(0, Math.min(5, Math.round(rating)));
  return "★".repeat(r) + "☆".repeat(5 - r);
};

export const formatDate = (d: Date | string) =>
  new Date(d).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric", timeZone: "Asia/Kolkata" });

export const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? "" : "s"}`;
