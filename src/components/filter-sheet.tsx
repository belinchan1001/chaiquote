import { useEffect, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { cn } from "@/lib/utils";

export function FilterOptionButton({
  selected,
  disabled,
  title,
  dataId,
  onSelect,
  children,
}: {
  selected: boolean;
  disabled?: boolean;
  title?: string;
  dataId?: string;
  onSelect: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      disabled={disabled}
      title={title}
      data-chip={dataId}
      onClick={onSelect}
      className={cn(
        "inline-flex min-h-[36px] items-center justify-center rounded-xl border px-3 py-1.5 text-center text-[13px] leading-tight transition-all",
        selected
          ? "border-[#2563EB] bg-[#2563EB] font-semibold text-white shadow-sm"
          : "border-slate-200 bg-white font-medium text-slate-700 hover:border-blue-300 hover:bg-slate-50/70",
        disabled && "cursor-not-allowed opacity-40",
      )}
    >
      {children}
    </button>
  );
}

export function FilterSheet({
  open,
  locale,
  activeCount = 0,
  saved = false,
  matchCount = 0,
  canReset,
  onClose,
  onToggleSaved,
  onReset,
  onConfirm,
  presentation,
  confirmClassName,
  children,
}: {
  open: boolean;
  locale: "zh" | "en";
  activeCount?: number;
  saved?: boolean;
  matchCount?: number;
  canReset: boolean;
  onClose: () => void;
  onToggleSaved?: () => void;
  onReset: () => void;
  onConfirm: () => void;
  /** Homepage service popups keep their own title, subtitle, and CTA. */
  presentation?: { title: string; subtitle?: string; confirmLabel: ReactNode };
  confirmClassName?: string;
  children: ReactNode;
}) {
  useEffect(() => {
    if (!open) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") onClose();
    }
    document.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previous;
      document.removeEventListener("keydown", onKey);
    };
  }, [open, onClose]);

  if (!open || typeof document === "undefined") return null;
  const zh = locale !== "en";
  const empty = matchCount === 0;

  return createPortal(
    <div data-filter-sheet>
      <div className="fixed inset-0 z-40 bg-slate-900/40 backdrop-blur-[1px] transition-opacity" onClick={onClose} />
      <div className="fixed inset-0 z-50 flex items-end justify-center md:items-center md:p-4" onClick={onClose}>
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="filter-sheet-title"
          className="flex max-h-[88vh] max-h-[88dvh] w-full flex-col overflow-hidden rounded-t-2xl bg-white shadow-2xl md:max-h-[85vh] md:max-w-[640px] md:rounded-2xl md:border md:border-slate-200 md:shadow-xl"
          onClick={(event) => event.stopPropagation()}
        >
          <div className="mx-auto mt-2.5 mb-0.5 h-1 w-10 shrink-0 rounded-full bg-slate-200 md:hidden" />
          {presentation ? (
            <div className="flex shrink-0 items-start justify-between gap-3 border-b border-slate-100 bg-white px-4 pt-2.5 pb-3 sm:px-5">
              <div className="min-w-0">
                <p id="filter-sheet-title" className="text-base font-bold leading-snug text-slate-900">
                  {presentation.title}
                </p>
                {presentation.subtitle ? <p className="mt-0.5 text-xs text-slate-500">{presentation.subtitle}</p> : null}
              </div>
              <button
                type="button"
                aria-label={zh ? "關閉篩選" : "Close filters"}
                onClick={onClose}
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700"
              >
                ✕
              </button>
            </div>
          ) : (
            <div className="flex h-[52px] shrink-0 items-center justify-between border-b border-slate-100 px-4 sm:px-5">
              <div className="flex min-w-0 items-center">
                <p id="filter-sheet-title" className="text-base font-bold text-slate-900">
                  {zh ? "篩選條件" : "Filters"}
                </p>
                {activeCount > 0 ? (
                  <span className="ml-2 rounded-md border border-blue-200/70 bg-blue-50 px-2 py-0.5 text-[11px] font-semibold text-blue-700 tabular-nums">
                    {zh ? `已選 ${activeCount} 項` : `${activeCount} active`}
                  </span>
                ) : null}
              </div>
              <div className="flex shrink-0 items-center">
                <button
                  type="button"
                  aria-pressed={saved}
                  onClick={onToggleSaved}
                  className={cn(
                    "inline-flex h-8 items-center gap-1 rounded-lg border px-2.5 text-xs",
                    saved
                      ? "border-blue-200 bg-blue-50 font-semibold text-blue-700"
                      : "border-slate-200 bg-white font-medium text-slate-600 hover:bg-slate-50",
                  )}
                >
                  <span aria-hidden="true">♡</span>
                  {saved ? (zh ? "而家淨睇收藏" : "Showing saved") : zh ? "淨係睇收藏" : "Saved only"}
                </button>
                <button
                  type="button"
                  aria-label={zh ? "關閉篩選" : "Close filters"}
                  onClick={onClose}
                  className="ml-1.5 flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700"
                >
                  ✕
                </button>
              </div>
            </div>
          )}
          <div className="flex-1 divide-y divide-slate-100 overflow-y-auto overscroll-contain scroll-pb-8 px-4 pt-1 pb-8 sm:px-5">{children}</div>
          <div className="flex shrink-0 items-center gap-3 border-t border-slate-100 bg-white px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:px-5">
            <button
              type="button"
              disabled={!canReset}
              onClick={onReset}
              className="h-11 rounded-xl border border-slate-200 bg-white px-4 text-sm font-medium text-slate-600 transition-colors hover:bg-slate-50 hover:text-slate-900 disabled:pointer-events-none disabled:opacity-40"
            >
              {zh ? "重設" : "Reset"}
            </button>
            <button
              type="button"
              onClick={presentation || !empty ? onConfirm : onReset}
              className={cn(
                "flex h-11 flex-1 items-center justify-center rounded-xl bg-[#2563EB] text-sm font-semibold text-white shadow-sm transition-all tabular-nums hover:bg-[#1D4ED8] active:scale-[0.99]",
                confirmClassName,
              )}
            >
              {presentation
                ? presentation.confirmLabel
                : empty
                  ? zh
                    ? "無符合計劃（點擊重設）"
                    : "No matching plans (reset)"
                  : zh
                    ? `睇 ${matchCount} 個計劃`
                    : `Show ${matchCount} plans`}
            </button>
          </div>
        </div>
      </div>
    </div>,
    document.body,
  );
}
