/** Client-side checkout validation (mirrors the server's zod schema, with friendlier messages). */

export const luhn = (n: string) => {
  let sum = 0;
  let dbl = false;
  for (let i = n.length - 1; i >= 0; i--) {
    let x = Number(n[i]);
    if (dbl) {
      x *= 2;
      if (x > 9) x -= 9;
    }
    sum += x;
    dbl = !dbl;
  }
  return sum % 10 === 0;
};

export function cardBrand(digits: string) {
  if (/^4/.test(digits)) return "Visa";
  if (/^(5[1-5]|2[2-7])/.test(digits)) return "Mastercard";
  if (/^(60|65|81|82|508)/.test(digits)) return "RuPay";
  if (/^3[47]/.test(digits)) return "Amex";
  return "Card";
}

type Rule = (v: string) => true | string;

export const rules = {
  name: (v) => v.trim().length >= 3 || "Please enter your full name",
  phone: (v) => /^[6-9]\d{9}$/.test(v.replace(/\s/g, "")) || "Enter a valid 10-digit mobile number",
  email: (v) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()) || "Enter a valid email address",
  line1: (v) => v.trim().length >= 4 || "Please enter your house / flat details",
  line2: () => true,
  city: (v) => v.trim().length >= 2 || "Please enter your city",
  pin: (v) => /^[1-9]\d{5}$/.test(v.trim()) || "Enter a valid 6-digit PIN code",
  state: (v) => !!v || "Please select your state",
  cnum: (v) => {
    const n = v.replace(/\s/g, "");
    return (n.length >= 13 && luhn(n)) || "Enter a valid card number";
  },
  cname: (v) => v.trim().length >= 3 || "Enter the name on your card",
  cexp: (v) => {
    const m = /^(0[1-9]|1[0-2])\/(\d{2})$/.exec(v);
    if (!m) return "Use MM/YY format";
    const exp = new Date(2000 + Number(m[2]), Number(m[1]), 0, 23, 59);
    return exp >= new Date() || "This card has expired";
  },
  ccvv: (v) => /^\d{3,4}$/.test(v) || "Enter a 3 or 4-digit CVV",
  upi: (v) => /^[\w.-]{2,256}@[a-zA-Z]{2,64}$/.test(v.trim()) || "Enter a valid UPI ID, e.g. name@okaxis",
} satisfies Record<string, Rule>;

export type FieldKey = keyof typeof rules;

export function check(key: FieldKey, value: string): string | null {
  const res = rules[key](value);
  return res === true ? null : res;
}
