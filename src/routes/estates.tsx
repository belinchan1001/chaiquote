import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useMemo, useState, type FormEvent } from "react";
import { EstateSuggest } from "@/components/estate-suggest";
import { HousingGuessNote, resolvedHousing } from "@/components/housing-guess";
import { JsonLd } from "@/components/json-ld";
import { QuoteLink } from "@/components/quote-link";
import { addressHitValue, matchKnownEstate } from "@/lib/address-search";
import { useDesk } from "@/lib/desk";
import { compact, estateDisplayName, ESTATES, parentEstate, placeDisplayName, type Estate } from "@/lib/estates";
import { estateSelectTarget, type EstatePage } from "@/lib/estate-pages";
import {
  BRAND_GUIDES,
  ESTATE_SHOWCASES,
  GEO_CAVEAT_EN,
  GEO_CAVEAT_ZH,
  GEO_CONCLUSION_EN,
  GEO_CONCLUSION_ZH,
  HOUSING_GUIDES,
  SHOWCASE_CTA_EN,
  SHOWCASE_CTA_ZH,
  estateIndexDistricts,
  estateIndexFaq,
  geoEstateRows,
  housingBandRows,
  housingPhrase,
  isHiddenPublicBlock,
  isLightPublicHousing,
  presentSuggestionHits,
  referenceBand,
  suggestionSubtitle,
  waFallbackText,
  type EstateIndexChip,
  type EstateIndexDistrict,
} from "@/lib/estate-index";
import { isNewIntakeEstate } from "@/lib/estate-new-intake";
import { useI18n, usePageTitle } from "@/lib/i18n";
import { canonicalUrl } from "@/lib/canonical";
import type { Housing } from "@/lib/plans";
import type { Locale } from "@/lib/messages";
import { isTransitionalHousingEstate } from "@/lib/transitional-housing";
import { AppErrorInner } from "@/lib/error-component";
import { cn } from "@/lib/utils";

const TITLE = "香港屋苑寬頻比較｜齊Quote";
const DESCRIPTION = `按地區瀏覽香港${ESTATES.length}個屋苑寬頻比較。公居屋 1000M 約 HK$58–$98；指定新入伙牌面 HK$75／月；私樓 1000M 約 HK$88–$109；村屋指定地址優惠牌面 HK$218／月。實際覆蓋同安裝期以電訊商確認為準。`;
const DESCRIPTION_EN = `Browse ${ESTATES.length} Hong Kong estates by district. Public and HOS 1000M about HK$58–$98; named new-intake listed rate HK$75/month; private 1000M about HK$88–$109; village specified-address listed promotional rate HK$218/month. Coverage and installation are confirmed by the carrier.`;

const ALL_DISTRICTS = estateIndexDistricts("all");

export const Route = createFileRoute("/estates")({
  component: EstatesIndexPage,
  errorComponent: AppErrorInner,
  head: () => {
    const url = canonicalUrl("/estates");
    return {
      meta: [
        { title: TITLE },
        { name: "description", content: DESCRIPTION },
        { property: "og:title", content: TITLE },
        { property: "og:description", content: DESCRIPTION },
        { property: "og:url", content: url },
        { name: "twitter:title", content: TITLE },
        { name: "twitter:description", content: DESCRIPTION },
      ],
      links: [{ rel: "canonical", href: url }],
    };
  },
});

function matchesQuery(page: EstatePage, q: string) {
  if (!q) return true;
  if (compact(page.estate.name).includes(q)) return true;
  return page.estate.aliases.some((alias) => compact(alias).includes(q));
}

export function DedicatedEstateAnchors({
  pages,
  locale,
  housingLabel,
  coverageLabel,
}: {
  pages: readonly EstatePage[];
  locale: Locale;
  housingLabel: (id: Housing) => string;
  coverageLabel: string;
}) {
  return (
    <ul className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4">
      {pages.map((page) => (
        <li key={page.slug}>
          <a
            href={`/estates/${page.slug}`}
            className="estate-dir-card flex h-full min-h-11 flex-col justify-center rounded-xl bg-card px-2.5 py-2 shadow-[var(--shadow-border)] transition-[box-shadow] duration-150 hover:shadow-[var(--shadow-border-hover)]"
          >
            <p className="text-sm font-medium leading-snug">{estateDisplayName(page.estate, locale)}</p>
            <p className="mt-0.5 text-xs text-muted">
              {placeDisplayName(page.estate.district, locale)}
              {" · "}
              {isLightPublicHousing(page.estate) || isTransitionalHousingEstate(page.estate)
                ? housingPhrase(page.estate, locale)
                : housingLabel(page.estate.housing)}
              {isNewIntakeEstate(page.estate.name) ? " · 新入伙" : ""}
              {page.estate.coverageCheck ? ` · ${coverageLabel}` : ""}
            </p>
          </a>
        </li>
      ))}
    </ul>
  );
}

function EstatesIndexPage() {
  const [estate, setEstate] = useState("");
  const [housing, setHousing] = useState("");
  const [district, setDistrict] = useState("");
  const [districtFilter, setDistrictFilter] = useState("");
  const [chip, setChip] = useState<EstateIndexChip>("all");
  const navigate = useNavigate();
  const setInquiry = useDesk((s) => s.setInquiry);
  const { t, housingLabel, updated, locale } = useI18n();
  usePageTitle(TITLE);
  const url = canonicalUrl("/estates");
  const faq = estateIndexFaq(locale);
  const bands = housingBandRows(locale);
  const geoRows = geoEstateRows(locale);
  const conclusion = locale === "en" ? GEO_CONCLUSION_EN : GEO_CONCLUSION_ZH;
  const caveat = locale === "en" ? GEO_CAVEAT_EN : GEO_CAVEAT_ZH;
  const cta = locale === "en" ? SHOWCASE_CTA_EN : SHOWCASE_CTA_ZH;

  const visible = useMemo(() => {
    const q = compact(estate);
    const source = chip === "all" && !q ? ALL_DISTRICTS : estateIndexDistricts(chip);
    return source
      .filter((group) => !districtFilter || group.district === districtFilter)
      .map((group) => ({
        district: group.district,
        dedicated: group.dedicated.filter((page) => matchesQuery(page, q)),
        ordinary: group.ordinary.filter((page) => matchesQuery(page, q)),
      }))
      .filter((group) => group.dedicated.length + group.ordinary.length > 0);
  }, [chip, districtFilter, estate]);

  const visibleCount = visible.reduce((sum, group) => sum + group.dedicated.length + group.ordinary.length, 0);
  const hasFilter = Boolean(compact(estate) || districtFilter || chip !== "all");
  const chipHousing: Housing | "" =
    chip === "public" || chip === "hos" || chip === "private" || chip === "village" ? chip : "";

  function remember(next: { estate?: string; housing?: string; district?: string }) {
    setInquiry({
      estate: (next.estate ?? estate).trim(),
      housing: next.housing ?? housing,
      district: next.district ?? district,
    });
  }

  function catalogueEstate(name: string): Estate | undefined {
    const known = matchKnownEstate(name);
    if (!known) return undefined;
    if (isHiddenPublicBlock(known)) return parentEstate(known) ?? known;
    return known;
  }

  function goEstatePage(next: { estate: string; housing?: string; district?: string }) {
    const estateValue = next.estate.trim();
    if (!estateValue) {
      document.getElementById("estate-dir-list")?.scrollIntoView({ block: "start" });
      return;
    }
    const known = catalogueEstate(estateValue);
    const housingValue = next.housing || housing || known?.housing || resolvedHousing(estateValue) || "";
    const districtValue = next.district ?? district ?? known?.district ?? "";
    remember({ estate: estateValue, housing: housingValue, district: districtValue });
    if (known) {
      const target = estateSelectTarget(known);
      if (target.kind === "page") {
        void navigate({ to: "/estates/$slug", params: { slug: target.slug } });
        return;
      }
    }
    document.getElementById("estate-dir-list")?.scrollIntoView({ block: "start" });
  }

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    goEstatePage({ estate, housing: chipHousing || housing, district: districtFilter || district });
  }

  function clearFilters() {
    setEstate("");
    setHousing("");
    setDistrict("");
    setDistrictFilter("");
    setChip("all");
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 pb-28">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@graph": [
            {
              "@type": "CollectionPage",
              name: locale === "en" ? "Hong Kong estate broadband comparison" : "香港屋苑寬頻比較",
              description: locale === "en" ? DESCRIPTION_EN : DESCRIPTION,
              url,
              inLanguage: locale === "en" ? "en" : "zh-HK",
              numberOfItems: ESTATES.length,
            },
            {
              "@type": "BreadcrumbList",
              itemListElement: [
                { "@type": "ListItem", position: 1, name: "齊Quote", item: canonicalUrl("/") },
                { "@type": "ListItem", position: 2, name: "香港屋苑寬頻比較", item: url },
              ],
            },
            {
              "@type": "FAQPage",
              mainEntity: faq.map((item) => ({
                "@type": "Question",
                name: item.q,
                acceptedAnswer: { "@type": "Answer", text: item.a },
              })),
            },
          ],
        }}
      />
      <nav aria-label={t("crumbNav")} className="text-sm text-muted">
        <ol className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1">
          <li>
            <Link to="/" className="hover:text-fg">
              {t("crumbHome")}
            </Link>
          </li>
          <li aria-hidden="true">/</li>
          <li>{t("navEstates")}</li>
        </ol>
      </nav>
      <h1 className="mt-6 text-title font-semibold">
        {locale === "en" ? "Hong Kong estate broadband comparison" : "香港屋苑寬頻比較"}
      </h1>
      <p className="mt-2 text-xs text-subtle">{t("dataUpdated", { date: updated })}</p>
      <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted">
        {locale === "en" ? DESCRIPTION_EN : DESCRIPTION}
      </p>
      <p className="mt-2 text-sm font-medium">{t("estatesIndexCount", { n: ESTATES.length })}</p>

      <form className="mt-6 space-y-3 rounded-xl bg-card p-4 shadow-[var(--shadow-border)] sm:p-5" onSubmit={onSubmit}>
        <div className="space-y-2">
          <label htmlFor="estate-dir-q" className="text-xs font-medium tracking-wider text-muted">
            {locale === "en" ? "Search an estate and jump to its reference price" : "搜屋苑，跳去參考價"}
          </label>
          <EstateSuggest
            id="estate-dir-q"
            value={estate}
            onChange={setEstate}
            name="estate"
            placeholder={t("estatePlaceholder")}
            skipBlockStep
            presentHits={presentSuggestionHits}
            subtitleFor={suggestionSubtitle}
            onSelect={(hit) => {
              const nextHousing = hit.housing ?? resolvedHousing(hit.name) ?? "";
              const nextEstate = addressHitValue(hit, locale);
              if (nextHousing) setHousing(nextHousing);
              if (hit.district) setDistrict(hit.district);
              setEstate(nextEstate);
              goEstatePage({
                estate: nextEstate,
                housing: nextHousing,
                district: hit.district,
              });
            }}
          />
          <HousingGuessNote query={estate} applied={(chipHousing || housing || undefined) as Housing | undefined} />
        </div>
        <fieldset>
          <legend className="text-xs font-medium tracking-wider text-muted">{t("housingType")}</legend>
          <div className="mt-2 flex flex-wrap gap-2">
            <FilterChip on={chip === "all"} onClick={() => setChip("all")}>
              {locale === "en" ? "All" : "全部"}
            </FilterChip>
            <FilterChip on={chip === "intake"} onClick={() => setChip((current) => (current === "intake" ? "all" : "intake"))}>
              {locale === "en" ? "New-intake offers" : "新入伙優惠"}
            </FilterChip>
            {(["public", "hos", "private"] as const).map((id) => (
              <FilterChip
                key={id}
                on={chip === id}
                onClick={() => setChip((current) => (current === id ? "all" : id))}
              >
                {housingLabel(id)}
              </FilterChip>
            ))}
            <FilterChip on={chip === "light"} onClick={() => setChip((current) => (current === "light" ? "all" : "light"))}>
              {locale === "en" ? "Light Public Housing and transitional housing" : "簡約及過渡性房屋"}
            </FilterChip>
            <FilterChip on={chip === "village"} onClick={() => setChip((current) => (current === "village" ? "all" : "village"))}>
              {housingLabel("village")}
            </FilterChip>
          </div>
        </fieldset>
      </form>

      <QuoteLink
        siteNumber
        inquiry={{
          estate: estate.trim(),
          housing: chipHousing || housing,
          district: districtFilter || district,
          serviceType: locale === "en" ? "Home broadband" : "家居寬頻",
        }}
        className="mt-4 h-auto w-full whitespace-normal rounded-2xl px-4 py-4 text-left text-base font-semibold leading-snug"
      >
        {waFallbackText(locale)}
      </QuoteLink>

      <nav aria-label={locale === "en" ? "Estate showcases" : "屋苑比較專區"} className="mt-8 flex flex-wrap gap-2">
        {ESTATE_SHOWCASES.map((group) => (
          <a
            key={group.id}
            href={`#showcase-${group.id}`}
            className="chip-press inline-flex h-11 items-center rounded-full bg-card px-3 text-sm font-medium shadow-[var(--shadow-border)]"
          >
            {locale === "en" ? group.titleEn : group.titleZh}
          </a>
        ))}
      </nav>

      <div className="mt-4 space-y-10">
        {ESTATE_SHOWCASES.map((group) => (
          <section key={group.id} id={`showcase-${group.id}`} className="scroll-mt-20">
            <h2 className="text-lg font-semibold">{locale === "en" ? group.titleEn : group.titleZh}</h2>
            <p className="mt-1 max-w-2xl text-sm text-muted">{locale === "en" ? group.leadEn : group.leadZh}</p>
            {group.id === "intake" ? (
              <p className="mt-2 text-sm">
                <Link to="/new-intake" className="font-medium text-accent underline-offset-4 hover:underline">
                  {t("estatesNewIntake")}
                </Link>
              </p>
            ) : null}
            <ul className="mt-4 grid gap-3 sm:grid-cols-2">
              {group.estates.map((item) => {
                const band = referenceBand(item.estate, locale);
                const body = (
                  <>
                    <p className="text-xs font-medium text-muted">
                      {housingPhrase(item.estate, locale)}
                      <span className="mx-1.5">·</span>
                      {placeDisplayName(item.estate.area ?? item.estate.district, locale)}
                      {isNewIntakeEstate(item.estate.name) ? (
                        <span className="ml-1.5 inline-flex h-5 items-center rounded-full bg-accent/15 px-1.5 text-[10px] font-medium text-accent">
                          {t("estatesNewIntakeTag")}
                        </span>
                      ) : null}
                    </p>
                    <p className="mt-1 text-lg font-semibold leading-snug">{estateDisplayName(item.estate, locale)}</p>
                    {band ? <p className="mt-3 text-sm font-medium text-[#1D4ED8]">{band}</p> : null}
                    <p className="mt-4 text-sm font-medium text-accent">{cta}</p>
                  </>
                );
                const className =
                  "flex h-full flex-col rounded-2xl border border-[#E5E7EB] bg-white p-5 transition-[box-shadow,border-color] duration-150 hover:border-[#0F62FE] hover:shadow-md";
                return (
                  <li key={item.name}>
                    {item.kind === "estate" ? (
                      <a href={item.href} className={className}>
                        {body}
                      </a>
                    ) : (
                      <Link
                        to="/plans"
                        search={{ cat: "broadband", housing: item.estate.housing, estate: item.estate.name }}
                        className={className}
                      >
                        {body}
                      </Link>
                    )}
                  </li>
                );
              })}
            </ul>
          </section>
        ))}
      </div>

      <section className="mt-12" aria-labelledby="estate-band-heading">
        <h2 id="estate-band-heading" className="text-lg font-semibold">
          {locale === "en" ? "1000M reference bands by housing type" : "按樓類睇 1000M 參考帶"}
        </h2>
        <p className="mt-2 max-w-3xl text-sm leading-relaxed text-muted">{conclusion}</p>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[36rem] border-collapse text-left text-sm">
            <caption className="mb-2 text-left text-sm font-medium text-fg">
              {locale === "en" ? "Four public 1000M reference bands" : "四個公開 1000M 參考帶"}
            </caption>
            <thead>
              <tr className="border-b border-border">
                <th scope="col" className="px-3 py-2 font-semibold">
                  {locale === "en" ? "Housing type" : "樓類"}
                </th>
                <th scope="col" className="px-3 py-2 font-semibold">
                  {locale === "en" ? "Reference band" : "參考帶"}
                </th>
                <th scope="col" className="px-3 py-2 font-semibold">
                  {locale === "en" ? "Note" : "備註"}
                </th>
              </tr>
            </thead>
            <tbody>
              {bands.map((row) => (
                <tr key={row.housing} className="border-b border-border">
                  <th scope="row" className="px-3 py-2 font-medium">
                    {row.housing}
                  </th>
                  <td className="px-3 py-2">{row.band}</td>
                  <td className="px-3 py-2 text-muted">{row.note}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-3 max-w-3xl text-sm leading-relaxed text-muted">{caveat}</p>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[52rem] border-collapse text-left text-sm">
            <caption className="mb-2 text-left text-sm font-medium text-fg">
              {locale === "en" ? "Sample estates and related guides" : "例子屋苑同相關攻略"}
            </caption>
            <thead>
              <tr className="border-b border-border">
                <th scope="col" className="px-3 py-2 font-semibold">
                  {locale === "en" ? "Estate" : "屋苑"}
                </th>
                <th scope="col" className="px-3 py-2 font-semibold">
                  {locale === "en" ? "District" : "地區"}
                </th>
                <th scope="col" className="px-3 py-2 font-semibold">
                  {locale === "en" ? "Housing" : "樓類"}
                </th>
                <th scope="col" className="px-3 py-2 font-semibold">
                  {locale === "en" ? "Reference band" : "參考帶"}
                </th>
                <th scope="col" className="px-3 py-2 font-semibold">
                  {locale === "en" ? "District or housing guide" : "地區或樓類攻略"}
                </th>
                <th scope="col" className="px-3 py-2 font-semibold">
                  {locale === "en" ? "Single-brand guide" : "單品牌攻略"}
                </th>
              </tr>
            </thead>
            <tbody>
              {geoRows.map((row) => (
                <tr key={row.name} className="border-b border-border">
                  <th scope="row" className="px-3 py-2 font-medium">
                    <a href={row.href} className="text-accent underline-offset-4 hover:underline">
                      {estateDisplayName(row.estate, locale)}
                    </a>
                  </th>
                  <td className="px-3 py-2">{placeDisplayName(row.district, locale)}</td>
                  <td className="px-3 py-2">{row.housing}</td>
                  <td className="px-3 py-2">{row.band}</td>
                  <td className="px-3 py-2">
                    <a href={row.guideHref} className="text-accent underline-offset-4 hover:underline">
                      {row.guideLabel}
                    </a>
                  </td>
                  <td className="px-3 py-2">
                    <a href={row.brandHref} className="text-accent underline-offset-4 hover:underline">
                      {row.brandLabel}
                    </a>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-3 flex flex-wrap gap-x-3 gap-y-1 text-sm">
          {HOUSING_GUIDES.map((guide) => (
            <a key={guide.href} href={guide.href} className="text-accent underline-offset-4 hover:underline">
              {locale === "en" ? guide.labelEn : guide.labelZh}
            </a>
          ))}
          {BRAND_GUIDES.map((guide) => (
            <a key={guide.href} href={guide.href} className="text-accent underline-offset-4 hover:underline">
              {locale === "en" ? guide.labelEn : guide.labelZh}
            </a>
          ))}
        </p>
      </section>

      <div id="estate-dir-district" className="mt-10 max-w-none space-y-2">
        <p className="text-xs font-medium tracking-wider text-muted">{t("estatesFilterDistrict")}</p>
        <div className="flex flex-wrap gap-2" role="group" aria-label={t("estatesFilterDistrict")}>
          {ALL_DISTRICTS.map((group) => (
            <button
              key={group.district}
              type="button"
              onClick={() => setDistrictFilter((current) => (current === group.district ? "" : group.district))}
              className={cn(
                "chip-press inline-flex h-11 items-center rounded-full px-3 text-sm font-medium",
                districtFilter === group.district ? "bg-primary text-primary-foreground" : "bg-card shadow-[var(--shadow-border)]",
              )}
            >
              {placeDisplayName(group.district, locale)}
              <span className="ml-1 tabular-nums text-xs opacity-70">{group.dedicated.length + group.ordinary.length}</span>
            </button>
          ))}
        </div>
      </div>

      <p id="estate-dir-list" className="mt-5 scroll-mt-20 text-sm text-muted">
        {t("estatesShowing", { n: visibleCount })}
        {chip !== "all" ? ` · ${chipLabel(chip, locale, housingLabel)}` : ""}
        {districtFilter ? ` · ${placeDisplayName(districtFilter, locale)}` : ""}
      </p>
      <p className="mt-1 text-sm text-muted">{t("estatesBrowseHint")}</p>
      {hasFilter ? (
        <button type="button" onClick={clearFilters} className="mt-2 text-sm font-medium text-accent underline-offset-4 hover:underline">
          {t("estatesClear")}
        </button>
      ) : null}

      <div className="mt-6 space-y-6">
        {visible.length === 0 ? (
          <p className="rounded-xl bg-card p-5 text-sm text-muted shadow-[var(--shadow-border)]">{t("estatesEmptyFilter")}</p>
        ) : (
          visible.map((group) => (
            <DistrictGroup
              key={group.district}
              group={group}
              locale={locale}
              housingLabel={housingLabel}
              coverageLabel={t("coverageCheck")}
              open={hasFilter}
            />
          ))
        )}
      </div>

      <section className="mt-12" aria-labelledby="estate-faq-heading">
        <h2 id="estate-faq-heading" className="text-lg font-semibold">
          {locale === "en" ? "Estate coverage and housing-type prices" : "屋苑覆蓋同樓類參考帶"}
        </h2>
        {faq.map((item) => (
          <div key={item.q} className="mt-4 border-t border-border pt-4">
            <h3 className="text-sm font-semibold leading-snug">{item.q}</h3>
            <p className="mt-1 text-sm leading-relaxed text-muted">{item.a}</p>
          </div>
        ))}
      </section>
    </div>
  );
}

function DistrictGroup({
  group,
  locale,
  housingLabel,
  coverageLabel,
  open,
}: {
  group: EstateIndexDistrict;
  locale: Locale;
  housingLabel: (id: Housing) => string;
  coverageLabel: string;
  open: boolean;
}) {
  const count = group.dedicated.length + group.ordinary.length;
  return (
    <details id={`district-${group.district}`} className="estate-dir-group" {...(open ? { open: true } : {})}>
      <summary className="flex cursor-pointer list-none items-center text-lg font-semibold">
        <h2 className="text-lg font-semibold">
          {placeDisplayName(group.district, locale)}
          <span className="ml-2 text-sm font-normal tabular-nums text-muted">{count}</span>
        </h2>
        <span className="ml-2 text-subtle">+</span>
      </summary>
      {group.dedicated.length ? (
        <DedicatedEstateAnchors
          pages={group.dedicated}
          locale={locale}
          housingLabel={housingLabel}
          coverageLabel={coverageLabel}
        />
      ) : null}
      {group.ordinary.length ? (
        <ul className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4">
          {group.ordinary.map((page) => (
            <li key={page.slug}>
              <Link
                to="/plans"
                search={{ cat: "broadband", housing: page.estate.housing, estate: page.estate.name }}
                className="flex h-full min-h-11 flex-col justify-center rounded-xl bg-surface px-2.5 py-2 text-sm"
              >
                <span className="font-medium leading-snug">{estateDisplayName(page.estate, locale)}</span>
                <span className="mt-0.5 text-xs text-muted">
                  {placeDisplayName(page.estate.district, locale)}
                  {" · "}
                  {housingLabel(page.estate.housing)}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      ) : null}
    </details>
  );
}

function FilterChip({ on, onClick, children }: { on: boolean; onClick: () => void; children: string }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "chip-press inline-flex h-11 items-center rounded-full px-3 text-sm font-medium",
        on ? "bg-primary text-primary-foreground" : "bg-card shadow-[var(--shadow-border)]",
      )}
    >
      {children}
    </button>
  );
}

function chipLabel(chip: EstateIndexChip, locale: Locale, housingLabel: (id: Housing) => string) {
  if (chip === "intake") return locale === "en" ? "New-intake offers" : "新入伙優惠";
  if (chip === "light") return locale === "en" ? "Light Public Housing and transitional housing" : "簡約及過渡性房屋";
  if (chip === "public" || chip === "hos" || chip === "private" || chip === "village") return housingLabel(chip);
  return locale === "en" ? "All" : "全部";
}
