/** Shared SVG gradients referenced by every <CandleSvg />. Rendered once in the root layout. */
export function CandleDefs() {
  return (
    <svg width="0" height="0" style={{ position: "absolute" }} aria-hidden="true" focusable="false">
      <defs>
        <radialGradient id="glowG" cx="50%" cy="50%" r="50%">
          <stop offset="0" stopColor="#FFD48A" stopOpacity=".75" />
          <stop offset=".45" stopColor="#FFB24D" stopOpacity=".22" />
          <stop offset="1" stopColor="#FFB24D" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="shadeG" x1="0" x2="1">
          <stop offset="0" stopColor="#000" stopOpacity=".38" />
          <stop offset=".18" stopColor="#000" stopOpacity=".05" />
          <stop offset=".32" stopColor="#fff" stopOpacity=".22" />
          <stop offset=".45" stopColor="#fff" stopOpacity="0" />
          <stop offset=".85" stopColor="#000" stopOpacity=".12" />
          <stop offset="1" stopColor="#000" stopOpacity=".42" />
        </linearGradient>
        <linearGradient id="flameG" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#FFE7A8" />
          <stop offset=".55" stopColor="#FFB547" />
          <stop offset="1" stopColor="#E0662A" />
        </linearGradient>
        <linearGradient id="goldG" x1="0" x2="1">
          <stop offset="0" stopColor="#A57E2E" />
          <stop offset=".5" stopColor="#E9CF8C" />
          <stop offset="1" stopColor="#A57E2E" />
        </linearGradient>
      </defs>
    </svg>
  );
}
