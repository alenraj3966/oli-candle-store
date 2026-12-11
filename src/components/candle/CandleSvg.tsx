import type { CSSProperties } from "react";
import type { CandleLook } from "@/lib/types";

/** Perceived brightness 0–1, used to pick the jar highlight strength. */
function brightness(hex: string) {
  const m = /^#?([\da-f]{2})([\da-f]{2})([\da-f]{2})$/i.exec(hex);
  if (!m) return 0;
  const [r, g, b] = m.slice(1).map((h) => parseInt(h, 16));
  return (0.299 * r + 0.587 * g + 0.114 * b) / 255;
}

type Props = {
  look: CandleLook;
  lit?: boolean;
  className?: string;
  style?: CSSProperties;
};

/** Hand-drawn luxury candle jar, ported from the Oli design. */
export function CandleSvg({ look, lit = true, className = "", style }: Props) {
  const darkJar = brightness(look.jarColor) < 0.55;
  return (
    <svg viewBox="0 0 200 250" className={`candle-svg ${className}`} style={style} aria-hidden="true" focusable="false">
      {lit && <ellipse className="glow" cx="100" cy="52" rx="78" ry="62" fill="url(#glowG)" />}
      <ellipse cx="100" cy="236" rx="66" ry="7" fill="#2B1A14" opacity=".16" />
      <rect x="44" y="76" width="112" height="158" rx="16" fill={look.jarColor} />
      <rect x="44" y="76" width="112" height="158" rx="16" fill="url(#shadeG)" />
      <ellipse cx="100" cy="92" rx="50" ry="9" fill={look.waxColor} />
      <ellipse cx="100" cy="90" rx="50" ry="7" fill="#fff" opacity=".25" />
      <rect x="44" y="76" width="112" height="10" rx="5" fill="url(#goldG)" opacity=".95" />
      {lit && (
        <g className="flame">
          <path d="M100 26 C 90 44, 91 60, 100 67 C 109 60, 110 44, 100 26 Z" fill="url(#flameG)" />
          <path d="M100 42 C 95 52, 96 60, 100 64 C 104 60, 105 52, 100 42 Z" fill="#FFF6D8" />
        </g>
      )}
      <path d="M100 66 Q 99 74 100 86" stroke="#2B1A14" strokeWidth="2.2" fill="none" strokeLinecap="round" />
      <rect x="60" y="130" width="80" height="66" rx="4" fill="#FDF9F2" stroke="#C59B43" strokeWidth="1.2" />
      <rect x="64" y="134" width="72" height="58" rx="2" fill="none" stroke="#C59B43" strokeWidth=".5" />
      <text x="100" y="155" textAnchor="middle" className="svg-serif" fontSize="14" fontWeight="600" letterSpacing="3" fill="#8B1E24">
        OLI
      </text>
      <line x1="84" y1="162" x2="116" y2="162" stroke="#C59B43" strokeWidth=".8" />
      <text x="100" y="177" textAnchor="middle" className="svg-sans" fontSize="7.2" letterSpacing="1.2" fill="#7A6455">
        {look.shortNotes.toUpperCase()}
      </text>
      <text x="100" y="187" textAnchor="middle" className="svg-sans" fontSize="5.5" letterSpacing="1.5" fill="#C59B43">
        {look.categorySlug.toUpperCase()}
      </text>
      <rect x="54" y="96" width="7" height="128" rx="3.5" fill="#fff" opacity={darkJar ? 0.14 : 0.35} />
    </svg>
  );
}

export function lookOf(p: { jarColor: string; waxColor: string; shortNotes: string; category: { slug: string } }): CandleLook {
  return { jarColor: p.jarColor, waxColor: p.waxColor, shortNotes: p.shortNotes, categorySlug: p.category.slug };
}
