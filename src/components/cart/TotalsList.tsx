import type { CSSProperties } from "react";
import { inr, plural } from "@/lib/format";
import type { Totals } from "@/lib/pricing";

type Props = {
  totals: Totals;
  couponCode?: string | null;
  grandLabel?: string;
  /** Show the item count next to Subtotal. */
  showCount?: boolean;
  /** Leave out COD handling (e.g. in the drawer, before a payment method is chosen). */
  excludeCod?: boolean;
  style?: CSSProperties;
};

export function TotalsList({ totals: t, couponCode, grandLabel = "Total", showCount, excludeCod, style }: Props) {
  const total = excludeCod ? t.total - t.codFee : t.total;
  return (
    <div className="totals" style={style}>
      <div>
        <span className="muted">Subtotal{showCount ? ` (${plural(t.itemCount, "item")})` : ""}</span>
        <span>{inr(t.subtotal)}</span>
      </div>
      {t.discount > 0 && (
        <div>
          <span className="muted">Discount{couponCode ? ` (${couponCode})` : ""}</span>
          <span className="free">− {inr(t.discount)}</span>
        </div>
      )}
      <div>
        <span className="muted">Shipping</span>
        <span className={t.shipping ? "" : "free"}>{t.shipping ? inr(t.shipping) : "Free"}</span>
      </div>
      {!excludeCod && t.codFee > 0 && (
        <div>
          <span className="muted">COD handling</span>
          <span>{inr(t.codFee)}</span>
        </div>
      )}
      <div className="grand">
        <span>{grandLabel}</span>
        <span>{inr(total)}</span>
      </div>
    </div>
  );
}
