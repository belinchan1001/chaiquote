import { contentLastmod } from "./content-lastmod.ts";
import { filterPlans } from "./plan-filter.ts";
import { cardHeadlineFee, formatFee, formatPlanSpeed, getPlan, isListedPlan, PLANS, PROVIDER_MAP, type Category, type Housing, type Plan, type ProviderId } from "./plans.ts";
import {
  INDEXABLE_ESTATE_PAGES,
  estateFaq,
  estatePagePath,
  estateSeoDescription,
  estateSeoTitle,
  type EstatePage,
} from "./estate-pages.ts";
import { GUIDE_REDIRECTS } from "./guide-redirects.ts";
import { GUIDES, type Guide } from "./guides.ts";
import { TECH_NEWS_ARTICLES, TECH_NEWS_CATEGORIES } from "./tech-news.ts";
import { guideTopicImage } from "./guide-media.ts";
import { CATALOGUE_CONTENT_STAMP, PLANS_BROADBAND_FAQ, SITE } from "./site.ts";
import {
  ABOUT_SEO,
  CATEGORY_SEO,
  DEFAULT_SEO_ORIGIN,
  GUIDES_SEO,
  HOME_SEO,
  HOME_SEO_TITLE,
  INDEXABLE_ROBOTS,
  LOCKED_PAGE_SEO,
  NOT_FOUND_SEO,
  PRIVACY_SEO,
  canonicalUrl,
  canonicalUrlFromMatches,
  canonicalRedirectLocation,
  catalogueMonthLabel,
  plansCatRedirectLocation,
  documentFallbackTitle,
  documentRobots,
  isNotFoundDocument,
  isLegacyProductionHost,
  notFoundHead,
  plansCategoryPath,
  requestHostname,
  runtimeSeoOrigin,
  seoOrigin,
  shareHead,
  homeJsonLd,
  LEGACY_PRODUCTION_HOSTS,
} from "./canonical.ts";

export {
  ABOUT_SEO,
  CATEGORY_SEO,
  DEFAULT_SEO_ORIGIN,
  GUIDES_SEO,
  HOME_SEO,
  HOME_SEO_TITLE,
  INDEXABLE_ROBOTS,
  LEGACY_PRODUCTION_HOSTS,
  LOCKED_PAGE_SEO,
  NOT_FOUND_SEO,
  PRIVACY_SEO,
  canonicalUrl,
  canonicalUrlFromMatches,
  canonicalRedirectLocation,
  plansCatRedirectLocation,
  documentFallbackTitle,
  documentRobots,
  isNotFoundDocument,
  notFoundHead,
  isLegacyProductionHost,
  plansCategoryPath,
  requestHostname,
  runtimeSeoOrigin,
  seoOrigin,
  shareHead,
  homeJsonLd,
};

export type SitemapChangefreq = "weekly" | "monthly";

export type SitemapPage = {
  /** Path + optional query, always starting with `/`. */
  path: string;
  changefreq: SitemapChangefreq;
  priority: string;
};

/** Protocol cap. Live URL count is far below this; do not split files yet. */
export const SITEMAP_URL_LIMIT = 50_000;

const W3C_LASTMOD = /^\d{4}(?:-\d{2}(?:-\d{2})?)?$/;

/**
 * Convert a catalogue content stamp (`2026-09-20`, `2026年9月20日`, or `2026年9月`)
 * to W3C `YYYY-MM` / `YYYY-MM-DD`. Defaults to the manual content stamp.
 * The visible「資料更新」date is Hong Kong's calendar day and must not be used here.
 */
export function siteDataLastmod(stamp: string = CATALOGUE_CONTENT_STAMP): string | undefined {
  if (W3C_LASTMOD.test(stamp)) return stamp;
  const day = /^(\d{4})年(\d{1,2})月(\d{1,2})日$/.exec(stamp);
  if (day) {
    return `${day[1]}-${day[2]!.padStart(2, "0")}-${day[3]!.padStart(2, "0")}`;
  }
  const match = /^(\d{4})年(\d{1,2})月$/.exec(stamp);
  if (!match) return undefined;
  return `${match[1]}-${match[2]!.padStart(2, "0")}`;
}

/** Last calendar day of the manual catalogue stamp, for Offer.priceValidUntil. */
export function siteOfferValidUntil(stamp: string = CATALOGUE_CONTENT_STAMP): string | undefined {
  const month = siteDataLastmod(stamp);
  if (!month) return undefined;
  const year = Number(month.slice(0, 4));
  const mon = Number(month.slice(5, 7));
  if (mon < 1 || mon > 12) return undefined;
  const leap = year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0);
  const days = [31, leap ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
  return `${month.slice(0, 7)}-${String(days[mon - 1]).padStart(2, "0")}`;
}

/**
 * 每個 URL 最後一次有意義嘅內容改動，用作 sitemap lastmod。
 * 攻略用稿件 modified／published，新聞用 published。
 * 其他 URL 用目錄印，或者較後嘅頁面修訂。
 * 唔用時鐘，亦唔用頁面可見「資料更新」。
 */
export function sitemapLastmod(path: string): string {
  return contentLastmod(path);
}

/** Static indexable URLs. Filter-parameter pages are not listed. */
export const STATIC_SITEMAP_PAGES: readonly SitemapPage[] = [
  { path: "/", changefreq: "weekly", priority: "1.0" },
  { path: "/plans?cat=broadband", changefreq: "weekly", priority: "0.9" },
  { path: "/plans?cat=home5g", changefreq: "weekly", priority: "0.8" },
  { path: "/plans?cat=mobile", changefreq: "weekly", priority: "0.8" },
  { path: "/plans?cat=business", changefreq: "weekly", priority: "0.7" },
  { path: "/guides", changefreq: "monthly", priority: "0.7" },
  { path: "/tech-news", changefreq: "weekly", priority: "0.6" },
  { path: "/estates", changefreq: "weekly", priority: "0.8" },
  { path: "/new-intake", changefreq: "weekly", priority: "0.8" },
  { path: "/about", changefreq: "monthly", priority: "0.5" },
  { path: "/privacy", changefreq: "monthly", priority: "0.4" },
];

/** Category hub guides rank above one-off articles. */
export const HUB_GUIDE_SLUGS = new Set(["fiber", "home5g", "mobile", "business"]);

export const GUIDE_ARTICLE_KEYWORDS: Record<string, string> = {
  fiber: "香港光纖寬頻,公屋寬頻,居屋寬頻,私樓光纖,村屋光纖,村屋光纖月費,1000M",
  home5g: "香港5G家居,5G家居寬頻,免拉線寬頻,村屋5G",
  mobile: "香港手機月費,攜號轉台,大灣區數據,5G月費",
  business: "香港商業寬頻,店舖寬頻,寫字樓寬頻,固定IP",
  "public-hos-fees": "公屋寬頻月費,居屋1000M,公屋光纖參考月費",
  "private-1000-fees": "私樓寬頻月費,私樓1000M,私人樓宇光纖參考月費",
  "village-fees": "村屋光纖月費,丁屋光纖月費,村屋寬頻月費,丁屋寬頻,村屋光纖參考月費",
  "village-cmhk": "中國移動香港村屋光纖,村屋1000M,指定地址優惠,村屋正價,村屋安裝費",
  "home-broadband-2026": "2026家居寬頻,六大電訊,1000M月費,香港寬頻,網上行,HGC,有線寬頻,中國移動香港,數碼通",
  "hk-telecom-broadband-price-comparison":
    "2027香港電訊月費,家居寬頻月費比較,公屋居屋私樓村屋寬頻,5G家居寬頻,攜號轉台,大灣區數據計劃",
  "new-estate-intake-broadband-timeline": "2027新入伙屋苑,收樓寬頻,拉線,公屋居屋入伙,簡約公屋寬頻",
  "hkbn-vs-netvigator": "香港寬頻,網上行,HKT家居寬頻,1000M月費,2500M,公屋寬頻,私樓寬頻,村屋光纖",
  "hkbn-broadband-plans": "香港寬頻,HKBN,1000M月費,2×1000M,2500M,BE220,BE230,公屋居屋私樓村屋",
  "netvigator-broadband-plans": "網上行,Netvigator,1000M月費,2500M,村屋光纖,Wi-Fi 7,搬遷費津貼",
  "cmhk-broadband-plans": "中國移動香港,CMHK,1000M月費,村屋光纖,5G家居,350GB,按金豁免",
  "hgc-broadband-plans": "HGC,環電,1000M月費,2000M,新居屋,簡約公屋,村屋光纖,搬遷費",
  "icable-broadband-plans": "有線寬頻,i-CABLE,指定屋苑,1000M月費,48個月,200M,2000M",
  "estate-filter": "屋苑篩,齊Quote屋苑,寬頻覆蓋查核",
  "switch-broadband": "轉寬頻,轉台寬頻,先裝後停",
  "tin-shui-wai": "天水圍寬頻,天耀邨寬頻,嘉湖山莊寬頻,天水圍光纖",
  "sha-tin": "沙田寬頻,沙田第一城寬頻,瀝源邨寬頻,馬鞍山寬頻",
  "tseung-kwan-o": "將軍澳寬頻,日出康城寬頻,坑口寬頻,寶林邨寬頻",
  "yuen-long": "元朗寬頻,朗屏邨寬頻,水邊圍邨寬頻,YOHO寬頻,元朗光纖",
  "tuen-mun": "屯門寬頻,良景邨寬頻,兆康苑寬頻,黃金海岸寬頻,屯門光纖",
  "kwun-tong": "觀塘寬頻,九龍灣寬頻,觀塘邨寬頻,德福花園寬頻,麗港城寬頻",
  "ma-on-shan": "馬鞍山寬頻,新港城寬頻,迎海寬頻,耀安邨寬頻,馬鞍山光纖",
};

export const SITEMAP_PAGES: readonly SitemapPage[] = [
  ...STATIC_SITEMAP_PAGES,
  // GUIDE_REDIRECTS stay routable and 301. They are not sitemap URLs.
  ...GUIDES.filter((guide) => !GUIDE_REDIRECTS[guide.slug]).map((guide) => ({
    path: `/guides/${guide.slug}`,
    changefreq: "monthly" as const,
    priority: HUB_GUIDE_SLUGS.has(guide.slug) ? "0.8" : "0.6",
  })),
  ...TECH_NEWS_CATEGORIES.map((cat) => ({
    path: `/tech-news/${cat.slug}`,
    changefreq: "weekly" as const,
    priority: "0.5",
  })),
  ...TECH_NEWS_ARTICLES.map((article) => ({
    path: `/tech-news/${article.slug}`,
    changefreq: "weekly" as const,
    priority: "0.5",
  })),
  ...INDEXABLE_ESTATE_PAGES.map((page) => ({
    path: estatePagePath(page),
    changefreq: "weekly" as const,
    priority: "0.6",
  })),
  ...PLANS.filter(isListedPlan).map((plan) => ({
    path: `/plans/${plan.id}`,
    changefreq: "weekly" as const,
    priority: "0.7",
  })),
];

const HOUSING_ZH: Record<Housing, string> = {
  public: "公屋",
  hos: "居屋",
  private: "私樓",
  village: "村屋",
};

export function planHousingLabel(plan: Plan): string {
  if (plan.housing === "all") return "公屋、居屋、私樓及村屋";
  return plan.housing.map((id) => HOUSING_ZH[id]).join("、");
}

export function planSpeedLabel(plan: Plan): string {
  if (plan.category === "home5g") return "100M–1000M";
  if (plan.speedMbps) return `${plan.speedMbps}M`;
  return "";
}

export function planSeoTitle(plan: Plan): string {
  const provider = PROVIDER_MAP[plan.providerId].name;
  const speed = planSpeedLabel(plan);
  const mid = speed ? `${provider} ${speed}` : provider;
  const term = /個月/.test(plan.name) ? "" : `｜${plan.contractMonths}個月`;
  const headline = cardHeadlineFee(plan);
  const feeBit =
    plan.double11Offer && headline !== plan.monthlyFee
      ? `平均月費 ${formatFee(headline)}（標示 ${formatFee(plan.monthlyFee)}）`
      : `月費 ${formatFee(plan.monthlyFee)}`;
  return `${plan.name}｜${feeBit}｜${mid}${term}｜齊Quote`;
}

export function planSeoDescription(plan: Plan): string {
  const provider = PROVIDER_MAP[plan.providerId].name;
  const speed = planSpeedLabel(plan);
  const speedBit = speed ? `${speed}，` : "";
  const headline = cardHeadlineFee(plan);
  const feeBit =
    plan.double11Offer && headline !== plan.monthlyFee
      ? `平均月費${formatFee(headline)}（標示${formatFee(plan.monthlyFee)}，已計免${plan.freeMonths}個月）`
      : `月費${formatFee(plan.monthlyFee)}`;
  const text = `${catalogueMonthLabel()}可以比較${provider}${speedBit}${plan.name}。${feeBit}，合約${plan.contractMonths}個月，適用${planHousingLabel(plan)}。想對其他月費或者查覆蓋，可以再篩樓類。實際價錢同安裝以電訊商確認為準。`;
  return text;
}

/** Same PNG trademarks as `provider-mark.tsx` LOGO.src. Prefer .png for Product image. */
const PROVIDER_TRADEMARK_PNG: Partial<Record<ProviderId, string>> = {
  hkbn: "/images/providers/hkbn.png",
  netvigator: "/images/providers/netvigator.png",
  cmhk: "/images/providers/cmhk.png",
  hgc: "/images/providers/hgc.png",
  smartone: "/images/providers/smartone.png",
  three: "/images/providers/three.png",
  csl: "/images/providers/csl.png",
  icable: "/images/providers/icable.png",
};

/** Absolute Product image: provider trademark, or site OG if a logo is missing. */
export function planJsonLdImage(plan: Pick<Plan, "providerId">): string {
  const src = PROVIDER_TRADEMARK_PNG[plan.providerId] ?? "/og.jpg";
  return `${SITE.url}${src}`;
}

/**
 * Canonical for a public plan document. Retired aliases (`csl-5g-20`) resolve
 * to the catalogue id. Staff and unpublished plans are not indexable.
 * The CMHK village 1000M page is its own document:
 * `https://www.chaiquote.hk/plans/cmhk-ftth-1000-village-24m-218`.
 */
export function planPageCanonicalUrl(planId: string): string | null {
  let id = planId.trim();
  try {
    id = decodeURIComponent(id);
  } catch {
    /* keep the raw slug */
  }
  const plan = getPlan(id);
  if (!plan || plan.staffOffer || plan.unpublished) return null;
  return canonicalUrl(`/plans/${plan.id}`);
}

export function planJsonLd(plan: Plan) {
  const priceValidUntil = siteOfferValidUntil();
  const url = canonicalUrl(`/plans/${plan.id}`);
  return {
    "@context": "https://schema.org",
    "@type": "Product",
    name: plan.name,
    sku: plan.id,
    url,
    image: planJsonLdImage(plan),
    brand: { "@type": "Brand", name: PROVIDER_MAP[plan.providerId].name },
    description: planSeoDescription(plan),
    offers: {
      "@type": "Offer",
      price: plan.monthlyFee,
      priceCurrency: "HKD",
      availability: "https://schema.org/InStock",
      ...(priceValidUntil ? { priceValidUntil } : {}),
      url,
      priceSpecification: {
        "@type": "UnitPriceSpecification",
        price: plan.monthlyFee,
        priceCurrency: "HKD",
        unitText: "MONTH",
      },
      hasMerchantReturnPolicy: {
        "@type": "MerchantReturnPolicy",
        applicableCountry: "HK",
        returnPolicyCategory: "https://schema.org/MerchantReturnNotPermitted",
      },
      shippingDetails: {
        "@type": "OfferShippingDetails",
        doesNotShip: true,
      },
    },
    additionalProperty: [
      { "@type": "PropertyValue", name: "合約期", value: `${plan.contractMonths}個月` },
      { "@type": "PropertyValue", name: "樓類", value: planHousingLabel(plan) },
      { "@type": "PropertyValue", name: "速度", value: formatPlanSpeed(plan) },
    ],
  };
}

/** Category hub graph. Plans listing imports this; homepage must keep using canonical.ts. */
export function categoryJsonLd(cat: Category) {
  const seo = CATEGORY_SEO[cat];
  const url = canonicalUrl(plansCategoryPath(cat));
  const plans = filterPlans({ cat });
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "CollectionPage",
        "@id": `${url}#webpage`,
        name: seo.title,
        description: seo.description,
        url,
        inLanguage: "zh-HK",
        isPartOf: { "@id": `${SITE.url}/#website` },
        mainEntity: { "@id": `${url}#list` },
      },
      {
        "@type": "ItemList",
        "@id": `${url}#list`,
        numberOfItems: plans.length,
        itemListElement: plans.map((plan, index) => ({
          "@type": "ListItem",
          position: index + 1,
          url: canonicalUrl(`/plans/${plan.id}`),
          name: plan.name,
        })),
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "首頁", item: canonicalUrl("/") },
          { "@type": "ListItem", position: 2, name: seo.title.replace(/^齊Quote｜/, "").replace(/｜齊Quote$/, ""), item: url },
        ],
      },
      ...(cat === "broadband"
        ? [
            {
              "@type": "FAQPage",
              "@id": `${url}#faq`,
              mainEntity: PLANS_BROADBAND_FAQ.map((item) => ({
                "@type": "Question",
                name: item.q,
                acceptedAnswer: { "@type": "Answer", text: item.a },
              })),
            },
          ]
        : []),
    ],
  };
}

function plainText(value: string): string {
  return value.replace(/\[([^\]]+)\]\([^)]+\)/g, "$1").replace(/\*\*([^*]+)\*\*/g, "$1");
}

export function guideJsonLd(guide: Guide) {
  const url = canonicalUrl(`/guides/${guide.slug}`);
  const graph: Record<string, unknown>[] = [
    {
      "@type": "Article",
      "@id": `${url}#article`,
      headline: guide.h1,
      name: guide.seoTitle,
      description: guide.description,
      inLanguage: "zh-HK",
      datePublished: guide.published ?? "2026-09-09",
      dateModified: guide.modified ?? guide.published ?? "2026-09-09",
      mainEntityOfPage: url,
      url,
      author: { "@type": "Organization", name: SITE.name, url: SITE.url },
      publisher: {
        "@type": "Organization",
        name: SITE.name,
        url: SITE.url,
        logo: { "@type": "ImageObject", url: `${SITE.url}/icon-512.png` },
      },
      image: `${SITE.url}${guideTopicImage(guide.slug)?.src ?? "/og.jpg"}`,
      ...(GUIDE_ARTICLE_KEYWORDS[guide.slug]
        ? { keywords: GUIDE_ARTICLE_KEYWORDS[guide.slug] }
        : {}),
    },
    {
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "首頁", item: canonicalUrl("/") },
        { "@type": "ListItem", position: 2, name: "攻略", item: canonicalUrl("/guides") },
        { "@type": "ListItem", position: 3, name: guide.h1, item: url },
      ],
    },
  ];
  if (guide.faq?.length) {
    graph.push({
      "@type": "FAQPage",
      "@id": `${url}#faq`,
      mainEntity: guide.faq.map((item) => ({
        "@type": "Question",
        name: item.q,
        acceptedAnswer: { "@type": "Answer", text: plainText(item.a) },
      })),
    });
  }
  return { "@context": "https://schema.org", "@graph": graph };
}

function estateFaqMainEntity(page: EstatePage) {
  return estateFaq(page.estate).map((item) => ({
    "@type": "Question" as const,
    name: item.q,
    acceptedAnswer: { "@type": "Answer" as const, text: item.a },
  }));
}

/** FAQPage only. Noindex estate rows use this so the visible FAQ still matches JSON-LD. */
export function estateFaqJsonLd(page: EstatePage) {
  const url = canonicalUrl(estatePagePath(page));
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    "@id": `${url}#faq`,
    mainEntity: estateFaqMainEntity(page),
  };
}

export function estateJsonLd(page: EstatePage) {
  const url = canonicalUrl(estatePagePath(page));
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebPage",
        name: estateSeoTitle(page.estate),
        description: estateSeoDescription(page.estate),
        url,
        inLanguage: "zh-HK",
        isPartOf: { "@id": `${SITE.url}/#website` },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "首頁", item: canonicalUrl("/") },
          { "@type": "ListItem", position: 2, name: "香港屋苑寬頻比較", item: canonicalUrl("/estates") },
          { "@type": "ListItem", position: 3, name: page.estate.name, item: url },
        ],
      },
      {
        "@type": "FAQPage",
        "@id": `${url}#faq`,
        mainEntity: estateFaqMainEntity(page),
      },
    ],
  };
}

function escapeXml(value: string): string {
  return value.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
}

export function renderSitemapXml(
  origin: string = DEFAULT_SEO_ORIGIN,
  extra: readonly SitemapPage[] = [],
): string {
  const host = seoOrigin(origin);
  const urls = [...SITEMAP_PAGES, ...extra].map((page) => {
    const loc = escapeXml(`${host}${page.path}`);
    const lastmod = sitemapLastmod(page.path);
    const lastmodXml = lastmod ? `<lastmod>${lastmod}</lastmod>` : "";
    return `  <url><loc>${loc}</loc>${lastmodXml}<changefreq>${page.changefreq}</changefreq><priority>${page.priority}</priority></url>`;
  });
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join("\n")}\n</urlset>\n`;
}

/**
 * Public marketing paths, plus the private paths every crawler must skip.
 * A named user-agent group does not inherit `User-agent: *`, so citation
 * bots repeat this list in their own groups.
 * `public/robots.txt` must stay byte-identical to `renderRobotsTxt()`.
 */
const PUBLIC_ROBOTS_RULES = [
  "Allow: /",
  "Allow: /plans",
  "Allow: /estates",
  "Allow: /guides",
  "Allow: /tech-news",
  "Allow: /about",
  "Disallow: /brand",
  "Disallow: /tech-news/desk",
  "Disallow: /offers/",
  "Disallow: /go/",
  "Disallow: /__grok/",
  "Disallow: /api/",
] as const;

/**
 * AI search and citation crawlers. They may read public pages (same rules as
 * `User-agent: *`) so answer engines can cite them. A previous blanket
 * `Disallow: /` blocked GEO citations; that was broader than stopping
 * abusive scrapers.
 */
export const AI_CITATION_USER_AGENTS = [
  "GPTBot",
  "ChatGPT-User",
  "OAI-SearchBot",
  "PerplexityBot",
  "Perplexity-User",
  "ClaudeBot",
  "anthropic-ai",
  "Google-Extended",
] as const;

/**
 * Scrape-heavy or training-corpus crawlers. Full-site disallow. These are
 * not the citation bots used for GEO answers.
 *
 * - Bytespider: ByteDance training crawl
 * - CCBot: Common Crawl dataset scraper
 * - Amazonbot: Amazon crawl, not an answer-engine citation bot
 * - meta-externalagent / FacebookBot: Meta fetch agents, not GEO citation crawlers
 *
 * Search crawlers (Googlebot, AdsBot, Bingbot) stay on `User-agent: *`.
 */
export const BLOCKED_SCRAPER_USER_AGENTS = [
  "Bytespider",
  "CCBot",
  "Amazonbot",
  "meta-externalagent",
  "FacebookBot",
] as const;

function robotsGroup(agent: string, rules: readonly string[]): string[] {
  return [`User-agent: ${agent}`, ...rules, ""];
}

export function renderRobotsTxt(origin: string = DEFAULT_SEO_ORIGIN): string {
  const host = seoOrigin(origin);
  return [
    ...robotsGroup("*", PUBLIC_ROBOTS_RULES),
    ...AI_CITATION_USER_AGENTS.flatMap((agent) => robotsGroup(agent, PUBLIC_ROBOTS_RULES)),
    ...BLOCKED_SCRAPER_USER_AGENTS.flatMap((agent) => robotsGroup(agent, ["Disallow: /"])),
    `Sitemap: ${host}/sitemap.xml`,
    "",
  ].join("\n");
}

export const SITEMAP_CONTENT_TYPE = "application/xml; charset=utf-8";
export const ROBOTS_CONTENT_TYPE = "text/plain; charset=utf-8";
export const SEO_CACHE_CONTROL = "public, max-age=3600";
