"use client";
import React from "react";

export type ToastMessage = {
  type: "success" | "error";
  message: string;
};

type Props = {
  toast: ToastMessage | null;
  onDismiss: () => void;
  durationMs?: number;
};

export default function Toast({ toast, onDismiss, durationMs = 4000 }: Props) {
  const [closing, setClosing] = React.useState(false);
  const [visible, setVisible] = React.useState(false);

  const dismiss = React.useCallback(() => {
    setClosing(true);
    window.setTimeout(() => {
      onDismiss();
      setClosing(false);
    }, 200);
  }, [onDismiss]);

  React.useEffect(() => {
    if (!toast) return;
    setClosing(false);
    setVisible(false);
    const raf = window.requestAnimationFrame(() => {
      setVisible(true);
    });
    const timer = window.setTimeout(() => {
      dismiss();
    }, durationMs);
    return () => {
      window.cancelAnimationFrame(raf);
      window.clearTimeout(timer);
    };
  }, [toast, durationMs, dismiss]);

  if (!toast) return null;

  return (
    <div
      className={`fixed top-4 right-4 z-50 transition-all duration-200 ${
        closing || !visible
          ? "-translate-y-3 opacity-0"
          : "translate-y-0 opacity-100"
      }`}
    >
      <div
        className={`rounded-xl px-4 py-3 text-sm shadow-[0_10px_30px_-20px_rgba(15,23,42,0.45)] ${
          toast.type === "success"
            ? "bg-emerald-600 text-white"
            : "bg-rose-600 text-white"
        }`}
      >
        <div className="flex items-center gap-3">
          <span>{toast.message}</span>
          <button
            type="button"
            onClick={dismiss}
            className="rounded-full border border-white/30 px-2 py-0.5 text-xs font-semibold text-white/80 hover:text-white"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
