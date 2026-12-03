import type { AddressHit } from "./address-search.ts";
import { estateDistrictGuide, estatePagesByDistrict, getEstatePageByName, isIndexableEstatePage, type EstatePage } from "./estate-pages.ts";
import { isNewIntakeEstate } from "./estate-new-intake.ts";
import { compact, ESTATES, estateEnglishName, parentEstate, type Estate } from "./estates.ts";
import { MESSAGES, type Locale, type MessageKey } from "./messages.ts";
import { newIntakeCards } from "./new-intake-page.ts";
import { isTransitionalHousingEstate } from "./transitional-housing.ts";

/**
 * Public reference bands for the estate index. These are the only prices the
 * page may cite. They are not computed from a plan card.
 * HKBN flash cards hkbn-ftth-1000-24m-0-flash and hkbn-ftth-1000-36m-63-flash
 * are ignored when deciding whether a named new-intake baseline applies.
 */
export const PUBLIC_HOS_BAND_ZH = "公居屋 1000M 約 HK$58–$98";
export const INTAKE_BAND_ZH = "指定新入伙牌面 HK$75／月";
export const PRIVATE_BAND_ZH = "私樓 1000M 約 HK$88–$109";
export const VILLAGE_BAND_ZH = "村屋指定地址優惠牌面 HK$218／月";

export const PUBLIC_HOS_BAND_EN = "Public and HOS 1000M about HK$58–$98";
export const INTAKE_BAND_EN = "Named new-intake listed rate HK$75/month";
export const PRIVATE_BAND_EN = "Private 1000M about HK$88–$109";
export const VILLAGE_BAND_EN = "Village specified-address listed promotional rate HK$218/month";

export const WA_FALLBACK_ZH =
  "搵唔到你座單幢樓、唐樓或村屋門牌？WhatsApp 6309 9966 報地址免費查覆蓋";
export const WA_FALLBACK_EN =
  "Can't find your single block, tenement or village address? WhatsApp 6309 9966 and send the address for a free coverage check.";

export const SHOWCASE_CTA_ZH = "睇呢個屋苑嘅計劃 →";
export const SHOWCASE_CTA_EN = "See this estate's plans →";

/** Named-intake baseline is the public HK$75 band, never a card's own fee. */
const INTAKE_BASELINE_FEE = 75;
const EXCLUDED_STARTING_PRICE_PLANS = new Set([
  "hkbn-ftth-1000-24m-0-flash",
  "hkbn-ftth-1000-36m-63-flash",
]);

const INTAKE_CARDS = new Map(newIntakeCards().map((card) => [card.name, card]));

export type EstateIndexChip = "all" | "intake" | "public" | "hos" | "private" | "light" | "village";

export type EstateIndexDistrict = {
  district: string;
  dedicated: EstatePage[];
  ordinary: EstatePage[];
};

export type ShowcaseId = "intake" | "private" | "public" | "village";

export type ShowcaseEstate = {
  name: string;
  estate: Estate;
  page?: EstatePage;
  href: string;
  kind: "estate" | "plans";
};

export type ShowcaseGroup = {
  id: ShowcaseId;
  titleZh: string;
  titleEn: string;
  leadZh: string;
  leadEn: string;
  estates: ShowcaseEstate[];
};

const INTAKE_NAMES = [
  "曉茵邨",
  "高宏苑",
  "滿田邨",
  "古雋邨",
  "樂嶺都匯",
  "世運道簡約公屋",
  "柴灣常安街簡約公屋",
  "攸壆路簡約公屋",
  "彩興路簡約公屋",
  "啟鑽苑",
  "朗天苑",
  "兆翠苑",
  "安樺苑",
  "錦柏苑",
  "清濤苑",
  "裕興苑",
] as const;

const PRIVATE_NAMES = [
  "太古城",
  "天水圍嘉湖山莊",
  "沙田第一城",
  "黃埔花園",
  "美孚新邨",
  "日出康城",
  "海怡半島",
  "名城",
  "麗港城",
  "杏花邨",
  "淘大花園",
  "YOHO Town",
  "愉景灣",
  "新都城",
  "南豐新邨",
  "瓏門",
] as const;

const PUBLIC_NAMES = [
  "天耀邨",
  "天瑞邨",
  "瀝源邨",
  "禾輋邨",
  "秀茂坪邨",
  "觀塘邨",
  "葵涌邨",
  "良景邨",
  "朗屏邨",
  "黃大仙下邨",
  "慈雲山邨",
  "華富邨",
  "彩雲邨",
  "水泉澳邨",
  "石硤尾邨",
  "東涌逸東邨",
] as const;

const VILLAGE_NAMES = [
  "九華徑",
  "大生圍",
  "落馬洲",
  "八鄉上村",
  "九肚村",
  "亞公角漁民新村",
  "丹竹坑",
  "烏石角",
  "東涌馬灣涌",
  "梅窩舊村",
  "烏蛟騰",
  "大埔大窩",
  "荃灣新村",
  "馬灣大街村南",
  "西貢海傍街",
  "青山村",
] as const;

export const BRAND_GUIDES = [
  { href: "/guides/hkbn-broadband-plans", labelZh: "香港寬頻", labelEn: "HKBN" },
  { href: "/guides/netvigator-broadband-plans", labelZh: "網上行", labelEn: "Netvigator" },
  { href: "/guides/cmhk-broadband-plans", labelZh: "中國移動香港", labelEn: "CMHK" },
  { href: "/guides/hgc-broadband-plans", labelZh: "HGC 環電", labelEn: "HGC" },
  { href: "/guides/icable-broadband-plans", labelZh: "有線寬頻", labelEn: "i-CABLE" },
] as const;

export const HOUSING_GUIDES = [
  { href: "/guides/public-hos-fees", labelZh: "公屋／居屋 1000M 參考月費", labelEn: "Public and HOS 1000M fees" },
  { href: "/guides/private-1000-fees", labelZh: "私樓 1000M 參考月費", labelEn: "Private 1000M fees" },
  { href: "/guides/village-fees", labelZh: "村屋光纖月費", labelEn: "Village fibre fees" },
] as const;

const GUIDE_LABEL_EN: Record<string, string> = {
  "tin-shui-wai": "Tin Shui Wai broadband",
  "ma-on-shan": "Ma On Shan broadband",
  "tseung-kwan-o": "Tseung Kwan O broadband",
  "sha-tin": "Sha Tin broadband",
  "kwun-tong": "Kwun Tong broadband",
  "tuen-mun": "Tuen Mun broadband",
  "yuen-long": "Yuen Long broadband",
  "public-hos-fees": "Public and HOS 1000M fees",
  "private-1000-fees": "Private 1000M fees",
  "village-fees": "Village fibre fees",
};

export type EstateIndexFaq = { q: string; a: string };

export const ESTATE_INDEX_FAQ_ZH: readonly EstateIndexFaq[] = [
  {
    q: "同一個屋苑點解用參考帶，而唔係一個最低月費？",
    a: "公屋、居屋、私樓同村屋唔可以共用一個價。公開參考帶係：公居屋 1000M 約 HK$58–$98；指定新入伙牌面 HK$75／月；私樓 1000M 約 HK$88–$109；村屋指定地址優惠牌面 HK$218／月。呢啲係樓類參考，唔係你座樓嘅保證價。實際覆蓋、合約期同安裝以電訊商確認為準。",
  },
  {
    q: "指定新入伙牌面 HK$75／月係咪所有新樓都有？",
    a: "唔係。指定新入伙牌面 HK$75／月只適用於電訊商名單內嘅新入伙屋苑，月費通常會平過同一樓類嘅一般計劃。名單以外嘅屋苑用返所屬樓類嘅參考帶，唔會借用其他屋苑嘅月費。",
  },
  {
    q: "村屋、單幢樓同唐樓搵唔到門牌，點查覆蓋？",
    a: "可以 WhatsApp 6309 9966 報地址免費查覆蓋。村屋要核對門牌，先知道計唔計到指定地址優惠。村屋指定地址優惠牌面 HK$218／月，唔等於所有村屋都係呢個價。",
  },
  {
    q: "公屋一座樓點解喺地區名單睇唔到？",
    a: "公屋單座如果個名以「樓」或「閣」結尾，而又屬於一個屋邨或屋苑，地區名單會收喺所屬屋苑下面，避免同一屋邨重複出幾十個入口。喺上面搜尋打座名，仍然會搵到所屬屋苑。",
  },
];

export const ESTATE_INDEX_FAQ_EN: readonly EstateIndexFaq[] = [
  {
    q: "Why does an estate show a reference band instead of one lowest monthly fee?",
    a: "Public housing, HOS, private estates and village houses do not share one fee. The public reference bands are: public and HOS 1000M about HK$58–$98; named new-intake listed rate HK$75/month; private 1000M about HK$88–$109; village specified-address listed promotional rate HK$218/month. These are housing-type references, not a guaranteed fee for your building. Coverage, contract length and installation are confirmed by the carrier.",
  },
  {
    q: "Does the named new-intake listed rate of HK$75/month apply to every new estate?",
    a: "No. The named new-intake listed rate of HK$75/month applies only to estates on the carrier's list, and the fee is often lower than the ordinary plan for the same housing type. Estates outside that list use their own housing-type band. A fee is not borrowed from another estate.",
  },
  {
    q: "How do I check coverage for a village house, a single block or a tenement?",
    a: "WhatsApp 6309 9966 and send the address for a free coverage check. A village address has to be checked before anyone can say whether the specified-address promo applies. The village specified-address listed promotional rate of HK$218/month is not the fee at every village house.",
  },
  {
    q: "Why is a single public-housing block missing from the district list?",
    a: "A public-housing block whose name ends with 樓 or 閣, and which belongs to an estate, is kept under that estate in the district list so the same estate is not repeated as dozens of entries. Type the block name in the search above and the parent estate still comes up.",
  },
];

export function estateIndexFaq(locale: Locale): readonly EstateIndexFaq[] {
  return locale === "en" ? ESTATE_INDEX_FAQ_EN : ESTATE_INDEX_FAQ_ZH;
}

export function isLightPublicHousing(estate: { name: string; aliases?: readonly string[] }): boolean {
  if (estate.name.includes("簡約公屋")) return true;
  return (estate.aliases ?? []).some((alias) => alias.includes("簡約公屋") || alias.includes("LPH"));
}

/** Public-housing 樓／閣 rows that already belong to a parent estate. */
export function isHiddenPublicBlock(estate: Estate): boolean {
  return estate.housing === "public" && /[樓閣]$/.test(estate.name) && Boolean(parentEstate(estate));
}

function showsIntakeBaseline(estate: Estate): boolean {
  const card = INTAKE_CARDS.get(estate.name);
  if (!card) return false;
  return card.offers.some(
    (offer) => offer.monthlyFee === INTAKE_BASELINE_FEE && !EXCLUDED_STARTING_PRICE_PLANS.has(offer.id),
  );
}

export function referenceBand(estate: Estate, locale: Locale = "zh"): string | undefined {
  if (showsIntakeBaseline(estate)) return locale === "en" ? INTAKE_BAND_EN : INTAKE_BAND_ZH;
  if (isTransitionalHousingEstate(estate) || isLightPublicHousing(estate)) return undefined;
  if (estate.housing === "village") return locale === "en" ? VILLAGE_BAND_EN : VILLAGE_BAND_ZH;
  if (estate.housing === "private") return locale === "en" ? PRIVATE_BAND_EN : PRIVATE_BAND_ZH;
  if (estate.housing === "public" || estate.housing === "hos") return locale === "en" ? PUBLIC_HOS_BAND_EN : PUBLIC_HOS_BAND_ZH;
  return undefined;
}

const HOUSING_KEY = {
  public: "housingPublic",
  hos: "housingHos",
  private: "housingPrivate",
  village: "housingVillage",
} as const satisfies Record<Estate["housing"], MessageKey>;

export function housingPhrase(estate: Estate, locale: Locale = "zh"): string {
  if (isTransitionalHousingEstate(estate)) return locale === "en" ? "Transitional housing" : "過渡性房屋";
  if (isLightPublicHousing(estate)) return locale === "en" ? "Light Public Housing" : "簡約公屋";
  return MESSAGES[locale][HOUSING_KEY[estate.housing]];
}

export function estateMatchesChip(estate: Estate, chip: EstateIndexChip): boolean {
  if (isHiddenPublicBlock(estate)) return false;
  if (chip === "all") return true;
  if (chip === "intake") return isNewIntakeEstate(estate.name);
  if (chip === "light") return isLightPublicHousing(estate) || isTransitionalHousingEstate(estate);
  if (chip === "public") {
    return estate.housing === "public" && !isLightPublicHousing(estate) && !isTransitionalHousingEstate(estate);
  }
  return estate.housing === chip;
}

function byName(pages: readonly EstatePage[]): EstatePage[] {
  return [...pages].sort((a, b) => a.estate.name.localeCompare(b.estate.name, "zh-Hant"));
}

export function estateIndexDistricts(chip: EstateIndexChip = "all"): EstateIndexDistrict[] {
  return estatePagesByDistrict()
    .map((group) => {
      const pages = group.pages.filter((page) => estateMatchesChip(page.estate, chip));
      return {
        district: group.district,
        dedicated: byName(pages.filter((page) => isIndexableEstatePage(page))),
        ordinary: byName(pages.filter((page) => !isIndexableEstatePage(page))),
      };
    })
    .filter((group) => group.dedicated.length + group.ordinary.length > 0);
}

export function plansSearchHref(estate: Estate): string {
  const params = new URLSearchParams({
    cat: "broadband",
    housing: estate.housing,
    estate: estate.name,
  });
  return `/plans?${params.toString()}`;
}

function catalogueEstate(name: string): Estate {
  const estate = ESTATES.find((item) => item.name === name);
  if (!estate) throw new Error(`Estate index names a catalogue row that does not exist: ${name}`);
  return estate;
}

function showcaseEstate(name: string): ShowcaseEstate {
  const estate = catalogueEstate(name);
  const page = getEstatePageByName(name);
  if (page && isIndexableEstatePage(page)) {
    return { name, estate, page, href: `/estates/${page.slug}`, kind: "estate" };
  }
  return { name, estate, page, href: plansSearchHref(estate), kind: "plans" };
}

function showcaseGroup(
  id: ShowcaseId,
  titleZh: string,
  titleEn: string,
  leadZh: string,
  leadEn: string,
  names: readonly string[],
): ShowcaseGroup {
  return {
    id,
    titleZh,
    titleEn,
    leadZh,
    leadEn,
    estates: names.map(showcaseEstate),
  };
}

export const ESTATE_SHOWCASES: readonly ShowcaseGroup[] = [
  showcaseGroup(
    "intake",
    "新入伙焦點",
    "New-intake focus",
    "呢啲新入伙屋苑喺電訊商名單入面，有指定新入伙參考帶。只適用於名單內地址。",
    "These new-intake estates are on a carrier list and use the named new-intake reference band. It applies only to listed addresses.",
    INTAKE_NAMES,
  ),
  showcaseGroup(
    "private",
    "熱搜私人屋苑",
    "Popular private estates",
    "私樓用私樓參考帶，唔好用公屋、居屋或者村屋月費去估。",
    "Private estates use the private reference band. Public, HOS and village fees do not apply.",
    PRIVATE_NAMES,
  ),
  showcaseGroup(
    "public",
    "大型公屋／居屋",
    "Large public housing and HOS",
    "大型公屋同居屋用公居屋參考帶。單座樓名收喺所屬屋苑下面。",
    "Large public housing and HOS estates use the public and HOS reference band. Single blocks stay under the parent estate.",
    PUBLIC_NAMES,
  ),
  showcaseGroup(
    "village",
    "村屋光纖熱點",
    "Village fibre spots",
    "村屋用指定地址優惠參考帶。村屋指定地址優惠牌面 HK$218／月，唔等於所有村屋都係呢個價，要報門牌先核對。",
    "Village houses use the specified-address reference band. The listed promotional rate HK$218/month is not the fee at every village house. The address has to be checked.",
    VILLAGE_NAMES,
  ),
];

export type GeoEstateRow = {
  name: string;
  estate: Estate;
  href: string;
  district: string;
  housing: string;
  band: string;
  guideHref: string;
  guideLabel: string;
  brandHref: string;
  brandLabel: string;
};

const GEO_NAMES = [
  "天耀邨",
  "太古城",
  "沙田第一城",
  "天水圍嘉湖山莊",
  "曉茵邨",
  "高宏苑",
  "日出康城",
  "瀝源邨",
  "良景邨",
  "東涌逸東邨",
  "九華徑",
  "西貢海傍街",
] as const;

export function geoEstateRows(locale: Locale = "zh"): GeoEstateRow[] {
  return GEO_NAMES.map((name, index) => {
    const item = showcaseEstate(name);
    const guide = estateDistrictGuide(item.estate);
    const housingGuide =
      item.estate.housing === "village"
        ? HOUSING_GUIDES[2]
        : item.estate.housing === "private"
          ? HOUSING_GUIDES[1]
          : HOUSING_GUIDES[0];
    const guideHref = guide ? `/guides/${guide.slug}` : housingGuide.href;
    const guideLabel = guide
      ? locale === "en"
        ? (GUIDE_LABEL_EN[guide.slug] ?? guide.label)
        : guide.label
      : locale === "en"
        ? housingGuide.labelEn
        : housingGuide.labelZh;
    const brand = BRAND_GUIDES[index % BRAND_GUIDES.length]!;
    const band = referenceBand(item.estate, locale) ?? (locale === "en" ? "Confirm the address with the carrier" : "要電訊商確認地址");
    return {
      name,
      estate: item.estate,
      href: item.href,
      district: item.estate.area && item.estate.area !== item.estate.district ? `${item.estate.district}${item.estate.area}` : item.estate.district,
      housing: housingPhrase(item.estate, locale),
      band,
      guideHref,
      guideLabel,
      brandHref: brand.href,
      brandLabel: locale === "en" ? brand.labelEn : brand.labelZh,
    };
  });
}

export const GEO_CONCLUSION_ZH =
  "香港家居光纖冇一條適用所有樓類嘅月費。公居屋 1000M 約 HK$58–$98；指定新入伙牌面 HK$75／月，只限電訊商名單內嘅新入伙屋苑；私樓 1000M 約 HK$88–$109；村屋指定地址優惠牌面 HK$218／月，唔等於所有村屋都係呢個價。下表係目錄入面嘅例子，連去該屋苑同相關攻略。";

export const GEO_CONCLUSION_EN =
  "Hong Kong home fibre does not have one fee for every housing type. Public and HOS 1000M is about HK$58–$98. The named new-intake listed rate is HK$75/month and only covers estates on a carrier list. Private 1000M is about HK$88–$109. Village houses have a listed promotional rate of HK$218/month, which is not the fee at every village house. The table below is a sample from the directory, with links to the estate and the related guide.";

export const GEO_CAVEAT_ZH =
  "合約期唔係一律 24 個月。公居屋帶入面，有一條有線指定屋苑例子係 HK$58／月、48 個月，另有香港寬頻 36 個月 HK$98。私樓帶入面，有一條有線私人樓宇例子係 HK$88／月、36 個月，另有香港寬頻 24 個月 HK$109。村屋指定地址優惠係中國移動香港村屋 1000M、24 個月牌面 HK$218／月，同系列正價為 HK$378。以上只係站內列出嘅參考，唔係排名，亦唔代表你座樓一定有。";

export const GEO_CAVEAT_EN =
  "Contract length is not always 24 months. Inside the public and HOS band, one listed i-CABLE designated-estate example is HK$58 a month for 48 months, and HKBN is HK$98 for 36 months. Inside the private band, one listed i-CABLE private-building example is HK$88 a month for 36 months, and HKBN is HK$109 for 24 months. The village specified-address promo is CMHK village 1000M at HK$218 for 24 months; the list price in the same series is HK$378. These are examples listed on this site, not a ranking, and they do not mean your building has them.";

export function promoteHiddenBlockHit(hit: AddressHit): AddressHit {
  const known = ESTATES.find((estate) => estate.name === hit.name) ?? undefined;
  if (!known || !isHiddenPublicBlock(known)) return hit;
  const parent = parentEstate(known);
  if (!parent) return hit;
  return {
    ...hit,
    key: `local:${parent.name}`,
    name: parent.name,
    nameEN: estateEnglishName(parent),
    district: parent.area ?? parent.district,
    housing: parent.housing,
    address: parent.street ?? "",
    coverageCheck: parent.coverageCheck,
    newIntake: isNewIntakeEstate(parent.name) || undefined,
    source: "local",
  };
}

export function presentSuggestionHits(hits: readonly AddressHit[]): AddressHit[] {
  const out: AddressHit[] = [];
  const seen = new Set<string>();
  for (const hit of hits) {
    const next = promoteHiddenBlockHit(hit);
    const key = compact(next.name);
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(next);
  }
  return out;
}

export function suggestionSubtitle(hit: AddressHit, locale: Locale = "zh"): string {
  const promoted = promoteHiddenBlockHit(hit);
  const estate = ESTATES.find((item) => item.name === promoted.name);
  if (!estate) {
    const housing = promoted.housing ? MESSAGES[locale][HOUSING_KEY[promoted.housing]] : "";
    return [promoted.district, housing].filter(Boolean).join(" · ");
  }
  const place = estate.area ?? estate.district;
  return [place, housingPhrase(estate, locale), referenceBand(estate, locale)].filter(Boolean).join(" · ");
}

export function waFallbackText(locale: Locale): string {
  return locale === "en" ? WA_FALLBACK_EN : WA_FALLBACK_ZH;
}

export type HousingBandRow = { housing: string; band: string; note: string };

export function housingBandRows(locale: Locale = "zh"): HousingBandRow[] {
  if (locale === "en") {
    return [
      { housing: "Public housing and HOS", band: PUBLIC_HOS_BAND_EN, note: "Not one fee for every estate" },
      { housing: "Named new intake", band: INTAKE_BAND_EN, note: "Carrier list only" },
      { housing: "Private", band: PRIVATE_BAND_EN, note: "Not the public or village band" },
      { housing: "Village house", band: VILLAGE_BAND_EN, note: "The address decides whether the promo applies" },
    ];
  }
  return [
    { housing: "公屋、居屋", band: PUBLIC_HOS_BAND_ZH, note: "唔係每個屋邨同一個價" },
    { housing: "指定新入伙", band: INTAKE_BAND_ZH, note: "只限電訊商名單" },
    { housing: "私人樓", band: PRIVATE_BAND_ZH, note: "唔好用公居屋或村屋帶" },
    { housing: "村屋", band: VILLAGE_BAND_ZH, note: "要核對門牌先知道計唔計到" },
  ];
}
