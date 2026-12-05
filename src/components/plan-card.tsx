import { useEffect, useRef } from "react";
import { Link, useRouterState } from "@tanstack/react-router";
import { Bookmark, Replace } from "lucide-react";
import { PlanBadges } from "@/components/plan-badges";
import { OfferCountdown } from "@/components/offer-countdown";
import { PartialBoundary } from "@/lib/lazy-island";
import { CertifiedStaffNote } from "@/components/certified-staff-note";
import { ProviderMark } from "@/components/provider-mark";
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
  type ProviderId,
} from "@/lib/plans";
import { parseEstateParam, parseHousingParam } from "@/lib/related-plans";
import { cn } from "@/lib/utils";

const CARRIER_EDGE: Record<ProviderId, string> = {
  hkbn: "border-l-[#0077C8]",
  netvigator: "border-l-[#F59E0B]",
  csl: "border-l-[#F59E0B]",
  cmhk: "border-l-[#0284C7]",
  hgc: "border-l-[#DC2626]",
  icable: "border-l-[#BE123C]",
  smartone: "border-l-[#EF4444]",
  three: "border-[#D4C8F8] border-l-[#7050D0]",
};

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

function faceBadge(plan: Plan, locale: "zh" | "en") {
  if (plan.quotePick) return locale === "en" ? "👍 Pick" : "👍 推介";
  if (plan.newIntakeOffer) return locale === "en" ? "New move-in" : "新入伙";
  if (plan.hot) return locale === "en" ? "Popular" : "熱門";
  if (plan.latestOffer) return locale === "en" ? "Latest" : "最新";
  if (plan.providerId === "three" && plan.category === "home5g") {
    return locale === "en" ? "On-site test" : "專人上門測試";
  }
  return "";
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
  const { t, tx, locale } = useI18n();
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

  const specs = cardSpecLines(plan);
  const face: string[] = [];
  const more: string[] = [];
  for (const line of specs) {
    const shown = tx(line).trim();
    if (shown.length > 27 || face.length >= 4) more.push(line);
    else face.push(line);
  }
  const terms = limitDisplayLines(tx(plan.limits ?? ""));
  const notes = [plan.prepaid ? formatPrepaidShort(plan.prepaid) : "", plan.fupNote ?? "", isNetvigatorVillage(plan) ? t("villageFeeNote") : ""].filter(Boolean);
  const badge = faceBadge(plan, locale === "en" ? "en" : "zh");
  const showAvg = avg !== plan.monthlyFee;
  const portFit = Boolean(currentCarrier) && currentCarrier !== plan.providerId;
  const listedFee = formatFee(plan.monthlyFee);

  return (
    <article
      ref={shineRef}
      data-plan-card
      className={cn(
        "relative flex h-full flex-col justify-between rounded-2xl border border-l-4 border-slate-200 bg-white p-4 shadow-sm",
        CARRIER_EDGE[plan.providerId],
        esportsGlow && "plan-card-esports",
        plan.quotePick && "plan-card-shine",
      )}
    >
      {plan.quotePick ? <span className="foil" aria-hidden="true" /> : null}
      <div>
        <div className="flex items-start justify-between gap-2">
          <div className="flex min-w-0 items-center gap-1.5">
            <span className="min-w-0 [&_.font-medium]:text-sm [&_.font-medium]:font-semibold">
              <ProviderMark id={plan.providerId} priority={imagePriority} size="sm" showEn={false} />
            </span>
            {badge ? (
              <span className="shrink-0 rounded-full bg-slate-900 px-1.5 py-0.5 text-[11px] font-medium text-white">{badge}</span>
            ) : null}
            {portFit ? (
              <span className="shrink-0 rounded-full bg-emerald-50 px-1.5 py-0.5 text-[11px] font-medium text-emerald-700">
                {locale === "en" ? "Port-in" : "轉台適用"}
              </span>
            ) : null}
          </div>
          <div className="flex shrink-0 items-center gap-1">
            <button
              type="button"
              aria-pressed={inCompare}
              onClick={() => toggleCompare(plan.id)}
              className={cn(
                "inline-flex h-7 items-center rounded-full px-2 text-xs font-medium",
                inCompare ? "bg-[#0F172A] text-white" : "border border-[#CBD5E1] bg-white text-[#334155]",
              )}
            >
              {inCompare ? (locale === "en" ? "✓ Added" : "✓ 已加入") : locale === "en" ? "+ Compare" : "+ 比較"}
            </button>
            {plan.staffOffer ? null : <PlanShareButton plan={plan} iconOnly />}
            <button
              type="button"
              aria-label={inSaved ? t("unsave") : t("save")}
              aria-pressed={inSaved}
              onClick={() => toggleSaved(plan.id)}
              className="inline-flex size-7 items-center justify-center rounded-full text-slate-500 hover:text-slate-800"
            >
              <Bookmark className={cn("size-3.5", inSaved && "fill-slate-800 text-slate-800")} />
            </button>
            <Link
              to="/spend"
              search={{ usePlan: plan.id }}
              aria-label={locale === "en" ? "Set as what I use now" : "設為我而家用緊"}
              className="inline-flex size-7 items-center justify-center rounded-full text-slate-500 hover:text-slate-800"
            >
              <Replace className="size-3.5" aria-hidden="true" />
            </Link>
          </div>
        </div>

        <PartialBoundary>
          <OfferCountdown plan={plan} />
        </PartialBoundary>

        <h3 className="mt-2 line-clamp-2 text-base font-bold leading-snug text-slate-900">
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

        <div className="my-2.5 flex items-baseline justify-between gap-2 rounded-xl bg-slate-50 p-3">
          <p className="min-w-0">
            <span className="text-3xl font-extrabold tabular-nums text-slate-900">{listedFee}</span>
            <span className="text-xs text-slate-500">{t("perMonth", { n: plan.contractMonths })}</span>
          </p>
          {showAvg ? (
            <span className="shrink-0 rounded-md border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-xs font-bold text-emerald-700">
              {locale === "en" ? `Avg ${formatFee(avg)}/mo` : `均價 ${formatFee(avg)}／月`}
            </span>
          ) : null}
        </div>

        <ul className="mb-2 flex flex-wrap gap-1.5">
          {face.map((line) => (
            <li key={line} className="max-w-full rounded-md bg-slate-100 px-2 py-1 text-xs font-medium whitespace-nowrap text-slate-700">
              {tx(line)}
            </li>
          ))}
        </ul>

        <details className="group">
          <summary className="flex w-full cursor-pointer list-none items-center justify-between border-t border-slate-100 py-1.5 text-left text-xs text-slate-500 hover:text-slate-800 [&::-webkit-details-marker]:hidden">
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
          className="flex h-11 w-full items-center justify-center gap-2 !rounded-xl !bg-[#16A34A] text-sm font-bold !text-white hover:!bg-[#15803D]"
        >
          {locale === "en" ? "WhatsApp this plan" : "WhatsApp 問呢個計劃"}
        </QuoteLink>
        <p className="mt-1.5 text-center text-[11px] text-slate-500">{salesBadge(plan, locale === "en" ? "en" : "zh")}</p>
      </div>
    </article>
  );
}
