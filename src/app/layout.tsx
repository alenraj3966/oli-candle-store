import type { Metadata, Viewport } from "next";
import { Cormorant_Garamond, Jost } from "next/font/google";
import { CandleDefs } from "@/components/candle/CandleDefs";
import { CartDrawer } from "@/components/cart/CartDrawer";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { StoreHydrator } from "@/components/layout/StoreHydrator";
import { Toasts } from "@/components/layout/Toasts";
import { inr } from "@/lib/format";
import { FREE_SHIPPING_THRESHOLD } from "@/lib/pricing";
import "./globals.css";

const cormorant = Cormorant_Garamond({
  variable: "--font-cormorant",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  style: ["normal", "italic"],
  display: "swap",
});

const jost = Jost({
  variable: "--font-jost",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600"],
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"),
  title: {
    default: "Oli — Luxury Hand-Poured Candles",
    template: "%s — Oli",
  },
  description:
    "Small-batch candles, hand-poured — rare Indian botanicals, natural soy & coconut wax and cotton wicks.",
};

export const viewport: Viewport = {
  themeColor: "#631216",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en-IN" className={`${cormorant.variable} ${jost.variable}`}>
      <body>
        <CandleDefs />
        <div className="announce">
          Complimentary shipping above {inr(FREE_SHIPPING_THRESHOLD)} &nbsp;·&nbsp; Hand-poured &nbsp;·&nbsp; 100%
          natural wax
        </div>
        <SiteHeader />
        <main id="main">{children}</main>
        <SiteFooter />
        <CartDrawer />
        <Toasts />
        <StoreHydrator />
      </body>
    </html>
  );
}
