type Props = { top: string[]; heart: string[]; base: string[] };

export function ScentPyramid({ top, heart, base }: Props) {
  return (
    <div className="pyramid-wrap">
      <div className="gold-rule">
        <span className="eyebrow">Olfactory Profile</span>
      </div>
      <h3>The Scent Pyramid</h3>
      <div className="pyramid">
        <div className="tier top">
          <span className="t-label">Top</span>
          <span className="t-notes">{top.join(" · ")}</span>
          <small>First 15 minutes</small>
        </div>
        <div className="tier heart">
          <span className="t-label">Heart</span>
          <span className="t-notes">{heart.join(" · ")}</span>
          <small>The soul of the scent</small>
        </div>
        <div className="tier base">
          <span className="t-label">Base</span>
          <span className="t-notes">{base.join(" · ")}</span>
          <small>Lingers for hours</small>
        </div>
      </div>
    </div>
  );
}

export function ProductAccordion() {
  return (
    <div className="accordion">
      <details open>
        <summary>Ingredients &amp; Craft</summary>
        <p>
          Natural soy &amp; coconut wax blend, IFRA-compliant fine fragrance oils with essential oils, lead-free unbleached
          cotton wick. Hand-poured into reusable glass and cured for 14 days.
        </p>
      </details>
      <details>
        <summary>Burning Ritual</summary>
        <ul>
          <li>On first light, burn 2–3 hours until the melt pool reaches the edges.</li>
          <li>Trim the wick to 5 mm before every burn.</li>
          <li>Never burn for more than 4 hours at a time.</li>
          <li>Stop when 1 cm of wax remains.</li>
        </ul>
      </details>
      <details>
        <summary>Shipping &amp; Returns</summary>
        <p>
          Dispatched within 24–48 hours. Delivered in 3–6 working days across India. Unused candles may be returned within
          7 days.
        </p>
      </details>
    </div>
  );
}
