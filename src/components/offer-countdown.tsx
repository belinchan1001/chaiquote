import { useEffect, useState } from "react";
import { useI18n } from "@/lib/i18n";
import { double11ApplyByLabel, flashBookByLabel, registerByLabel, remainingOfferMs, type Plan } from "@/lib/plans";

function parts(ms: number) {
  const total = Math.max(0, Math.floor(ms / 1000));
  const s = total % 60;
  const m = Math.floor(total / 60) % 60;
  const h = Math.floor(total / 3600) % 24;
  const d = Math.floor(total / 86400);
  const pad = (n: number) => String(n).padStart(2, "0");
  return { d, h: pad(h), m: pad(m), s: pad(s) };
}

const COPY = {
  zh: {
    ended: "快閃已完結",
    units: ["日", "時", "分", "秒"] as const,
    left: "剩餘",
  },
  en: {
    ended: "Flash offer ended",
    units: ["days", "hrs", "min", "sec"] as const,
    left: "left",
  },
};

export function OfferCountdown({ plan }: { plan: Plan }) {
  const { locale } = useI18n();
  const [ms, setMs] = useState(() => remainingOfferMs(plan));

  useEffect(() => {
    if (!plan.offerEndsAt) return;
    const tick = () => setMs(remainingOfferMs(plan));
    tick();
    const id = window.setInterval(tick, 1000);
    return () => window.clearInterval(id);
  }, [plan.offerEndsAt, plan.id]);

  if (!plan.offerEndsAt) return null;

  const copy = COPY[locale] ?? COPY.zh;
  const bookBy = plan.double11Offer
    ? double11ApplyByLabel(plan.offerEndsAt, locale === "en" ? "en" : "zh")
    : plan.deadline === "register"
      ? registerByLabel(plan.offerEndsAt, locale === "en" ? "en" : "zh")
      : flashBookByLabel(plan.offerEndsAt, locale === "en" ? "en" : "zh");
  const live = ms > 0;
  const clock = parts(ms);
  const remain =
    locale === "en"
      ? `${copy.left} ${clock.d}${copy.units[0]} ${clock.h}:${clock.m}:${clock.s}`
      : `${copy.left} ${clock.d}日 ${clock.h}:${clock.m}:${clock.s}`;
  const aria = live
    ? `${bookBy} ${clock.d} ${copy.units[0]} ${clock.h} ${copy.units[1]} ${clock.m} ${copy.units[2]} ${clock.s} ${copy.units[3]}`
    : `${bookBy} ${copy.ended}`;

  return (
    <p
      className="mt-2 flex h-7 items-center truncate rounded-md border border-[#FDE68A] bg-[#FEF3C7] px-2.5 text-xs font-medium text-[#92400E]"
      role="timer"
      aria-live="polite"
      aria-label={aria}
    >
      <span className="truncate">⏰ {bookBy} · {live ? remain : copy.ended}</span>
    </p>
  );
}
