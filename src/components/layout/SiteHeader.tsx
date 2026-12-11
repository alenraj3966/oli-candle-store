"use client";

import Link from "next/link";
import { Suspense, useState } from "react";
import { BagIcon, MenuIcon, SearchIcon } from "@/components/icons";
import { NavLinks, NavLinksFallback } from "@/components/layout/NavLinks";
import { useCartHydrated, useCartStore } from "@/store/cart";
import { useUIStore } from "@/store/ui";

function CartButton() {
  const hydrated = useCartHydrated();
  const count = useCartStore((s) => s.lines.reduce((n, l) => n + l.quantity, 0));
  const bumpKey = useUIStore((s) => s.bumpKey);
  const openCart = useUIStore((s) => s.openCart);
  const shown = hydrated ? count : 0;

  return (
    <button className="icon-btn" onClick={openCart} aria-label={`Open bag${shown ? `, ${shown} items` : ""}`}>
      <BagIcon />
      {shown > 0 && (
        // Re-keying replays the bump animation each time something is added.
        <span key={bumpKey} className={`badge ${bumpKey ? "bump" : ""}`}>
          {shown}
        </span>
      )}
    </button>
  );
}

const MOBILE_LINKS = [
  { href: "/", label: "Home" },
  { href: "/shop", label: "Shop All" },
  { href: "/shop?category=woody", label: "Sandal & Woody" },
  { href: "/shop?category=floral", label: "Crimson Floral" },
  { href: "/shop?category=spiced", label: "Amber & Spiced" },
];

export function SiteHeader() {
  const [menuOpen, setMenuOpen] = useState(false);
  const close = () => setMenuOpen(false);

  return (
    <header className="site-header">
      <div className="wrap nav">
        <Suspense fallback={<NavLinksFallback />}>
          <NavLinks />
        </Suspense>
        <button
          className="icon-btn menu-btn"
          onClick={() => setMenuOpen((o) => !o)}
          aria-label={menuOpen ? "Close menu" : "Open menu"}
          aria-expanded={menuOpen}
          aria-controls="mobileNav"
        >
          <MenuIcon />
        </button>
        <Link href="/" className="logo" aria-label="Oli home" onClick={close}>
          <b>OLI</b>
          <small>Maison de Bougies</small>
        </Link>
        <div className="nav-actions">
          <Link href="/shop" className="icon-btn" aria-label="Browse shop">
            <SearchIcon />
          </Link>
          <CartButton />
        </div>
      </div>
      <nav className={`mobile-nav ${menuOpen ? "open" : ""}`} id="mobileNav" aria-label="Mobile">
        {MOBILE_LINKS.map((l) => (
          <Link key={l.href} href={l.href} onClick={close} tabIndex={menuOpen ? 0 : -1}>
            {l.label}
          </Link>
        ))}
      </nav>
    </header>
  );
}
