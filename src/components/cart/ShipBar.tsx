import { CheckIcon } from "@/components/icons";
import { inr } from "@/lib/format";
import { FREE_SHIPPING_THRESHOLD } from "@/lib/pricing";

export function ShipBar({ subtotal, compact = false }: { subtotal: number; compact?: boolean }) {
  const left = FREE_SHIPPING_THRESHOLD - subtotal;
  const pct = Math.min(100, (subtotal / FREE_SHIPPING_THRESHOLD) * 100);
  return (
    <div className={`ship-bar ${left <= 0 ? "done" : ""} ${compact ? "compact" : ""}`}>
      {left > 0 ? (
        <>
          You’re <b>{inr(left)}</b> away from <b>free shipping</b>
        </>
      ) : (
        <>
          <CheckIcon style={{ display: "inline", verticalAlign: -3 }} /> You’ve unlocked <b>complimentary shipping</b>
        </>
      )}
      <div
        className="progress"
        role="progressbar"
        aria-label="Progress to free shipping"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(pct)}
      >
        <i style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}
