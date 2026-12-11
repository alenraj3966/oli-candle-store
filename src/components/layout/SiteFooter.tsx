import Link from "next/link";
import { NewsletterForm } from "@/components/layout/NewsletterForm";

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="wrap">
        <div className="foot-grid">
          <div>
            <div className="logo">
              <b>OLI</b>
              <small>Maison de Bougies</small>
            </div>
            <p style={{ marginTop: 18, maxWidth: 280, fontWeight: 300 }}>
              Oli — candles hand-poured in small batches, made to slow the evening down.
            </p>
          </div>
          <div>
            <h4>Shop</h4>
            <ul>
              <li><Link href="/shop">All Candles</Link></li>
              <li><Link href="/shop?category=woody">Sandal &amp; Woody</Link></li>
              <li><Link href="/shop?category=floral">Crimson Floral</Link></li>
              <li><Link href="/shop?category=spiced">Amber &amp; Spiced</Link></li>
            </ul>
          </div>
          <div>
            <h4>Care</h4>
            <ul>
              <li><Link href="/shop">Candle Care</Link></li>
              <li><Link href="/shop">Shipping &amp; Returns</Link></li>
              <li><Link href="/shop">Corporate Gifting</Link></li>
              <li><Link href="/cart">Your Bag</Link></li>
            </ul>
          </div>
          <div>
            <h4>The Dusk Letter</h4>
            <p style={{ fontWeight: 300 }}>New pours, seasonal blends and private sales.</p>
            <NewsletterForm />
          </div>
        </div>
        <div className="foot-bottom">
          <span>© 2026 Oli Maison de Bougies. All rights reserved.</span>
          <span>Hand-poured · Prices in INR</span>
        </div>
      </div>
    </footer>
  );
}
