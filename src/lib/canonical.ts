/**
 * Official canonical host helpers. Kept separate from sitemap generation so
 * homepage / shell do not load the full estate catalogue on first paint.
 */
import type { Category } from "./plans.ts";
import { contentLastmod } from "./content-lastmod.ts";
import { SITE, siteFaq, PLANS_BROADBAND_H1, plansBroadbandLead } from "./site.ts";

export const DEFAULT_SEO_ORIGIN = "https://www.chaiquote.hk";

/** Production Vercel aliases only — never *.vercel.app preview hosts. */
export const LEGACY_PRODUCTION_HOSTS = [
  "chaiquote.vercel.app",
  "www.chaiquote.vercel.app",
] as const;

export function requestHostname(hostHeader: string | null | undefined): string {
  return String(hostHeader ?? "")
    .split(",")[0]
    .trim()
    .split(":")[0]
    .toLowerCase();
}

export function isLegacyProductionHost(hostHeader: string | null | undefined): boolean {
  return (LEGACY_PRODUCTION_HOSTS as readonly string[]).includes(requestHostname(hostHeader));
}

/** Absolute official URL for a site path (`/` → https://www.chaiquote.hk/). */
export function canonicalUrl(pathname: string): string {
  const raw = pathname.trim() || "/";
  const withSlash = raw.startsWith("/") ? raw : `/${raw}`;
  const path = withSlash === "/" ? "/" : withSlash.replace(/\/+$/, "");
  return `${DEFAULT_SEO_ORIGIN}${path}`;
}

/** File-route id for `/plans/$planId`. That route owns the catalogue canonical. */
export const PLAN_DETAIL_ROUTE_ID = "/plans_/$planId";

/**
 * Absolute canonical for the leaf match, or `undefined` when the leaf route
 * emits its own. Plan detail must not also get a root tag: the URL slug can
 * differ from `plan.id` (retired aliases), and two `rel=canonical` values
 * make Google drop both ("duplicate without user-selected canonical").
 */
export function canonicalUrlFromMatches(
  matches: ReadonlyArray<{
    pathname?: string;
    search?: Record<string, unknown>;
    routeId?: string;
  }>,
): string | undefined {
  const last = [...matches].at(-1);
  if (last?.routeId === PLAN_DETAIL_ROUTE_ID) return undefined;
  const path = last?.pathname ?? "/";
  if (path === "/plans" || path === "/plans/") {
    return canonicalUrl(plansCategoryPath(last?.search?.cat));
  }
  return canonicalUrl(path);
}

/**
 * In-app apex→www 301 skips Digital Asset Links and the web manifest.
 * vercel.json uses the same skip. A Vercel Domains redirect (HTTP 308) still
 * runs before both; while that dashboard redirect is on, apex never reaches
 * this function. The TWA launches https://www.chaiquote.hk/ and also trusts
 * https://chaiquote.hk once assetlinks is HTTP 200 there.
 */
const TWA_UNREDIRECTED_PATHS = new Set([
  "/.well-known/assetlinks.json",
  "/manifest.webmanifest",
]);

/** 301 Location for the official www host, or null when this request should stay. */
export function canonicalRedirectLocation(
  requestUrl: URL,
  hostHeader?: string | null,
): string | null {
  if (TWA_UNREDIRECTED_PATHS.has(requestUrl.pathname)) return null;
  const host = requestHostname(hostHeader ?? requestUrl.host);
  if (host === "chaiquote.hk" || isLegacyProductionHost(hostHeader ?? requestUrl.host)) {
    return `${DEFAULT_SEO_ORIGIN}${requestUrl.pathname}${requestUrl.search}`;
  }
  return null;
}

/**
 * 301 `/plans` without `cat` onto the broadband hub.
 * Keep `q` / `estate` / other params — a vercel.json destination that already
 * contains `?cat=` would drop them and empty Google sitelinks search.
 */
export function plansCatRedirectLocation(url: URL): string | null {
  const path = url.pathname.replace(/\/+$/, "") || "/";
  if (path !== "/plans") return null;
  const cat = url.searchParams.get("cat");
  if (cat === "broadband" || cat === "home5g" || cat === "mobile" || cat === "business") {
    return null;
  }
  const next = new URL(url.href);
  next.pathname = "/plans";
  next.searchParams.set("cat", "broadband");
  return `${next.pathname}${next.search}`;
}

export function seoOrigin(origin: string = DEFAULT_SEO_ORIGIN): string {
  const host = origin.replace(/\/+$/, "");
  if (host === "https://chaiquote.hk" || host === "http://chaiquote.hk") {
    return "https://www.chaiquote.hk";
  }
  return host;
}

/** Runtime origin: SEO_ORIGIN override, else the official www host. */
export function runtimeSeoOrigin(): string {
  const override =
    (typeof process !== "undefined" ? process.env.SEO_ORIGIN?.trim() : "") || "";
  return seoOrigin(override || DEFAULT_SEO_ORIGIN);
}

const CATEGORY_PATHS: Record<Category, string> = {
  broadband: "/plans?cat=broadband",
  home5g: "/plans?cat=home5g",
  mobile: "/plans?cat=mobile",
  business: "/plans?cat=business",
};

export function plansCategoryPath(cat: unknown): string {
  if (cat === "home5g" || cat === "mobile" || cat === "business" || cat === "broadband") {
    return CATEGORY_PATHS[cat];
  }
  return CATEGORY_PATHS.broadband;
}

/** zh-HK share/SEO copy. Query first, 齊Quote last. Never add 最抵／最低／最平. */
export type SeoCopy = {
  title: string;
  description: string;
};

/** `2026-10-25` or `2026年10月` → `2026年10月`. Falls back to the year only. */
export function catalogueMonthLabel(stamp: string = SITE.updated): string {
  const iso = /^(\d{4})-(\d{2})/.exec(stamp);
  if (iso) return `${iso[1]}年${Number(iso[2])}月`;
  const zh = /^(\d{4})年(\d{1,2})月/.exec(stamp);
  if (zh) return `${zh[1]}年${Number(zh[2])}月`;
  const year = /^(\d{4})/.exec(stamp);
  return year ? `${year[1]}年` : "2026年";
}

export const HOME_SEO = {
  title: "香港寬頻報價2026｜1000M月費比較｜公屋居屋私樓村屋｜齊Quote",
  get description() {
    return `${catalogueMonthLabel()}可以一次過比較1000M光纖月費，公屋、居屋、私樓同村屋分開列。想對2500M或者查屋苑覆蓋，可以入去格價。實際價錢同安裝以電訊商確認為準。`;
  },
} satisfies SeoCopy;

export const HOME_SEO_TITLE = HOME_SEO.title;

export const ABOUT_SEO = {
  title: "齊Quote｜關於我們",
  description: `齊Quote 唔係電訊商官網或附屬機構。用公開市場資料整理參考月費，用家自己比較、自己揀計劃，實際以電訊商確認為準。`,
} as const satisfies SeoCopy;

export const PRIVACY_SEO = {
  title: "齊Quote｜私隱政策",
  description: "了解齊Quote 點樣收集同使用查核報價所需資料，以及你嘅查閱同改正權。",
} as const satisfies SeoCopy;

export const GUIDES_SEO = {
  title: "寬頻報價攻略｜光纖、村屋同5G家居月費｜齊Quote",
  get description() {
    return `${catalogueMonthLabel()}嘅寬頻同手機攻略：點比較光纖月費、村屋同5G家居，再查覆蓋。內容僅供參考，實際條款同安裝以電訊商確認為準。`;
  },
} satisfies SeoCopy;

export const CATEGORY_SEO: Record<Category, SeoCopy> = {
  broadband: {
    title: `${PLANS_BROADBAND_H1}｜齊Quote`,
    /** 搜尋結果摘要跟內容改動日。頁面上嘅「資料更新」跟香港曆日。 */
    get description() {
      return plansBroadbandLead("zh", contentLastmod("/plans?cat=broadband"));
    },
  },
  home5g: {
    title: "5G家居寬頻報價｜免拉線月費比較｜齊Quote",
    get description() {
      return `${catalogueMonthLabel()}比較5G家居寬頻月費，適合未有光纖或者想免拉線嘅地址。可以同光纖一齊睇，再查覆蓋。實際速度以電訊商確認為準。`;
    },
  },
  mobile: {
    title: "齊Quote｜手機月費報價",
    description:
      "一次過比較香港 5G／4.5G 手機月費同攜號轉台報價，列出數據、合約期同通話分鐘。所列月費僅供參考，實際月費、數據用量同轉台條款以電訊商確認為準。",
  },
  business: {
    title: "齊Quote｜商業寬頻報價",
    description:
      "一次過比較香港商業寬頻報價，適合店舖、寫字樓同工作室，列出速度同合約期。所列月費僅供參考，實際價格、覆蓋、固定 IP 同安裝以電訊商確認為準。",
  },
};

/** The eight public surfaces whose share titles/descriptions are locked. */
export const LOCKED_PAGE_SEO = [
  { path: "/", ...HOME_SEO },
  { path: "/plans?cat=broadband", ...CATEGORY_SEO.broadband },
  { path: "/plans?cat=home5g", ...CATEGORY_SEO.home5g },
  { path: "/plans?cat=mobile", ...CATEGORY_SEO.mobile },
  { path: "/plans?cat=business", ...CATEGORY_SEO.business },
  { path: "/about", ...ABOUT_SEO },
  { path: "/privacy", ...PRIVACY_SEO },
  { path: "/guides", ...GUIDES_SEO },
] as const;

/**
 * 404 document head. Matches the root `notFoundComponent` copy
 * (`messages.notFound` / `notFoundLead`) and `X-Robots-Tag: noindex, follow`.
 * Do not use the homepage title or `index,follow` here.
 */
export const NOT_FOUND_SEO = {
  title: "搵唔到呢頁｜齊Quote",
  description: "呢個計劃或者攻略可能已經唔喺度。",
  robots: "noindex,follow",
} as const satisfies SeoCopy & { robots: "noindex,follow" };

export const INDEXABLE_ROBOTS = "index,follow" as const;

type NotFoundMatch = {
  /** Installed TanStack Router / Start (1.170) marks the root 404 boundary this way. */
  _notFound?: boolean;
  /** Newer router-core builds expose the same flag as `globalNotFound`. */
  globalNotFound?: boolean;
  status?: string;
};

/** Root not-found boundary sets `_notFound` / `globalNotFound`; nested boundaries use status. */
export function isNotFoundDocument(matches: ReadonlyArray<NotFoundMatch>): boolean {
  return matches.some(
    (match) =>
      match._notFound === true || match.globalNotFound === true || match.status === "notFound",
  );
}

export function documentRobots(matches: ReadonlyArray<NotFoundMatch>): "noindex,follow" | "index,follow" {
  return isNotFoundDocument(matches) ? NOT_FOUND_SEO.robots : INDEXABLE_ROBOTS;
}

export function documentFallbackTitle(matches: ReadonlyArray<NotFoundMatch>): string {
  return isNotFoundDocument(matches) ? NOT_FOUND_SEO.title : `${SITE.name} · ${SITE.tagline}`;
}

export function notFoundHead(): { meta: ShareMeta[] } {
  return {
    meta: [
      { title: NOT_FOUND_SEO.title },
      { name: "description", content: NOT_FOUND_SEO.description },
      { name: "robots", content: NOT_FOUND_SEO.robots },
    ],
  };
}

type ShareMeta =
  | { title: string }
  | { name: string; content: string }
  | { property: string; content: string };

/** Title, description, Open Graph, and Twitter tags for a locked SEO surface. */
export function shareHead(seo: SeoCopy, url?: string): {
  meta: ShareMeta[];
  links?: { rel: string; href: string }[];
} {
  const meta: ShareMeta[] = [
    { title: seo.title },
    { name: "description", content: seo.description },
    { property: "og:type", content: "website" },
    { property: "og:locale", content: "zh_HK" },
    { property: "og:site_name", content: SITE.name },
    { property: "og:title", content: seo.title },
    { property: "og:description", content: seo.description },
    { name: "twitter:title", content: seo.title },
    { name: "twitter:description", content: seo.description },
  ];
  if (url) meta.push({ property: "og:url", content: url });
  return url ? { meta, links: [{ rel: "canonical", href: url }] } : { meta };
}

/** Organization node shared by the homepage graph and /about. One `@id` only. */
export function organizationJsonLd() {
  return {
    "@type": "Organization",
    "@id": `${SITE.url}/#organization`,
    name: SITE.name,
    alternateName: ["ChaiQuote", "齊Quote寬頻報價", "齊Quote電訊報價"],
    url: SITE.url,
    sameAs: SITE.sameAs,
    logo: { "@type": "ImageObject", url: `${SITE.url}/icon-512.png` },
    image: `${SITE.url}/icon-512.png`,
    email: SITE.leadEmail,
    telephone: `+${SITE.whatsappE164}`,
    contactPoint: {
      "@type": "ContactPoint",
      telephone: "+852-6309-9966",
      email: SITE.leadEmail,
      contactType: "customer support",
      areaServed: "HK",
      availableLanguage: ["zh-HK", "en"],
    },
    significantLink: [`${SITE.url}/about`, `${SITE.url}/privacy`],
    description: SITE.description,
    areaServed: { "@type": "Country", name: "HK" },
  };
}

/** About page document: the homepage Organization node, with page context. */
export function aboutJsonLd() {
  return {
    "@context": "https://schema.org",
    ...organizationJsonLd(),
  };
}

/** Homepage graph. Lives here so `/` does not import the estate catalogue. FAQPage follows `siteFaq(locale)`. */
export function homeJsonLd(locale: "zh" | "en" = "zh") {
  return {
    "@context": "https://schema.org",
    "@graph": [
      organizationJsonLd(),
      {
        "@type": "WebSite",
        "@id": `${SITE.url}/#website`,
        name: SITE.name,
        url: SITE.url,
        inLanguage: "zh-HK",
        alternateName: ["齊Quote寬頻報價", "齊Quote電訊報價"],
        description: HOME_SEO.description,
        publisher: { "@id": `${SITE.url}/#organization` },
        potentialAction: {
          "@type": "SearchAction",
          target: {
            "@type": "EntryPoint",
            urlTemplate: `${SITE.url}/plans?q={search_term_string}`,
          },
          "query-input": "required name=search_term_string",
        },
      },
      {
        "@type": "FAQPage",
        "@id": `${SITE.url}/#faq`,
        mainEntity: siteFaq(locale).map((item) => ({
          "@type": "Question",
          name: item.q,
          acceptedAnswer: { "@type": "Answer", text: item.a },
        })),
      },
    ],
  };
}
