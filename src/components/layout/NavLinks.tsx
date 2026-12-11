"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";

const LINKS = [
  { href: "/", label: "Home", key: "home" },
  { href: "/shop", label: "Shop", key: "shop" },
  { href: "/shop?category=woody", label: "Collections", key: "collections" },
] as const;

function isActive(key: string, pathname: string | null, category: string | null) {
  if (key === "home") return pathname === "/";
  if (key === "shop") return pathname === "/shop" && !category;
  if (key === "collections") return pathname === "/shop" && !!category;
  return false;
}

function Links({ pathname, category }: { pathname: string | null; category: string | null }) {
  return (
    <nav className="nav-links" aria-label="Primary">
      {LINKS.map((l) => {
        const active = isActive(l.key, pathname, category);
        return (
          <Link key={l.key} href={l.href} className={active ? "active" : undefined} aria-current={active ? "page" : undefined}>
            {l.label}
          </Link>
        );
      })}
    </nav>
  );
}

/** Reads the URL, so it must be rendered inside <Suspense>. */
export function NavLinks() {
  const pathname = usePathname();
  const category = useSearchParams().get("category");
  return <Links pathname={pathname} category={category} />;
}

/** Prerendered fallback while the URL is unknown. */
export function NavLinksFallback() {
  return <Links pathname={null} category={null} />;
}
