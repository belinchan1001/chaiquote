import { useEffect, useRef, useState } from "react";
import { Link, useRouterState } from "@tanstack/react-router";
import { PlanBadges } from "@/components/plan-badges";
import { OfferCountdown } from "@/components/offer-countdown";
import { PartialBoundary } from "@/lib/lazy-island";
import { CertifiedStaffNote } from "@/components/certified-staff-note";
import { ProviderLogo } from "@/components/provider-mark";
import { PlanShareButton } from "@/components/plan-share-button";
import { QuoteLink } from "@/components/quote-link";
import { useDesk } from "@/lib/desk";
import { registerFoilCard } from "@/lib/foil-scroll";
import { useI18n } from "@/lib/i18n";
import { limitDisplayLines } from "@/lib/limit-lines";
import {
  averageFee,
  cardHeadlineFee,
  formatPlanSpeed,
  formatFee,
  formatInstall,
  formatPrepaidShort,
  isNetvigatorVillage,
  planPerks,
  type Plan,
} from "@/lib/plans";
import { parseEstateParam, parseHousingParam } from "@/lib/related-plans";
import { cn } from "@/lib/utils";

const CHIP_LIMIT = 24;

function shortOuterLabel(text: string): string | null {
  if (text.length <= CHIP_LIMIT) return text;
  if (text.includes("首次辦理寬頻搬遷服務")) return "豁免同網搬遷費";
  return null;
}

function cardSpecLines(plan: Plan) {
  const lines: string[] = [];
  const offerFirst = Boolean(plan.double11Offer);
  if (!offerFirst && (plan.category === "home5g" || plan.speedMbps)) lines.push(formatPlanSpeed(plan));
  if (!offerFirst && plan.category !== "mobile" && plan.install) lines.push(formatInstall(plan));
  if (plan.highSpeedGb || plan.dataGb) lines.push(`${plan.highSpeedGb ?? plan.dataGb}GB`);
  if (plan.voice) lines.push(plan.voice);
  const perks = planPerks(plan);
  if (offerFirst) {
    for (const perk of perks.slice(0, 2)) lines.push(perk);
    if (plan.install) lines.push(formatInstall(plan));
    for (const perk of perks.slice(2)) lines.push(perk);
  } else {
    for (const perk of perks) lines.push(perk);
  }
  if (plan.portInPerk) lines.push(plan.portInPerk);
  const seen = new Set<string>();
  return lines.filter((line) => {
    const key = line.trim();
    if (!key || seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

function faceBadge(plan: Plan, portFit: boolean, locale: "zh" | "en"): { label: string; tone: "pick" | "hot" | "port" } | null {
  if (plan.quotePick) return { label: locale === "en" ? "Pick" : "精選", tone: "pick" };
  if (plan.hot) return { label: locale === "en" ? "Popular" : "熱門", tone: "hot" };
  if (portFit) return { label: locale === "en" ? "Port-in" : "轉台適用", tone: "port" };
  return null;
}

function salesBadge(plan: Plan, locale: "zh" | "en") {
  if (plan.providerId === "hkbn") {
    return locale === "en"
      ? "✓ Verified HKBN authorised sales line · not official support"
      : "✓ 已核實香港寬頻授權銷售專線回覆 · 非官方客服";
  }
  if (plan.providerId === "netvigator" || plan.providerId === "csl") {
    return locale === "en"
      ? "✓ Verified HKT authorised sales line · not official support"
      : "✓ 已核實 HKT 授權銷售專線回覆 · 非官方客服";
  }
  return locale === "en"
    ? "✓ Free address-coverage check · not official support"
    : "✓ 免費查核地址覆蓋 · 非官方客服";
}

export function PlanCard({ plan, imagePriority = false }: { plan: Plan; imagePriority?: boolean }) {
  const shineRef = useRef<HTMLElement>(null);
  const compare = useDesk((s) => s.compare);
  const saved = useDesk((s) => s.saved);
  const toggleCompare = useDesk((s) => s.toggleCompare);
  const toggleSaved = useDesk((s) => s.toggleSaved);
  const inCompare = compare.includes(plan.id);
  const inSaved = saved.includes(plan.id);
  const avg = averageFee(plan);
  const headline = cardHeadlineFee(plan);
  const { t, tx, locale, providerName } = useI18n();
  const menuRef = useRef<HTMLDivElement>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const housing = useRouterState({
    select: (s) => {
      try {
        return parseHousingParam(new URL(s.location.href, "https://quote.local").searchParams.get("housing"));
      } catch {
        return undefined;
      }
    },
  });
  const estate = useRouterState({
    select: (s) => {
      try {
        return parseEstateParam(new URL(s.location.href, "https://quote.local").searchParams.get("estate"));
      } catch {
        return undefined;
      }
    },
  });
  const esportsGlow = useRouterState({
    select: (s) => {
      try {
        const flag = new URL(s.location.href, "https://quote.local").searchParams.get("esports");
        return flag === "1" || flag === "true";
      } catch {
        return false;
      }
    },
  });
  const currentCarrier = useRouterState({
    select: (s) => {
      try {
        return new URL(s.location.href, "https://quote.local").searchParams.get("exclude") ?? "";
      } catch {
        return "";
      }
    },
  });

  useEffect(() => {
    if (!plan.quotePick) return;
    const el = shineRef.current;
    if (!el) return;
    return registerFoilCard(el);
  }, [plan.quotePick, plan.id]);

  useEffect(() => {
    if (!menuOpen) return;
    function onPointer(event: PointerEvent) {
      if (!menuRef.current?.contains(event.target as Node)) setMenuOpen(false);
    }
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") setMenuOpen(false);
    }
    document.addEventListener("pointerdown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [menuOpen]);

  const specs = cardSpecLines(plan);
  const face: { key: string; label: string }[] = [];
  const more: string[] = [];
  for (const line of specs) {
    const text = tx(line).trim();
    const short = shortOuterLabel(text);
    if (short && face.length < 4) {
      face.push({ key: text, label: short });
      if (short !== text) more.push(line);
    } else {
      more.push(line);
    }
  }
  const terms = limitDisplayLines(tx(plan.limits ?? ""));
  const notes = [plan.prepaid ? formatPrepaidShort(plan.prepaid) : "", plan.fupNote ?? "", isNetvigatorVillage(plan) ? t("villageFeeNote") : ""].filter(Boolean);
  const showAvg = avg !== plan.monthlyFee;
  const portFit = Boolean(currentCarrier) && currentCarrier !== plan.providerId;
  const listedFee = formatFee(plan.monthlyFee);
  const badge = faceBadge(plan, portFit, locale === "en" ? "en" : "zh");
  const feeAmount = listedFee.replace(/^HK\$/, "");

  return (
    <article
      ref={shineRef}
      data-plan-card
      className={cn(
        "relative flex h-full flex-col justify-between rounded-2xl border border-slate-200 bg-white p-4 shadow-[0_1px_2px_rgba(15,23,42,0.04)] transition-all hover:border-blue-300 hover:shadow-md",
        esportsGlow && "plan-card-esports",
        plan.quotePick && "plan-card-shine",
      )}
    >
      {plan.quotePick ? <span className="foil" aria-hidden="true" /> : null}
      <div>
        <div className="flex items-center justify-between gap-2">
          <div className="flex min-w-0 items-center gap-1.5">
            <ProviderLogo id={plan.providerId} size="sm" priority={imagePriority} className="size-6 rounded-md border border-slate-200 shadow-none" />
            <span className="truncate text-sm font-semibold text-slate-800">{providerName(plan.providerId)}</span>
            {badge ? (
              <span
                className={cn(
                  "shrink-0 rounded-md px-1.5 py-0.5 text-[11px] font-medium",
                  badge.tone === "hot"
                    ? "bg-slate-100 text-slate-600"
                    : "border border-blue-100 bg-blue-50 text-blue-700",
                )}
              >
                {badge.label}
              </span>
            ) : null}
          </div>
          <div className="flex shrink-0 items-center gap-1">
            <button
              type="button"
              aria-pressed={inCompare}
              onClick={() => toggleCompare(plan.id)}
              className={cn(
                "inline-flex h-7 items-center rounded-lg border px-2.5 text-xs font-medium",
                inCompare
                  ? "border-blue-200 bg-blue-50 text-blue-700"
                  : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50",
              )}
            >
              {inCompare ? (locale === "en" ? "✓ Added" : "✓ 已加入") : locale === "en" ? "+ Compare" : "+ 比較"}
            </button>
            <div className="relative" ref={menuRef}>
              <button
                type="button"
                aria-expanded={menuOpen}
                aria-haspopup="menu"
                aria-label={locale === "en" ? "More" : "更多"}
                onClick={() => setMenuOpen((open) => !open)}
                className="flex h-7 w-7 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              >
                ⋯
              </button>
              {menuOpen ? (
                <div role="menu" className="absolute right-0 z-20 mt-1 w-40 rounded-xl border border-slate-200 bg-white py-1 text-xs text-slate-700 shadow-lg">
                  {plan.staffOffer ? null : (
                    <PlanShareButton
                      plan={plan}
                      menuLabel={locale === "en" ? "Share this plan" : "分享呢個計劃"}
                      className="h-9 w-full justify-start rounded-none border-0 bg-transparent px-3 text-xs font-medium text-slate-700 shadow-none hover:bg-slate-50"
                    />
                  )}
                  <button
                    type="button"
                    role="menuitem"
                    aria-pressed={inSaved}
                    onClick={() => {
                      toggleSaved(plan.id);
                      setMenuOpen(false);
                    }}
                    className="flex h-9 w-full items-center px-3 text-left hover:bg-slate-50"
                  >
                    {inSaved ? (locale === "en" ? "✓ Saved" : "✓ 已收藏") : locale === "en" ? "Save plan" : "收藏計劃"}
                  </button>
                  <Link
                    to="/spend"
                    search={{ usePlan: plan.id }}
                    role="menuitem"
                    className="flex h-9 w-full items-center px-3 hover:bg-slate-50"
                    onClick={() => setMenuOpen(false)}
                  >
                    {locale === "en" ? "Set as what I use now" : "設為我而家用緊"}
                  </Link>
                </div>
              ) : null}
            </div>
          </div>
        </div>

        <PartialBoundary>
          <OfferCountdown plan={plan} />
        </PartialBoundary>

        <h3 className="mt-2.5 line-clamp-2 text-[15px] font-bold leading-snug text-slate-900 sm:text-base">
          {plan.staffOffer ? (
            tx(plan.name)
          ) : (
            <Link
              to="/plans/$planId"
              params={{ planId: plan.id }}
              search={{
                ...(housing ? { housing } : {}),
                ...(estate ? { estate } : {}),
              }}
              className="hover:underline"
            >
              {tx(plan.name)}
            </Link>
          )}
        </h3>

        <div className="mt-3 flex flex-wrap items-baseline justify-between gap-2 border-b border-slate-100 pb-3">
          <p className="min-w-0">
            <span className="mr-0.5 text-sm font-bold text-slate-900">HK$</span>
            <span className="text-[28px] font-extrabold leading-none tracking-tight text-slate-900 tabular-nums sm:text-3xl">{feeAmount}</span>
            <span className="ml-1 text-xs font-normal text-slate-500">{t("perMonth", { n: plan.contractMonths })}</span>
          </p>
          {showAvg ? (
            <span className="shrink-0 rounded-md border border-blue-200/70 bg-blue-50 px-2 py-0.5 text-xs font-semibold text-blue-700 tabular-nums">
              {locale === "en" ? `Avg ${formatFee(avg)}/mo` : `均價 ${formatFee(avg)}／月`}
            </span>
          ) : null}
        </div>

        <ul className="mt-3 mb-2 flex flex-wrap gap-1.5">
          {face.map((chip) => (
            <li key={chip.key} className="max-w-full rounded-md border border-slate-200/80 bg-slate-50 px-2 py-1 text-xs font-medium leading-tight whitespace-nowrap text-slate-700">
              {chip.label}
            </li>
          ))}
        </ul>

        <details className="group">
          <summary className="flex w-full cursor-pointer list-none items-center justify-between border-t border-slate-100 py-1.5 text-left text-xs font-medium text-slate-500 select-none hover:text-slate-800 [&::-webkit-details-marker]:hidden">
            <span>{locale === "en" ? "Details: prepay, cooling-off and terms" : "睇詳情：預繳、冷靜期及條款"}</span>
            <span aria-hidden="true">▾</span>
          </summary>
          <div className="space-y-3 py-2 text-sm leading-relaxed text-slate-600">
            {plan.adImageUrl ? (
              <img
                src={plan.adImageUrl}
                alt=""
                width={800}
                height={224}
                className="h-28 w-full rounded-lg object-cover"
                loading={imagePriority ? "eager" : "lazy"}
                decoding="async"
              />
            ) : null}
            <PlanBadges plan={plan} />
            {more.length ? (
              <ul className="list-disc space-y-1 pl-4">
                {more.map((line) => (
                  <li key={line}>{tx(line)}</li>
                ))}
              </ul>
            ) : null}
            {terms.length ? (
              <ul className="list-disc space-y-1 pl-4">
                {terms.map((line) => (
                  <li key={line}>{tx(line)}</li>
                ))}
              </ul>
            ) : null}
            {notes.length ? (
              <ul className="list-disc space-y-1 pl-4">
                {notes.map((line) => (
                  <li key={line}>{tx(line)}</li>
                ))}
              </ul>
            ) : null}
            {plan.double11Offer && headline !== plan.monthlyFee ? (
              <p>
                {locale === "en"
                  ? `Listed ${formatFee(plan.monthlyFee)}/mo, ${plan.freeMonths} free months included.`
                  : `標示 ${formatFee(plan.monthlyFee)}／月，已計免 ${plan.freeMonths} 個月。`}
              </p>
            ) : null}
            {showAvg ? <p>{t("avgFee", { fee: formatFee(avg) })}</p> : null}
            {plan.bestFor ? <p>{tx(plan.bestFor)}</p> : null}
            <PartialBoundary>
              <CertifiedStaffNote plan={plan} className="text-xs leading-snug text-slate-600" />
            </PartialBoundary>
            {plan.category === "business" ? (
              <p className="text-xs leading-relaxed text-slate-500">{t("businessDisclaimer")}</p>
            ) : null}
            <p>{t("referencePrice")}</p>
          </div>
        </details>
      </div>

      <div className="mt-auto pt-2">
        <QuoteLink plan={plan}
          variant="default"
          className="mt-2 flex h-[42px] w-full items-center justify-center gap-2 !rounded-xl !bg-[#16A34A] text-sm font-semibold !text-white shadow-sm transition-all hover:!bg-[#15803D] active:scale-[0.99]"
        >
          {locale === "en" ? "WhatsApp this plan" : "WhatsApp 問呢個計劃"}
        </QuoteLink>
        <p className="mt-1.5 text-center text-[11px] leading-tight text-slate-400">{salesBadge(plan, locale === "en" ? "en" : "zh")}</p>
      </div>
    </article>
  );
}
