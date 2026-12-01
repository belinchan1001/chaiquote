import { useEffect, useId, useRef, useState, type FormEvent, type ReactNode } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { AiFilterEntry } from "@/components/ai-filter-entry";
import { PartialBoundary } from "@/lib/lazy-island";
import { Button } from "@/components/ui/button";
import { EstateSuggest } from "@/components/estate-suggest";
import { HousingGuessNote, resolvedHousing } from "@/components/housing-guess";
import { chipClass, chipInputClass, chipRowClass } from "@/components/filter-link";
import { compactSearch, parsePlansSearch } from "@/lib/search";
import { useDesk } from "@/lib/desk";
import { addressHitValue } from "@/lib/address-search";
import { getEstatePage } from "@/lib/estate-pages";
import { estateDisplayName } from "@/lib/estates";
import { useI18n } from "@/lib/i18n";
import type { Housing } from "@/lib/plans";
import { cn } from "@/lib/utils";
import type { Locale, MessageKey } from "@/lib/messages";

const POPULAR_ESTATES = [
  { slug: "tin-yiu", zh: "天耀邨" },
  { slug: "kingswood-villas", zh: "嘉湖山莊" },
  { slug: "city-one", zh: "沙田第一城" },
  { slug: "taikoo-shing", zh: "太古城" },
] as const;

function popularEstateName(slug: string, zh: string, locale: Locale) {
  if (locale !== "en") return zh;
  const page = getEstatePage(slug);
  return page ? estateDisplayName(page.estate, "en") : zh;
}

function EsportsLineChip() {
  const navigate = useNavigate();
  const { t } = useI18n();
  const [armed, setArmed] = useState(false);
  const timer = useRef(0);
  const search = { cat: "broadband" as const, minSpeed: 2500, sort: "speed" as const, esports: true as const };

  useEffect(() => () => window.clearTimeout(timer.current), []);

  return (
    <Link
      to="/plans"
      search={search}
      aria-pressed={armed}
      data-armed={armed ? "true" : "false"}
      className="esports-line-chip chip-press inline-flex h-11 items-center gap-1.5 rounded-full px-3.5 text-sm font-medium outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-bg"
      onClick={(event) => {
        if (armed) return;
        event.preventDefault();
        setArmed(true);
        const wait = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 280;
        timer.current = window.setTimeout(() => {
          void navigate({ to: "/plans", search });
        }, wait);
      }}
    >
      <span>{t("shortcutGaming")}</span>
      <span className="signal-bars" aria-hidden="true">
        <span />
        <span />
        <span />
      </span>
    </Link>
  );
}

function RadioChip({
  name,
  value,
  defaultChecked,
  checked,
  onChange,
  children,
}: {
  name: string;
  value: string;
  defaultChecked?: boolean;
  checked?: boolean;
  onChange?: (value: string) => void;
  children: ReactNode;
}) {
  return (
    <label className={chipInputClass()}>
      <input
        type="radio"
        name={name}
        value={value}
        className="sr-only"
        {...(checked === undefined
          ? { defaultChecked }
          : { checked, onChange: () => onChange?.(value) })}
      />
      {children}
    </label>
  );
}

export function SearchPanel() {
  const navigate = useNavigate();
  const setInquiry = useDesk((s) => s.setInquiry);
  const [estate, setEstate] = useState("");
  const [housing, setHousing] = useState("");
  const [district, setDistrict] = useState("");
  const moreId = useId();
  const { t, locale } = useI18n();

  const categories: { id: "broadband" | "mobile" | "business" | "home5g"; label: MessageKey }[] = [
    { id: "broadband", label: "catBroadband" },
    { id: "mobile", label: "catMobile" },
    { id: "business", label: "catBusiness" },
    { id: "home5g", label: "catHome5g" },
  ];
  const housingOpts: { id: Housing; label: MessageKey }[] = [
    { id: "public", label: "housingPublic" },
    { id: "hos", label: "housingHos" },
    { id: "private", label: "housingPrivate" },
    { id: "village", label: "housingVillage" },
  ];
  const budgets: { maxFee?: number; n?: number }[] = [
    {},
    { maxFee: 80, n: 80 },
    { maxFee: 120, n: 120 },
    { maxFee: 180, n: 180 },
    { maxFee: 400, n: 400 },
  ];
  const shortcuts = [
    { label: t("shortcutExpiry"), search: { cat: "mobile" as const, portIn: true } },
    { label: t("shortcutCheap"), search: { cat: "broadband" as const, maxFee: 120 } },
  ];

  function remember(next: { estate?: string; housing?: string; district?: string }) {
    const estateValue = (next.estate ?? estate).trim();
    const housingValue = next.housing ?? housing;
    const districtValue = next.district ?? district;
    setInquiry({
      estate: estateValue,
      housing: housingValue,
      district: districtValue,
    });
  }

  function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(e.currentTarget).entries());
    const housingValue = housing || resolvedHousing(estate) || undefined;
    remember({ estate, housing: housingValue ?? "", district });
    void navigate({
      to: "/plans",
      search: compactSearch(
        parsePlansSearch({
          ...data,
          estate: estate.trim() || undefined,
          housing: housingValue,
        }),
      ),
    });
  }

  return (
    <form
      method="get"
      action="/plans"
      className="group/search relative z-10 flex flex-col overflow-visible rounded-lg border border-border bg-card p-3.5 shadow-[var(--shadow-home)] sm:p-5"
      onSubmit={onSubmit}
    >
      <div className="order-1">
        <p className="text-base font-semibold tracking-tight">{t("searchTitle")}</p>
        <p className="mt-1 hidden text-xs leading-normal text-muted sm:block">{t("searchLead")}</p>
      </div>
      <div className="order-2 mt-4 space-y-2 sm:mt-5">
        <label htmlFor="estate-search" className="text-xs font-medium tracking-wider text-muted">
          {t("estateLabel")}
        </label>
        <EstateSuggest
          id="estate-search"
          value={estate}
          onChange={setEstate}
          name="estate"
          placeholder={t("estatePlaceholder")}
          onSelect={(hit) => {
            const nextHousing = hit.housing ?? resolvedHousing(hit.name) ?? "";
            const nextEstate = addressHitValue(hit, locale);
            if (nextHousing) setHousing(nextHousing);
            if (hit.district) setDistrict(hit.district);
            setEstate(nextEstate);
            remember({
              estate: nextEstate,
              housing: nextHousing,
              district: hit.district,
            });
          }}
        />
        <HousingGuessNote query={estate} applied={(housing || undefined) as Housing | undefined} />
        <p className="text-sm text-muted">
          {t("searchPopularLabel")}
          {POPULAR_ESTATES.map((item, index) => (
            <span key={item.slug}>
              {index > 0 ? <span className="px-1.5 text-subtle">·</span> : null}
              <Link
                to="/estates/$slug"
                params={{ slug: item.slug }}
                className="text-accent underline-offset-4 hover:underline"
              >
                {popularEstateName(item.slug, item.zh, locale)}
              </Link>
            </span>
          ))}
          <span className="px-1.5 text-subtle">·</span>
          <Link to="/estates" className="text-accent underline-offset-4 hover:underline">
            {t("searchAllEstates")}
          </Link>
        </p>
        <PartialBoundary>
          <AiFilterEntry className="pt-1" />
        </PartialBoundary>
      </div>
      <fieldset className="order-3 mt-4 sm:mt-5">
        <legend className="text-xs font-medium tracking-wider text-muted">{t("wantWhat")}</legend>
        <div className={chipRowClass}>
          {categories.map((option) => (
            <RadioChip key={option.id} name="cat" value={option.id} defaultChecked={option.id === "broadband"}>
              {t(option.label)}
            </RadioChip>
          ))}
        </div>
      </fieldset>

      <fieldset className="order-4 mt-4 sm:mt-5">
        <legend className="text-xs font-medium tracking-wider text-muted">{t("housingType")}</legend>
        <div className={cn(chipRowClass, "pb-1")}>
          <RadioChip name="housing" value="" checked={housing === ""} onChange={setHousing}>
            {t("any")}
          </RadioChip>
          {housingOpts.map((option) => (
            <RadioChip
              key={option.id}
              name="housing"
              value={option.id}
              checked={housing === option.id}
              onChange={setHousing}
            >
              {t(option.label)}
            </RadioChip>
          ))}
        </div>
      </fieldset>

      <input id={moreId} type="checkbox" className="peer/more sr-only" tabIndex={-1} aria-hidden />
      <label
        htmlFor={moreId}
        className="order-7 mt-1 flex h-11 cursor-pointer items-center rounded-md px-1 text-sm font-medium text-muted outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-bg sm:hidden peer-checked/more:[&_.more-plus]:rotate-45"
      >
        {t("moreFilters")}
        <span className="more-plus ml-2 text-subtle transition-transform duration-150">+</span>
      </label>

      <div className="order-8 mt-4 hidden space-y-5 peer-checked/more:block sm:order-4 sm:mt-5 sm:block">
        <fieldset className="soft-fold fold-fibre">
          <div className="soft-fold-inner">
            <legend className="text-xs font-medium tracking-wider text-muted">{t("netSpeed")}</legend>
            <div className={cn(chipRowClass, "pb-1")}>
              <RadioChip name="speed" value="" defaultChecked>
                {t("any")}
              </RadioChip>
              {[200, 500, 1000, 2000, 2500, 5000, 10000].map((speed) => (
                <RadioChip key={speed} name="speed" value={String(speed)}>
                  {speed}M
                </RadioChip>
              ))}
            </div>
          </div>
        </fieldset>

        <fieldset className="soft-fold fold-unless-mobile">
          <div className="soft-fold-inner">
            <legend className="text-xs font-medium tracking-wider text-muted">{t("mobileNet")}</legend>
            <div className={cn(chipRowClass, "pb-1")}>
              <RadioChip name="generation" value="" defaultChecked>
                {t("anyNetwork")}
              </RadioChip>
              <RadioChip name="generation" value="4g">
                {t("gen45")}
              </RadioChip>
              <RadioChip name="generation" value="5g">
                {t("gen5")}
              </RadioChip>
              <label className={chipInputClass()}>
                <input type="checkbox" name="gba" value="1" className="sr-only" />
                {t("gba")}
              </label>
            </div>
          </div>
        </fieldset>

        <details className="group">
          <summary className="flex h-11 cursor-pointer list-none items-center rounded-md px-1 text-sm font-medium text-muted outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-bg">
            {t("advancedBudget")}
            <span className="ml-2 text-subtle transition-transform duration-150 group-open:rotate-45">+</span>
          </summary>
          <div className="grid grid-rows-[0fr] opacity-0 transition-[grid-template-rows,opacity] duration-200 ease-out group-open:grid-rows-[1fr] group-open:opacity-100">
            <div className="min-h-0 overflow-hidden">
              <div className="mt-4 space-y-4 pb-1">
                <fieldset>
                  <legend className="text-xs font-medium tracking-wider text-muted">{t("monthlyBudget")}</legend>
                  <div className={chipRowClass}>
                    {budgets.map((option) => (
                      <RadioChip
                        key={option.maxFee ?? "any"}
                        name="maxFee"
                        value={option.maxFee ? String(option.maxFee) : ""}
                        defaultChecked={!option.maxFee}
                      >
                        {option.maxFee ? t("budgetUnder", { n: option.maxFee }) : t("budgetAny")}
                      </RadioChip>
                    ))}
                  </div>
                </fieldset>
              </div>
            </div>
          </div>
        </details>
      </div>

      <div className="order-6 mt-4 flex flex-wrap gap-2 sm:order-5 sm:mt-5">
        {shortcuts.map((item) => (
          <Link
            key={item.label}
            to="/plans"
            search={item.search}
            className={chipClass(false)}
          >
            {item.label}
          </Link>
        ))}
        <EsportsLineChip />
      </div>
      <Button type="submit" size="lg" className="action-apply order-5 mt-5 w-full sm:order-8 sm:mt-6 sm:w-auto">
        {t("autoFilter")}
      </Button>
    </form>
  );
}
