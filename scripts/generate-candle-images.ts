/**
 * Renders a standalone SVG for every product into public/images/candles/<slug>.svg
 * (the path stored in Product.imageUrl, used for Open Graph images).
 *
 *   npm run images:generate
 */
import "dotenv/config";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client";

const prisma = new PrismaClient({ adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL! }) });

const esc = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

function brightness(hex: string) {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  return (0.299 * r + 0.587 * g + 0.114 * b) / 255;
}

function candleSvg(p: { jarColor: string; waxColor: string; shortNotes: string; category: string }) {
  const dark = brightness(p.jarColor) < 0.55;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 250" width="800" height="1000">
  <defs>
    <radialGradient id="bgG" cx="50%" cy="35%" r="80%"><stop offset="0" stop-color="#FFF8EC"/><stop offset="1" stop-color="#F6EFE2"/></radialGradient>
    <radialGradient id="glowG" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#FFD48A" stop-opacity=".75"/><stop offset=".45" stop-color="#FFB24D" stop-opacity=".22"/><stop offset="1" stop-color="#FFB24D" stop-opacity="0"/></radialGradient>
    <linearGradient id="shadeG" x1="0" x2="1"><stop offset="0" stop-color="#000" stop-opacity=".38"/><stop offset=".18" stop-color="#000" stop-opacity=".05"/><stop offset=".32" stop-color="#fff" stop-opacity=".22"/><stop offset=".45" stop-color="#fff" stop-opacity="0"/><stop offset=".85" stop-color="#000" stop-opacity=".12"/><stop offset="1" stop-color="#000" stop-opacity=".42"/></linearGradient>
    <linearGradient id="flameG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFE7A8"/><stop offset=".55" stop-color="#FFB547"/><stop offset="1" stop-color="#E0662A"/></linearGradient>
    <linearGradient id="goldG" x1="0" x2="1"><stop offset="0" stop-color="#A57E2E"/><stop offset=".5" stop-color="#E9CF8C"/><stop offset="1" stop-color="#A57E2E"/></linearGradient>
  </defs>
  <rect width="200" height="250" fill="url(#bgG)"/>
  <ellipse cx="100" cy="52" rx="78" ry="62" fill="url(#glowG)"/>
  <ellipse cx="100" cy="236" rx="66" ry="7" fill="#2B1A14" opacity=".16"/>
  <rect x="44" y="76" width="112" height="158" rx="16" fill="${p.jarColor}"/>
  <rect x="44" y="76" width="112" height="158" rx="16" fill="url(#shadeG)"/>
  <ellipse cx="100" cy="92" rx="50" ry="9" fill="${p.waxColor}"/>
  <ellipse cx="100" cy="90" rx="50" ry="7" fill="#fff" opacity=".25"/>
  <rect x="44" y="76" width="112" height="10" rx="5" fill="url(#goldG)" opacity=".95"/>
  <path d="M100 26 C 90 44, 91 60, 100 67 C 109 60, 110 44, 100 26 Z" fill="url(#flameG)"/>
  <path d="M100 42 C 95 52, 96 60, 100 64 C 104 60, 105 52, 100 42 Z" fill="#FFF6D8"/>
  <path d="M100 66 Q 99 74 100 86" stroke="#2B1A14" stroke-width="2.2" fill="none" stroke-linecap="round"/>
  <rect x="60" y="130" width="80" height="66" rx="4" fill="#FDF9F2" stroke="#C59B43" stroke-width="1.2"/>
  <rect x="64" y="134" width="72" height="58" rx="2" fill="none" stroke="#C59B43" stroke-width=".5"/>
  <text x="100" y="155" text-anchor="middle" font-family="Cormorant Garamond, Georgia, serif" font-size="14" font-weight="600" letter-spacing="3" fill="#8B1E24">OLI</text>
  <line x1="84" y1="162" x2="116" y2="162" stroke="#C59B43" stroke-width=".8"/>
  <text x="100" y="177" text-anchor="middle" font-family="Jost, Arial, sans-serif" font-size="7.2" letter-spacing="1.2" fill="#7A6455">${esc(p.shortNotes.toUpperCase())}</text>
  <text x="100" y="187" text-anchor="middle" font-family="Jost, Arial, sans-serif" font-size="5.5" letter-spacing="1.5" fill="#C59B43">${esc(p.category.toUpperCase())}</text>
  <rect x="54" y="96" width="7" height="128" rx="3.5" fill="#fff" opacity="${dark ? 0.14 : 0.35}"/>
</svg>
`;
}

async function main() {
  const products = await prisma.product.findMany({ include: { category: { select: { slug: true } } } });
  for (const p of products) {
    if (!p.imageUrl.startsWith("/")) continue;
    const file = path.join(process.cwd(), "public", p.imageUrl);
    await mkdir(path.dirname(file), { recursive: true });
    await writeFile(file, candleSvg({ ...p, category: p.category.slug }), "utf8");
    console.log(`✓ ${p.imageUrl}`);
  }
}

main()
  .catch((e) => {
    console.error(e);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
