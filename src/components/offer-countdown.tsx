import { useEffect, useState } from "react";
import { useI18n } from "@/lib/i18n";
import { remainingOfferMs, type Plan } from "@/lib/plans";
import { cn } from "@/lib/utils";

const EN_MONTH = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const UNITS = {
  zh: ["日", "時", "分", "秒"],
  en: ["d", "h", "m", "s"],
} as const;

function deadlineLabel(endsAt: string, locale: "zh" | "en") {
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(endsAt);
  if (!match) return "";
  const month = Number(match[2]);
  const day = Number(match[3]);
  if (locale === "en") return `Ends ${EN_MONTH[month - 1] ?? month} ${day}`;
  return `${month}月${day}日前登記`;
}

function cells(ms: number) {
  const total = Math.max(0, Math.floor(ms / 1000));
  const pad = (n: number) => String(n).padStart(2, "0");
  return [
    pad(Math.floor(total / 86400)),
    pad(Math.floor(total / 3600) % 24),
    pad(Math.floor(total / 60) % 60),
    pad(total % 60),
  ];
}

export function OfferCountdown({ plan }: { plan: Plan }) {
  const { locale } = useI18n();
  const lang = locale === "en" ? "en" : "zh";
  const [ms, setMs] = useState<number | null>(null);

  useEffect(() => {
    if (!plan.offerEndsAt) return;
    const tick = () => setMs(remainingOfferMs(plan));
    tick();
    const id = window.setInterval(tick, 1000);
    return () => window.clearInterval(id);
  }, [plan.offerEndsAt, plan.id]);

  if (!plan.offerEndsAt) return null;

  const expired = ms !== null && ms <= 0;
  if (expired) {
    return (
      <div className="mt-2.5 flex min-h-[36px] items-center rounded-xl border border-[#FDE68A] bg-[#FFFBEB] px-2.5 py-1.5 text-[11px] font-medium whitespace-nowrap text-amber-900 sm:text-xs">
        {lang === "en" ? "Offer period is confirmed by the carrier" : "實際優惠期以電訊商確認為準"}
      </div>
    );
  }

  const units = UNITS[lang];
  const values = ms === null ? null : cells(ms);

  return (
    <div className="mt-2.5 flex min-h-[36px] items-center justify-between gap-2 rounded-xl border border-[#FDE68A] bg-[#FFFBEB] px-2.5 py-1.5">
      <div className="flex min-w-0 shrink-0 items-center gap-1.5">
        <span className="h-1.5 w-1.5 shrink-0 animate-pulse rounded-full bg-amber-500" aria-hidden="true" />
        <span className="text-[11px] font-medium whitespace-nowrap text-amber-900 leading-none sm:text-xs">
          {deadlineLabel(plan.offerEndsAt, lang)}
        </span>
      </div>
      <div className="flex shrink-0 items-center" aria-live="off">
        {values
          ? values.map((value, index) => (
              <span key={units[index]} className="inline-flex items-center">
                <span className="inline-flex h-[22px] min-w-[24px] items-center justify-center rounded-[6px] border border-amber-300/90 bg-white px-1 text-xs leading-none font-bold text-slate-900 tabular-nums shadow-[0_1px_2px_rgba(146,64,14,0.06)]">
                  {value}
                </span>
                <span className={cn("ml-0.5 text-[10px] leading-none font-medium text-amber-800", index === 3 ? "mr-0" : "mr-1")}>
                  {units[index]}
                </span>
              </span>
            ))
          : null}
      </div>
    </div>
  );
}
