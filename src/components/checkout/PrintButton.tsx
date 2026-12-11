"use client";

export function PrintButton() {
  return (
    <button className="btn btn-outline" onClick={() => window.print()}>
      Print Receipt
    </button>
  );
}
