"use client";

import { CheckIcon } from "@/components/icons";
import { useUIStore } from "@/store/ui";

export function Toasts() {
  const toasts = useUIStore((s) => s.toasts);
  const dismiss = useUIStore((s) => s.dismissToast);

  return (
    <div className="toasts" aria-live="polite" role="status">
      {toasts.map((t) => (
        <div key={t.id} className={`toast ${t.leaving ? "out" : ""}`}>
          <span style={{ color: "var(--color-gold-light)" }}>
            <CheckIcon />
          </span>
          <span>{t.message}</span>
          {t.action && (
            <button
              onClick={() => {
                t.action!.onClick();
                dismiss(t.id);
              }}
            >
              {t.action.label}
            </button>
          )}
        </div>
      ))}
    </div>
  );
}
