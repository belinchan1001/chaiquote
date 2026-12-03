import { ESTATES, estateDisplayName, estateEnglishName, firstEnglishAlias, parentEstate, placeDisplayName, type Estate } from "./estates.ts";
import { NETVIGATOR_ONLY_ESTATES } from "./estate-new-intake.ts";
import { CONFIRMED_FIBRE_COVERAGE } from "./estate-fibre-coverage.ts";
import { MESSAGES, type Locale, type MessageKey } from "./messages.ts";
import {
  formatFee,
  formatPlanSpeed,
  isIcableDesignatedEstatePlan,
  matchesHousing,
  PLANS,
  PROVIDER_MAP,
  type Housing,
  type Plan,
} from "./plans.ts";
import { filterPlans } from "./plan-filter.ts";
import { DISTRICTS, ESTATE_PAGE_CONTENT_DATE } from "./site.ts";
import { isTransitionalHousingEstate } from "./transitional-housing.ts";

/** First-batch SEO estate pages. Their slugs stay stable. */
export const ESTATE_PAGE_NAMES = [
  "天耀邨",
  "天瑞邨",
  "天慈邨",
  "天盛苑",
  "天華邨",
  "天晴邨",
  "天恒邨",
  "天富苑",
  "天水圍嘉湖山莊",
  "天水圍北",
  "沙田第一城",
  "沙田圍",
  "瀝源邨",
  "禾輋邨",
  "坑口邨",
  "寶林邨",
  "觀塘邨",
  "牛頭角上邨",
  "牛頭角下邨",
  "秀茂坪邨",
  "葵涌邨",
  "良景邨",
  "兆康苑",
  "朗屏邨",
  "太古城",
  "黃埔花園",
  "美孚新邨",
  "黃大仙下邨",
  "黃大仙上邨",
  "慈雲山邨",
] as const;

export const SKIPPED_ESTATE_REQUESTS = [
  { query: "天水圍", reason: "地區／範圍，不是單一屋苑" },
  { query: "沙田", reason: "地區" },
  { query: "將軍澳", reason: "地區" },
  { query: "將軍澳廣場", reason: "資料庫沒有此苑" },
  { query: "荔景", reason: "資料庫沒有此苑" },
  { query: "屯門", reason: "地區" },
  { query: "元朗", reason: "地區" },
] as const;

export const ESTATE_HOUSING_LABEL: Record<Housing, string> = {
  public: "公屋",
  hos: "居屋",
  private: "私樓",
  village: "村屋",
};

const HOUSING_MESSAGE: Record<Housing, MessageKey> = {
  public: "housingPublic",
  hos: "housingHos",
  private: "housingPrivate",
  village: "housingVillage",
};

export type EstatePage = {
  slug: string;
  estate: Estate;
};

function slugFromEstate(estate: Estate): string {
  const fallback = SLUG_FALLBACK[estate.name];
  if (fallback) return fallback;
  const english = firstEnglishAlias(estate);
  const raw = english ?? estate.name;
  const slug = raw
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  if (slug.length >= 3 && /[a-z]/.test(slug)) return slug;
  return uniqueSlug("estate", new Set());
}

const SLUG_FALLBACK: Record<string, string> = {
  彩虹道邨: "choi-hung-road",
  朗天苑: "long-tin-court",
  朗風苑: "long-fung-court",
  匯熙苑: "wui-hei-court",
  影輝苑: "ying-fai-court",
  御景園: "scenic-gardens",
  啟德1號: "kai-tak-1",
  啟陽苑: "kai-yeung-court",
  長亨: "cheung-hang-block",
  裕豐苑: "yu-fung-court",
  坑口村: "hang-hau-village",
  天水圍天華: "tin-hua-tin-shui-wai",
  荃灣新村: "tsuen-wan-san-tsuen",
  海壩南台: "hoi-pa-nam-toi",
  綠悅: "the-greenery-ping-shan",
  宏緻苑: "wang-chi-court",
  盛緻苑: "shing-chi-court",
  日出康城: "lohas-park",
  名城: "festival-city",
  迎海: "double-cove",
  爾巒: "the-reach",
  峻巒: "park-yoho",
  柏傲灣: "the-pavilia",
  御龍山: "the-palazzo-sha-tin",
  恆光街項目: "hang-kwong-street-lph",
  青福里項目: "tsing-fuk-lane-lph",
  欣寶路項目: "yan-po-road-lph",
  鴻鵠臺: "hung-woo-terrace",
  世運道簡約公屋: "olympic-avenue-lph",
  柴灣常安街簡約公屋: "sheung-on-street-lph",
  樂嶺都匯: "lok-ling-hub",
  朗日峰: "long-yat-peak",
  朗天峰: "long-tin-peak",
  朗屏8號: "the-spectra",
  荷李活華庭: "hollywood-terrace",
  怡安閣: "yee-on-court",
  雅麗居: "the-astrid",
  古雋邨: "kwu-chun",
  天鑽: "the-regent",
  嵐山: "mont-vert",
  高爾夫御苑: "eden-manor",
  高爾夫景園: "golf-parkview",
  南灣花園: "south-bay-garden",
  聽濤雅苑: "vista-paradiso",
  翠擁華庭: "monte-vista",
  帝欣苑: "parc-versailles",
  滌濤山: "constellation-cove",
  御豪山莊: "park-royale",
  海翠花園: "pierhead-garden",
  啟豐園: "richland-garden-tuen-mun",
  曉峯灣畔: "mountain-shore",
  海典灣: "ocean-view",
  雅典居: "villa-athena",
  海柏花園: "bayshore-towers",
  翠怡花園: "greenfield-garden",
  宏福花園: "tivoli-garden",
  帝琴灣: "symphony-bay",
  淺月灣: "casa-marina",
  聚豪天下: "grand-palisades",
  海傲灣: "one-east-coast",
  比華利山花園: "the-beverly-hills",
  上然: "le-mont",
  寶庭居: "po-ting-home",
  賢庭居: "yin-ting-home",
  仁愛居: "yan-oi-house",
  樂翹樓: "eminence-tower",
  啟福居: "kai-fook-kui",
  逸瓏園: "the-mediterranean-sai-kung",
  樂嘉中心: "roca-centre",
  逸意居: "the-floridian",
  彩頤居: "cheerful-court",
  裕興苑: "yu-hing-court",
  柏傲莊III: "pavilia-farm-iii",
  "101 Kings Road": "101-kings-road",
  "Belgravia Place I": "belgravia-place-i",
  "Blue Coast I & II": "blue-coast-i-ii",
  Finnie: "finnie",
  "Miami Quay II": "miami-quay-ii",
  "Spring Garden": "spring-garden",
  "The Haddon": "the-haddon",
  攸壆路簡約公屋: "yau-pok-road-lph",
  彩興路簡約公屋: "choi-hing-road-lph",
  彩園路簡約公屋: "choi-yuen-road-lph",
  順安道簡約公屋: "shun-on-road-lph",
  彩石里簡約公屋: "choi-shek-lane-lph",
  青發街簡約公屋: "tsing-fat-street-lph",
  "Sierra Sea": "sierra-sea",
  黃金海灣: "gold-coast-bay",
  "Double Coast": "double-coast",
  海盈山: "la-montagne",
  逸瓏灣: "mayfair-by-the-sea",
  逸瓏灣II: "mayfair-by-the-sea-ii",
  逸瓏灣8: "mayfair-by-the-sea-8",
  逸瓏海匯: "mayfair-by-the-harbour",
  樂嶺樓: "lok-ling-house",
  盛頤居: "shing-yee-residence",
  蝶翠峰: "park-signature",
  翹翠峰: "the-parkville",
  曉峰園: "mount-haven",
  蔚藍灣畔: "residence-oasis-tko",
  翔龍灣: "grand-waterfront",
  盈翠半島: "tierra-verde",
  藍澄灣: "rambler-crest",
  瓏門: "century-gateway",
  深井浪翠園: "nerine-cove",
  深井麗都花園: "lido-garden",
  帝柏海灣: "imperial-bay-olympic",
  御金國峯: "the-coronation",
  "NOVO LAND": "novo-land",
  傲華: "oria",
  滙都: "high-park-hung-shui-kiu",
  維港雙鑽: "grand-victoria-kai-tak",
  天璽海: "cullinan-harbour",
  天璽天: "cullinan-sky",
  啟德海灣: "kt-marina",
  壹沐: "highwood",
  應天: "21-borrett-road",
  璟南: "vele",
  "Beacon Peak": "beacon-peak",
  尚岸: "the-shore-tuen-mun",
  維港灣畔: "victoria-voyage",
  海德園: "the-headland-residences",
  邑庭居: "yap-ting-home",
  樂嶺軒: "sierra-terrace",
  "Miami Quay I": "miami-quay-i",
  柏傲莊I: "pavilia-farm-i",
  柏傲莊II: "pavilia-farm-ii",
  華富北邨: "wah-fu-north",
  首匯: "chester-hung-hom",
  首岸: "one-victoria-cove",
  "YOHO West": "yoho-west",
  "The Monet": "the-monet",
  博峯: "mount-broadcast",
  錦河邨: "kam-ho-estate",
  漁映樓: "yue-ying-lau",
  瑜一: "in-one",
  揚海: "la-marina",
  晉環: "la-splendeur",
  飛揚: "grand-jete",
  凱和山: "mori-so-kwun-wat",
  蔚藍東岸: "montego-bay",
  華景山莊: "wonderland-villas",
  偉景花園: "broadview-garden",
  高禮閣: "ko-lai-house",
  高賢閣: "ko-yin-house",
  樂啟軒: "delight-terrace",
  清濤苑: "ching-tao-court",
  高宏苑: "ko-wang-court",
  兆翠苑: "siu-chui-court",
  祈德尊新邨: "clague-garden",
  啟悅苑: "kai-yuet-court",
  華富中邨: "wah-fu-central",
  麗玥苑: "lai-yuet-court",
  皇都: "state-pavilia",
  柏蔚森: "the-pavilia-forest",
  尚逸: "des-voeux-w",
  泓璟: "one-liberty",
  恒苑: "hang-yuen-cheung-chau",
  滶晨: "deep-water-pavilia",
  朗賢峯: "onmantin",
  峻譽渣甸山: "jardini",
  "One Stanley": "one-stanley",
  "Mount Pokfulam": "mount-pokfulam",
  海璇: "victoria-harbour-north-point",
  皇璇: "state-residence",
  "滿．意": "one-toscana",
  太子道西233號: "233-prince-edward-road-west",
  灝然: "hao-yin",
  朗然: "hemma-amber",
  叡璟: "the-sterling",
  PORTO: "porto-ap-lei-chau",
  "Deep Water South": "deep-water-south",
  海富苑: "hoi-fu-court",
  海泰閣: "hoi-tai-house",
  茶果嶺村: "cha-kwo-ling-village",
  鯉魚門村: "lei-yue-mun-village",
  三家村: "sam-ka-tsuen",
  俊宏軒: "grandeur-terrace",
  慧景軒: "vianni-cove",
  栢慧豪園: "central-park-towers",
  雅寧苑: "nga-ning-court",
  高翔苑: "ko-cheung-court",
  峻然: "hemma-emerald",
  聚然: "hemma-fab",
  樂啟樓: "delight-tower",
  樂真樓: "lok-chun-lau",
  欣雅苑: "yan-nga-court",
  曉雅苑: "hiu-nga-court",
  安秀苑: "on-sau-court",
  安柏苑: "on-pak-court",
  冠山苑: "koon-shan-court",
  昭明苑: "chiu-ming-court",
  啟欣苑: "kai-yan-court",
  啟鑽苑: "kai-chuen-court",
  鯉安苑: "lei-on-court",
  駿發花園: "prosperous-garden",
  翠塘花園: "lakeside-garden",
  寶石大廈: "bo-shek-mansion",
  傲玟: "grand-homm",
  維港滙: "grand-victoria",
  青怡花園: "tsing-yi-garden",
  恒莆新苑: "hang-po-court",
  路德會雙魚薈: "elchk-pisces",
  新田部屋: "san-tin-residence",
  路德會七星薈: "elchk-seven-stars",
  悅安居: "yuet-on-residence",
  善樓: "the-good-house",
  樂善村: "lok-sin-village",
  恒攸新苑: "hang-yau-court",
  博愛昇平村: "pok-oi-sing-ping",
  光廈: "light-house-yau-tong",
  流浮東寓: "lau-fau-tung-yu",
  華第: "cadenza-sheung-shui",
  尚柏: "the-parkland-yuen-long",
  連方: "bondlane",
  吉喆: "33-catchick-street",
  "THE BOUNDARY": "the-boundary",
  名鑽: "diamond-ho-man-tin",
  "Upper Central": "upper-central",
  "One Wood Road": "one-wood-road",
  "Elize Park": "elize-park",
  恒珀: "hang-park-cheung-sha-wan",
  隆敍: "lung-hsu-ho-man-tin",
  北都滙: "northern-hub-kwu-tung",
  "33清水灣": "33-clear-water-bay",
  "Victoria Blossom": "victoria-blossom",
  映匯: "hung-hom-the-hampton",
  瑜意: "zendo-house",
  薈淳: "connext",
  "One Innovale": "one-innovale",
  雲向: "cloudview",
  滶蘊: "pavilia-rosa",
  海瑅灣: "la-mirabelle",
  "Palo Springs": "palo-springs",
  映居: "tai-kok-tsui-ying-kui",
  芊御: "garden-regency",
  瑧玥: "grand-austin-bohemian",
  南灣苑: "nam-wan-court",
  澐璟: "pano-harbour",
  擎海: "king-hoi-yau-tong",
  凱柏峰: "hoi-pak-fung",
  曉柏峰: "the-paddington",
  "KOKO Reserve": "koko-reserve",
  順利邨道簡約公屋: "shun-lee-tsuen-road-lph",
  竹園道簡約公屋: "chuk-yuen-road-lph",
  柏瓏: "grand-mayfair",
  "UNI Residence": "uni-residence",
  天瀧: "the-knightsbridge",
  天御: "the-legacy",
  woodis: "woodis",
  "the MVP": "the-mvp",
  瑧博: "house-muse",
  長洲南氹: "nam-tam-wan",
  幸薈: "soyo-square",
  柏景峰: "one-park-place",
  南灣: "larvotto",
  形瑨: "lime-spark",
  麗滿閣: "lai-mun-house",
  麗淳閣: "lai-shun-house",
  麗濤閣: "lai-to-house",
  雅田樓: "nga-tin-house",
  朗譽: "chill-residence",
  南首: "eight-southpark",
  北角舊村: "pak-kok-kau-tsuen",
  牙較灣: "nga-keng-wan",
  梅窩盲塘: "mang-tong-mui-wo",
  梅窩牛牯塱: "ngau-kwu-long-mui-wo",
  梅窩白芒: "pak-mong-mui-wo",
  梅窩東灣頭: "tung-wan-tau-mui-wo",
  梅窩黃蜂田: "wong-fung-tin-mui-wo",
  坪洲圍仔: "wai-tsai-peng-chau",
  坪洲老圍: "lo-wai-peng-chau",
  半山名滙: "upper-manor",
  海嵎: "kennedy-bay",
  雅盈峰: "central-residence-by-the-park",
  嘉居天后: "kabitat-tin-hau",
  堅尼地道33號: "33-kennedy-road",
  太子壹號: "one-edward",
  Coasto: "coasto",
  高臨: "topside-residences",
  泰峯: "uptown-east",
  薈鳴: "phoenext",
  西貢海傍街: "sai-kung-town",
  長洲大菜園: "tai-choi-yuen-cheung-chau",
  長洲中興: "chung-hing-cheung-chau",
  花坪: "fa-peng-ma-wan",
};

function requireEstate(name: string): Estate {
  const estate = ESTATES.find((item) => item.name === name);
  if (!estate) throw new Error(`estate page missing from catalogue: ${name}`);
  return estate;
}

function uniqueSlug(base: string, used: Set<string>): string {
  const seed = base || "estate";
  if (!used.has(seed)) return seed;
  let n = 2;
  while (used.has(`${seed}-${n}`)) n += 1;
  return `${seed}-${n}`;
}

function buildEstatePages(): EstatePage[] {
  const used = new Set<string>();
  const pages: EstatePage[] = [];
  const firstBatch = new Set<string>(ESTATE_PAGE_NAMES);

  function add(estate: Estate) {
    const slug = uniqueSlug(slugFromEstate(estate), used);
    used.add(slug);
    pages.push({ slug, estate });
  }

  for (const name of ESTATE_PAGE_NAMES) add(requireEstate(name));
  for (const estate of ESTATES) {
    if (firstBatch.has(estate.name)) continue;
    add(estate);
  }
  return pages;
}

export const ESTATE_PAGES: readonly EstatePage[] = buildEstatePages();

const PAGE_BY_SLUG = new Map(ESTATE_PAGES.map((page) => [page.slug, page]));
const PAGE_BY_NAME = new Map(ESTATE_PAGES.map((page) => [page.estate.name, page]));

export function getEstatePage(slug: string): EstatePage | undefined {
  try {
    return PAGE_BY_SLUG.get(decodeURIComponent(slug)) ?? PAGE_BY_SLUG.get(slug);
  } catch {
    return PAGE_BY_SLUG.get(slug);
  }
}

export function estatePagePath(page: EstatePage): string {
  return `/estates/${page.slug}`;
}

export function estateHousingLabel(housing: Housing, locale: Locale = "zh"): string {
  if (locale === "en") return MESSAGES.en[HOUSING_MESSAGE[housing]];
  return ESTATE_HOUSING_LABEL[housing];
}

function spokenHousing(estate: Estate, locale: Locale = "zh"): string {
  if (isTransitionalHousingEstate(estate)) {
    return locale === "en" ? "transitional housing" : "過渡性房屋";
  }
  return estateHousingLabel(estate.housing, locale);
}

/** Search-facing short names. The catalogue name stays on the slug and the page. */
const ESTATE_SEO_SHORT_NAME: Record<string, string> = {
  天水圍嘉湖山莊: "嘉湖山莊",
  "YOHO Town": "YOHO",
};

export function estateSeoTitle(estate: Estate): string {
  const name = ESTATE_SEO_SHORT_NAME[estate.name] ?? estate.name;
  const place = estatePlacePhrase(estate, "zh");
  return `${name}寬頻｜${place}${spokenHousing(estate)}適用計劃月費｜齊Quote`;
}

export function estateSeoDescription(estate: Estate): string {
  const facts = estatePageFacts(estate, "zh");
  return `${facts.lead}${facts.provider}${facts.neighborSentence}${facts.ctaSentence}`;
}

const SEARCH_INDEX_ESTATES = new Set(["YOHO Town"]);

/**
 * Existing parent pages opened for indexing. Each name is a catalogue parent
 * (not a 座／樓／閣 child). Children stay noindex because `parentEstate()`
 * is checked first. These rows are not flagship copy and do not have a
 * named-plan list, so neighbour sentences and on-site estate lists omit them.
 */
const DISCOVERY_INDEX_ESTATES = new Set([
  "瓏門",
  "日出康城",
  "海怡半島",
  "名城",
  "麗港城",
  "杏花邨",
  "南豐新邨",
  "愉景灣",
  "新都城",
  "淘大花園",
  "東涌逸東邨",
  "彩雲邨",
  "華富邨",
  "水泉澳邨",
  "橫頭磡邨",
  "悅湖山莊",
  "彩明苑",
  "天頌苑",
]);

/** Extra copy for pages people actually search. Generic estates keep the one-line intro. */
export function estateSearchNote(estate: Estate, locale: Locale = "zh"): string | undefined {
  const en = locale === "en";
  switch (estate.name) {
    case "太古城":
      return en
        ? "Taikoo Shing is a private estate in Eastern District. This page uses private-housing plans, not public, HOS or village fees. A plan limited to a named estate appears only when the address is on that list. Coverage and installation are confirmed by the carrier."
        : "太古城係東區私樓。呢頁用私樓計劃，唔好用公屋、居屋或者村屋月費。實際覆蓋同安裝以電訊商確認為準。";
    case "天水圍嘉湖山莊":
      return en
        ? "Kingswood Villas is a private estate in Yuen Long, not a public estate like Tin Yiu. Public-housing bulk prices and village fibre fees do not apply. Named-estate offers appear only when the address is on that list."
        : "嘉湖山莊係元朗私樓，唔係天耀邨呢類公屋。公屋批量價同村屋光纖價都唔適用。天水圍其他屋邨見天水圍寬頻攻略。";
    case "沙田第一城":
      return en
        ? "City One is a private estate in Sha Tin. Lek Yuen and Wo Che are public estates, so those fees do not apply here. An exclusive plan for Mei Ying Court or Kam Fai Court applies only at that estate, not across City One."
        : "沙田第一城係沙田私樓。瀝源邨、禾輋邨係公屋，月費唔好混用。美盈苑、錦暉苑如果有指定屋苑計劃，只適用該苑，唔代表第一城都有。呢頁用私樓目錄。";
    case "YOHO Town":
    case "YOHO Midtown":
    case "YOHO West":
    case "Grand YOHO":
      return en
        ? "YOHO Town, YOHO Midtown and YOHO West are private housing in Yuen Long. Grand YOHO is in the same series. 朗城匯 and The YOHO 芊御 are different places. A named-estate plan does not apply to every YOHO block just because the name contains YOHO. Village fees do not apply."
        : "YOHO Town、YOHO Midtown 同 YOHO West 係元朗私樓。朗城匯同 The YOHO 芊御係另一個地方，唔好用呢頁嘅價。其他屋苑嘅指定計劃，唔會因為個名有 YOHO 就適用到每一座。村屋價唔適用。";
    case "天耀邨":
      return en
        ? "Tin Yiu Estate is a public housing estate in Yuen Long. This page uses public-housing plans only. Do not use private-estate or village fees. Named-estate offers appear only when the address is on that list."
        : "天耀邨係元朗公屋。呢頁只列出適用公屋嘅參考計劃，唔好用私樓或村屋月費。實際覆蓋同安裝以電訊商確認為準。";
    case "瀝源邨":
      return en
        ? "Lek Yuen Estate is a public housing estate in Sha Tin. City One is a private estate — do not mix the fees."
        : "瀝源邨係沙田公屋。沙田第一城係私樓，月費唔好混用。呢頁用公屋計劃。";
    case "秀茂坪邨":
      return en
        ? "Sau Mau Ping Estate is a public housing estate in Kwun Tong. Use public-housing plans only."
        : "秀茂坪邨係觀塘公屋。呢頁用公屋批量計劃，唔好用私樓價去估。";
    case "天瑞邨":
      return en
        ? "Tin Shui Estate is a public housing estate in Yuen Long."
        : "天瑞邨係元朗公屋。用公屋計劃，唔好用嘉湖山莊私樓月費。";
    default:
      return undefined;
  }
}

function fillMessage(locale: Locale, key: MessageKey, vars: Record<string, string | number>) {
  return (MESSAGES[locale][key] ?? MESSAGES.zh[key]).replace(
    /\{(\w+)\}/g,
    (_, name: string) => String(vars[name] ?? `{${name}}`),
  );
}

export function estatePageTitle(estate: Estate, locale: Locale = "zh"): string {
  if (locale === "zh") return estateSeoTitle(estate);
  return fillMessage(locale, "estateTitle", {
    name: estateDisplayName(estate, locale),
    housing: spokenHousing(estate, locale),
  });
}

export function estateIntro(estate: Estate, locale: Locale = "zh"): string {
  const name = estateDisplayName(estate, locale);
  const district = placeDisplayName(estate.district, locale);
  const area = estate.area ? placeDisplayName(estate.area, locale) : "";
  const place = area ? (locale === "en" ? `${district} (${area})` : `${district}（${area}）`) : district;
  const street = estate.street ? (locale === "en" ? `${estate.street}, ` : `${estate.street}，`) : "";
  const check = estate.coverageCheck ? MESSAGES[locale].estateIntroCoverageCheck : "";
  return fillMessage(locale, "estateIntroText", {
    name,
    street,
    place,
    housing: spokenHousing(estate, locale),
    check,
  }).replace(/\s+/g, " ");
}

export function estatePlans(estate: Estate): { broadband: Plan[]; home5g: Plan[] } {
  if (isTransitionalHousingEstate(estate)) return { broadband: [], home5g: [] };
  const options = { estatePage: true as const };
  return {
    broadband: filterPlans({ cat: "broadband", housing: estate.housing, estate: estate.name }, [], options),
    home5g: filterPlans({ cat: "home5g", housing: estate.housing, estate: estate.name }, [], options),
  };
}

/**
 * Estates whose listed broadband / home5g cards differ from the generic 樓類
 * catalogue: exclusive `onlyEstates` offers, or a provider lock such as 上然.
 * Related 座／樓／閣 stay on the site but are omitted from the sitemap unless
 * they themselves appear in `onlyEstates`. Built from those lists so sitemap
 * generation does not call `estatePlans` once per catalogue row.
 */
function indexableEstateNames(): Set<string> {
  const names = new Set<string>();
  for (const plan of PLANS) {
    if (plan.staffOffer) continue;
    if (plan.category !== "broadband" && plan.category !== "home5g") continue;
    if (!plan.onlyEstates?.length) continue;
    for (const name of plan.onlyEstates) {
      const estate = ESTATES.find((item) => item.name === name);
      if (estate && !matchesHousing(plan, estate.housing)) continue;
      names.add(name);
    }
  }
  for (const seed of NETVIGATOR_ONLY_ESTATES) {
    if (ESTATES.some((item) => item.name === seed)) names.add(seed);
  }
  for (const name of Object.keys(CONFIRMED_FIBRE_COVERAGE)) {
    if (ESTATES.some((item) => item.name === name)) names.add(name);
  }
  return names;
}

const INDEXABLE_ESTATE_NAMES = indexableEstateNames();

/**
 * Flagship, YOHO, and named-plan pages. Neighbour sentences, plan chips,
 * guide crawls, and the「指定屋苑計劃」list use this set so discovery-only
 * parents do not rewrite copy on other pages.
 */
function isLinkedIndexableEstatePage(page: EstatePage): boolean {
  if (parentEstate(page.estate)) return false;
  if ((ESTATE_PAGE_NAMES as readonly string[]).includes(page.estate.name)) return true;
  if (SEARCH_INDEX_ESTATES.has(page.estate.name)) return true;
  return INDEXABLE_ESTATE_NAMES.has(page.estate.name);
}

/**
 * Sitemap / indexable estate pages.
 *
 * Indexed when either:
 * 1. First-batch flagship estates (`ESTATE_PAGE_NAMES`) — unique name, district
 *    and housing copy, linked from homepage 熱門. These are not doorway pages.
 * 2. The estate lists broadband / home5g cards that differ from the generic
 *    樓類 catalogue (exclusive `onlyEstates` offers or a provider lock).
 * 3. `SEARCH_INDEX_ESTATES` (YOHO Town) or `DISCOVERY_INDEX_ESTATES` (a fixed
 *    parent allowlist). Discovery parents are indexable and sitemap-listed,
 *    but they stay off neighbour copy and the named-estate lists.
 *
 * Related 座／樓／閣 stay on the site but stay noindex. Other generic catalogue
 * rows stay noindex so Google does not see 1,800 near-duplicate 樓類 templates.
 */
export function isIndexableEstatePage(page: EstatePage): boolean {
  if (parentEstate(page.estate)) return false;
  if (DISCOVERY_INDEX_ESTATES.has(page.estate.name)) return true;
  return isLinkedIndexableEstatePage(page);
}

export const INDEXABLE_ESTATE_PAGES: readonly EstatePage[] = ESTATE_PAGES.filter(isIndexableEstatePage);

export const LINKED_INDEXABLE_ESTATE_PAGES: readonly EstatePage[] = ESTATE_PAGES.filter(isLinkedIndexableEstatePage);

const HOUSING_GUIDE: Record<Housing, { slug: string; label: string }> = {
  public: { slug: "public-hos-fees", label: "公屋寬頻報價" },
  hos: { slug: "public-hos-fees", label: "居屋寬頻報價" },
  private: { slug: "private-1000-fees", label: "私樓寬頻報價" },
  village: { slug: "village-fees", label: "村屋寬頻報價" },
};

const GUIDE_LABEL_EN: Record<string, string> = {
  "public-hos-fees": "Public and HOS fees",
  "private-1000-fees": "Private 1000M fees",
  "village-fees": "Village broadband fees",
  "tin-shui-wai": "Tin Shui Wai broadband",
  "ma-on-shan": "Ma On Shan broadband",
  "tseung-kwan-o": "Tseung Kwan O broadband",
  "sha-tin": "Sha Tin broadband",
  "kwun-tong": "Kwun Tong broadband",
  "tuen-mun": "Tuen Mun broadband",
  "yuen-long": "Yuen Long broadband",
};

function estatePlacePhrase(estate: Estate, locale: Locale): string {
  const district = placeDisplayName(estate.district, locale);
  const area = estate.area ? placeDisplayName(estate.area, locale) : "";
  if (!area || area === district) return district;
  return locale === "en" ? `${area}, ${district}` : `${district}${area}`;
}

function housingGuide(estate: Estate): { slug: string; label: string } {
  return HOUSING_GUIDE[estate.housing];
}

/** District guide when one exists. 天水圍／將軍澳／馬鞍山 follow the area, not only the admin district. */
export function estateDistrictGuide(estate: Estate): { slug: string; label: string } | undefined {
  if (estate.area === "天水圍" || estate.name.includes("天水圍")) {
    return { slug: "tin-shui-wai", label: "天水圍寬頻報價" };
  }
  if (estate.area === "馬鞍山" || estate.name.includes("馬鞍山")) {
    return { slug: "ma-on-shan", label: "馬鞍山寬頻報價" };
  }
  if (estate.area === "將軍澳") return { slug: "tseung-kwan-o", label: "將軍澳寬頻報價" };
  switch (estate.district) {
    case "沙田":
      return { slug: "sha-tin", label: "沙田寬頻報價" };
    case "觀塘":
      return { slug: "kwun-tong", label: "觀塘寬頻報價" };
    case "屯門":
      return { slug: "tuen-mun", label: "屯門寬頻報價" };
    case "元朗":
      return { slug: "yuen-long", label: "元朗寬頻報價" };
    default:
      return undefined;
  }
}

function providerNames(plans: readonly Plan[], locale: Locale, limit = 4): string[] {
  const names: string[] = [];
  for (const plan of plans) {
    const row = PROVIDER_MAP[plan.providerId];
    const name = locale === "en" ? row?.nameEn : row?.name;
    if (name && !names.includes(name)) names.push(name);
    if (names.length >= limit) break;
  }
  return names;
}

/** Same-district indexable neighbours, rotating so two estates do not share the same pair. */
export function neighborIndexableEstates(estate: Estate, limit = 2): EstatePage[] {
  const pool = LINKED_INDEXABLE_ESTATE_PAGES.filter(
    (page) => page.estate.district === estate.district && page.estate.name !== estate.name,
  );
  const names = [...pool].sort((a, b) => a.estate.name.localeCompare(b.estate.name, "zh-Hant"));
  if (!names.length) return [];
  const start = names.findIndex((page) => page.estate.name.localeCompare(estate.name, "zh-Hant") > 0);
  const index = start === -1 ? 0 : start;
  const count = Math.min(limit, names.length);
  const out: EstatePage[] = [];
  for (let n = 0; n < count; n += 1) out.push(names[(index + n) % names.length]!);
  return out;
}

export type EstateGuideLink = { slug: string; href: string; label: string };

export type EstatePageFacts = {
  lead: string;
  provider: string;
  neighborSentence: string;
  ctaSentence: string;
  guide: EstateGuideLink;
  housingGuide: EstateGuideLink;
  neighbors: { href: string; slug: string; label: string }[];
};

function guideLink(slug: string, label: string): EstateGuideLink {
  return { slug, href: `/guides/${slug}`, label };
}

export type EstateCiteRow = {
  id: string;
  name: string;
  fee: string;
  contract: string;
  speed: string;
};

export type EstateCite = {
  sentences: string[];
  /** Filter count. Not part of the citable opening or the 幾錢 answer. */
  note?: string;
  caption: string;
  headers: [string, string, string, string];
  rows: EstateCiteRow[];
};

const FLASH_OPENING_ADDON = "呢條係限時快閃，唔等於呢個屋苑嘅一般月費。";
const ICABLE_OPENING_ADDON =
  "呢條計劃名雖然寫指定屋苑，但適用於公屋、居屋同私樓，不適用於村屋；在適用樓類入面唔使再限指定屋苑名單，仍然唔等於呢個屋苑一律係呢個價。實際覆蓋同裝唔裝到，以電訊商確認為準。";
const LIST_OPENING_ADDON =
  "指定屋苑優惠只適用於地址已在該計劃名單內嘅單位，唔等於呢個屋苑一律係呢個價。";
const FEE_FAQ_EXTRA = "想對其他適用計劃，可以喺呢頁繼續睇牌面月費同條款。";

function boardFeeAmount(plan: Plan): string {
  return formatFee(plan.monthlyFee).replace(/^HK\$/, "");
}

function isFlashReference(plan: Plan): boolean {
  return plan.flashOffer === true || plan.name.includes("限時快閃");
}

/** Other providers' plans that still require the address to be on a list. Not i-CABLE 指定屋苑. */
export function isAddressListPlan(plan: Plan): boolean {
  if (isIcableDesignatedEstatePlan(plan)) return false;
  if (plan.onlyEstates?.length) return true;
  const text = `${plan.name}\n${plan.limits ?? ""}`;
  if (text.includes("指定地址")) return true;
  if (text.includes("僅適用於指定屋苑") || text.includes("指定屋苑專享")) return true;
  if (text.includes("僅適用於指定村屋") || text.includes("適用於指定村屋")) return true;
  return false;
}

/** Locked add-on sentences for the first listed fibre plan. Empty when the plan is an ordinary fibre row. */
export function fibreOpeningAddon(plan: Plan, housing: Housing): string {
  let extra = "";
  if (isFlashReference(plan)) extra += FLASH_OPENING_ADDON;
  if (isIcableDesignatedEstatePlan(plan) && housing !== "village") extra += ICABLE_OPENING_ADDON;
  else if (isAddressListPlan(plan)) extra += LIST_OPENING_ADDON;
  return extra;
}

/** Locked zh opening. Fees come from the first fibre row still listed after this page's filters. */
export function estateOpeningParagraphs(estate: Estate): string[] {
  const name = estate.name;
  const district = estate.district;
  const housing = spokenHousing(estate);
  const lead = isTransitionalHousingEstate(estate)
    ? `${name}喺${district}，屬過渡性房屋，唔係公屋。呢頁唔用公屋或居屋月費去估；覆蓋同裝唔裝到，以電訊商確認為準。`
    : `${name}喺${district}，屬${housing}。呢頁只列出適用於呢個樓類嘅參考計劃，唔好用其他樓類嘅月費去估；覆蓋同裝唔裝到，以電訊商確認為準。`;
  const first = estatePlans(estate).broadband[0];
  if (!first) {
    return [lead, `以站內篩選，而家未有列出適用於${name}（${housing}）嘅光纖參考計劃。`];
  }
  const provider = PROVIDER_MAP[first.providerId].name;
  const second = `以站內篩選，適用於${name}（${housing}）嘅光纖參考計劃，列表第一條係${provider} ${first.name}，牌面月費 HK$${boardFeeAmount(first)}，合約 ${first.contractMonths} 個月。${fibreOpeningAddon(first, estate.housing)}`;
  return [lead, second];
}

export type EstateFaqItem = { q: string; a: string };

/** Visible FAQ and FAQPage JSON-LD both read this list. Zh only; English is not in this round. */
export function estateFaq(estate: Estate): EstateFaqItem[] {
  const name = estate.name;
  const housing = spokenHousing(estate);
  const transitional = isTransitionalHousingEstate(estate);
  const priceQ = transitional
    ? `${name}寬頻係咪用公屋價？`
    : estate.housing === "public"
      ? `${name}寬頻係咪一律同一個價，或者同其他公屋同一個價？`
      : `${name}寬頻係咪同公屋同一個價？`;
  const priceA = transitional
    ? `唔係。${name}屬過渡性房屋，唔係公屋。公屋、居屋、私樓、村屋要分開報，呢啲月費唔可以搬去過渡性房屋。實際覆蓋同月費以電訊商確認為準。`
    : estate.housing === "village"
      ? `唔係。${name}屬村屋。公屋、居屋、私樓、村屋要分開報。有線寬頻嘅指定屋苑計劃適用於公屋、居屋同私樓，不適用於村屋。其他供應商仍然要地址在名單內嘅指定屋苑或指定地址計劃，唔等於呢條村一律係呢個價。實際覆蓋同月費以電訊商確認為準。`
      : `唔係。${name}屬${housing}。公屋、居屋、私樓、村屋要分開報。有線寬頻嘅指定屋苑計劃適用於公屋、居屋同私樓，不適用於村屋；在適用樓類入面唔使再限指定屋苑名單，但仍唔等於呢個屋苑一律係呢個價。其他供應商仍然要地址在名單內嘅指定屋苑計劃，亦唔等於呢個屋苑一律係呢個價。實際覆蓋同月費以電訊商確認為準。`;
  const opening = estateOpeningParagraphs(estate).join("");
  return [
    { q: priceQ, a: priceA },
    { q: `${name}寬頻幾錢？`, a: `${opening}${FEE_FAQ_EXTRA}` },
  ];
}

/** Locked surrounding copy under the head table. Replaces the old name-list sentence. */
export function estateSurroundingCopy(estate: Estate): string {
  const name = estate.name;
  const district = estate.district;
  const housing = spokenHousing(estate);
  if (isTransitionalHousingEstate(estate)) {
    return `${name}屬過渡性房屋，唔係公屋。公屋、居屋、私樓同村屋嘅月費唔可以搬去呢個地址。覆蓋同安裝以電訊商確認為準。`;
  }
  if (estate.housing === "village") {
    return `${name}寬頻用${district}村屋計劃，唔好用其他樓類嘅價。有線寬頻嘅指定屋苑計劃適用於公屋、居屋同私樓，不適用於村屋。其他供應商仍然要地址在名單內嘅指定屋苑或指定地址計劃，只有地址在名單內先會出現。覆蓋同安裝以電訊商確認為準。`;
  }
  return `${name}寬頻用${district}${housing}計劃，唔好用其他樓類嘅價。有線寬頻嘅指定屋苑計劃適用於公屋、居屋同私樓，不適用於村屋；在適用樓類入面唔使再限指定屋苑名單，仍然唔等於呢個屋苑一律係呢個價。其他供應商仍然要地址在名單內嘅指定屋苑計劃，只有地址在名單內先會出現。覆蓋同安裝以電訊商確認為準。`;
}

/** Answer-first cite for an estate page. Fees come from the filtered catalogue, never a ranking. */
export function estateCite(estate: Estate, locale: Locale = "zh"): EstateCite {
  const en = locale === "en";
  const name = en ? estateDisplayName(estate, "en") : estate.name;
  const place = estatePlacePhrase(estate, locale);
  const housing = spokenHousing(estate, locale);
  const { broadband, home5g } = estatePlans(estate);
  const preview = broadband.slice(0, 4);
  const first = preview[0];
  const provider = first ? (en ? PROVIDER_MAP[first.providerId].nameEn : PROVIDER_MAP[first.providerId].name) : "";
  const sentences = en
    ? [
        `${name} is in ${place}. Housing type: ${housing}.`,
        `The ${housing} filter lists ${broadband.length} fibre reference plans and ${home5g.length} 5G home reference plans.`,
        ...(first
          ? [
              `The first listed row is ${provider} ${first.name} at ${formatFee(first.monthlyFee)} per month for ${first.contractMonths} months.`,
            ]
          : []),
        "Coverage and installation are confirmed by the carrier.",
      ]
    : estateOpeningParagraphs(estate);
  const note = en
    ? undefined
    : `${ESTATE_PAGE_CONTENT_DATE} 按${housing}篩到 ${broadband.length} 個光纖參考計劃同 ${home5g.length} 個 5G 家居參考計劃。`;
  return {
    sentences,
    note,
    caption: en ? "First fibre rows on this housing filter" : `適用${estate.name}嘅光纖參考計劃（頭幾條）`,
    headers: en ? ["Plan", "Monthly fee", "Contract", "Speed"] : ["計劃", "月費", "合約", "速度"],
    rows: preview.map((plan) => ({
      id: plan.id,
      name: `${en ? PROVIDER_MAP[plan.providerId].nameEn : PROVIDER_MAP[plan.providerId].name} ${plan.name}`,
      fee: formatFee(plan.monthlyFee),
      contract: en ? `${plan.contractMonths} months` : `${plan.contractMonths}個月`,
      speed: formatPlanSpeed(plan),
    })),
  };
}

/** Opening copy that is not just the estate name swapped into one sentence. */
export function estatePageFacts(estate: Estate, locale: Locale = "zh"): EstatePageFacts {
  const en = locale === "en";
  const name = en ? estateDisplayName(estate, "en") : estate.name;
  const housing = spokenHousing(estate, locale);
  const place = estatePlacePhrase(estate, locale);
  const street = estate.street ? (en ? `${estate.street}, ` : `${estate.street}，`) : "";
  const check = estate.coverageCheck
    ? en
      ? " Coverage for this address still needs a check."
      : "呢個地址嘅覆蓋要再核對。"
    : "";
  const lead = en
    ? `${name} is at ${street}${place}. Housing type: ${housing}.${check} `
    : `${estateSurroundingCopy(estate)}${check}`;

  const { broadband, home5g } = estatePlans(estate);
  const plans = [...broadband, ...home5g];
  const exclusive = plans.filter((plan) => plan.onlyEstates?.includes(estate.name));
  const exclusiveNames = providerNames(exclusive, locale);
  const listed = providerNames(plans, locale);
  let provider: string;
  if (exclusiveNames.length) {
    provider = en
      ? `The catalogue lists a named-estate reference from ${exclusiveNames.join(", ")} for ${name}. It does not apply to other estates automatically. `
      : `目錄有${exclusiveNames.join("、")}指定${estate.name}先列出嘅參考計劃，唔會自動套用去其他屋苑。`;
  } else if (listed.length) {
    provider = en
      ? `Providers on the ${housing} filter include ${listed.join(", ")}. That list is not confirmed coverage. `
      : `按${housing}篩出嘅參考供應商有${listed.join("、")}，名單唔等於已經確認覆蓋。`;
  } else {
    provider = en
      ? `No reference plan is listed for this housing type yet. `
      : "呢個樓類暫時未有列出參考計劃。";
  }

  const neighbors = neighborIndexableEstates(estate).map((page) => ({
    href: estatePagePath(page),
    slug: page.slug,
    label: en ? estateDisplayName(page.estate, "en") : page.estate.name,
  }));
  const neighborSentence = neighbors.length
    ? en
      ? `Nearby: ${neighbors.map((item) => item.label).join(", ")}. `
      : `同區可以再睇${neighbors.map((item) => item.label).join("、")}。`
    : "";

  const district = estateDistrictGuide(estate);
  const housingLink = housingGuide(estate);
  const primary = district ?? housingLink;
  const labelFor = (slug: string, zh: string) => (en ? (GUIDE_LABEL_EN[slug] ?? zh) : zh);
  const guide = guideLink(primary.slug, labelFor(primary.slug, primary.label));
  const housingGuideLink = guideLink(housingLink.slug, labelFor(housingLink.slug, housingLink.label));
  const ctaSentence = en
    ? `Compare monthly fees in the ${guide.label} guide, then check coverage. The carrier confirms the fee and install.`
    : `想對月費可以睇${guide.label}，再查覆蓋。實際價錢同安裝以電訊商確認為準。`;

  return {
    lead,
    provider,
    neighborSentence,
    ctaSentence,
    guide,
    housingGuide: housingGuideLink,
    neighbors,
  };
}

const GUIDE_ESTATE_MATCH: Record<string, (estate: Estate) => boolean> = {
  fiber: () => true,
  "home-broadband-2026": () => true,
  "public-hos-fees": (estate) => estate.housing === "public" || estate.housing === "hos",
  "public-vs-hos": (estate) => estate.housing === "public" || estate.housing === "hos",
  "private-1000-fees": (estate) => estate.housing === "private",
  "village-fees": (estate) => estate.housing === "village",
  village: (estate) => estate.housing === "village",
  home5g: (estate) => estate.housing === "village" || estate.housing === "private",
  "tin-shui-wai": (estate) => estate.area === "天水圍" || estate.name.includes("天水圍"),
  "sha-tin": (estate) => estate.district === "沙田",
  "ma-on-shan": (estate) => estate.area === "馬鞍山" || estate.name.includes("馬鞍山"),
  "tseung-kwan-o": (estate) => estate.area === "將軍澳",
  "kwun-tong": (estate) => estate.district === "觀塘",
  "tuen-mun": (estate) => estate.district === "屯門",
  "yuen-long": (estate) => estate.district === "元朗" && estate.area !== "天水圍",
};

export function crawlEstateLinksForGuide(
  slug: string,
  locale: Locale = "zh",
): { href: string; label: string }[] {
  const match = GUIDE_ESTATE_MATCH[slug];
  if (!match) return [];
  return LINKED_INDEXABLE_ESTATE_PAGES.filter((page) => match(page.estate)).map((page) => ({
    href: estatePagePath(page),
    label: estateDisplayName(page.estate, locale),
  }));
}

/** Estate chips under a guide. A chip limit skips the full indexable-estate crawl. */
export function guideFooterEstates(
  slug: string,
  curated: readonly { href: string; label: string }[] | undefined,
  locale: Locale = "zh",
  chipLimit?: number,
): { href: string; label: string }[] {
  if (chipLimit != null) {
    return (curated ?? []).filter((item) => item.href !== "/estates").slice(0, chipLimit);
  }
  return mergeEstateLinks(
    curated ?? [
      { href: "/estates", label: "屋苑目錄" },
      { href: "/estates/tin-yiu", label: "天耀邨" },
    ],
    crawlEstateLinksForGuide(slug, locale),
  );
}

export function mergeEstateLinks(
  existing: readonly { href: string; label: string }[],
  extra: readonly { href: string; label: string }[],
): { href: string; label: string }[] {
  const seen = new Set(existing.map((item) => item.href));
  const out = [...existing];
  for (const item of extra) {
    if (seen.has(item.href)) continue;
    seen.add(item.href);
    out.push(item);
  }
  return out;
}

export function indexableEstateNavLinks(locale: Locale = "zh"): { href: string; label: string }[] {
  return LINKED_INDEXABLE_ESTATE_PAGES.map((page) => ({
    href: estatePagePath(page),
    label: estateDisplayName(page.estate, locale),
  }));
}

/** Plan pages link a few indexable estates of the same housing type. Exclusive addresses come first. */
export function planEstateLinks(plan: Plan, locale: Locale = "zh", limit = 8): { href: string; label: string }[] {
  if (plan.category !== "broadband" && plan.category !== "home5g") return [];
  const exclusive = new Set(plan.onlyEstates ?? []);
  const pages = LINKED_INDEXABLE_ESTATE_PAGES.filter(
    (page) => plan.housing === "all" || plan.housing.includes(page.estate.housing),
  );
  const ranked = [...pages].sort((a, b) => {
    const ae = exclusive.has(a.estate.name) ? 0 : 1;
    const be = exclusive.has(b.estate.name) ? 0 : 1;
    if (ae !== be) return ae - be;
    return a.estate.name.localeCompare(b.estate.name, "zh-Hant");
  });
  return ranked.slice(0, limit).map((page) => ({
    href: estatePagePath(page),
    label: estateDisplayName(page.estate, locale),
  }));
}

export function nearbyEstatePages(estate: Estate, limit = 6): EstatePage[] {
  const same = ESTATE_PAGES.filter((page) => page.estate.name !== estate.name && page.estate.district === estate.district);
  const rest = ESTATE_PAGES.filter(
    (page) => page.estate.name !== estate.name && page.estate.district !== estate.district,
  );
  return [...same, ...rest].slice(0, limit);
}

export function estatePagesByDistrict(): { district: string; pages: EstatePage[] }[] {
  const grouped = new Map<string, EstatePage[]>();
  for (const page of ESTATE_PAGES) {
    const list = grouped.get(page.estate.district) ?? [];
    list.push(page);
    grouped.set(page.estate.district, list);
  }
  const order = [...DISTRICTS];
  const districts = [...grouped.keys()].sort((a, b) => {
    const ai = order.indexOf(a as (typeof DISTRICTS)[number]);
    const bi = order.indexOf(b as (typeof DISTRICTS)[number]);
    return (ai === -1 ? 99 : ai) - (bi === -1 ? 99 : bi) || a.localeCompare(b, "zh-Hant");
  });
  return districts.map((district) => ({ district, pages: grouped.get(district) ?? [] }));
}

export function relatedGuideSlug(estate: Estate): "village" | "fiber-vs-5g" {
  return estate.housing === "village" ? "village" : "fiber-vs-5g";
}

export function getEstatePageByName(name: string): EstatePage | undefined {
  return PAGE_BY_NAME.get(name);
}

export type PublicHousingBlockRedirect = {
  name: string;
  slug: string;
  parentName: string;
  parentSlug: string;
  source: string;
  destination: string;
};

/**
 * Public-housing 樓／閣 pages that already have their own `/estates/{slug}`,
 * a `parentEstate()`, and `isIndexableEstatePage` false. The destination is
 * that parent's page. The block name is not used to choose a 邨. The route
 * stays registered, so a missed edge redirect is not a 404. `vercel.json`
 * lists the same paths with status 301.
 * 盛頤居 is the same kind of block, but the catalogue name ends in 居.
 */
function isPublicHousingRedirectBlock(name: string): boolean {
  return /[樓閣]$/.test(name) || name === "盛頤居";
}

export function publicHousingBlockRedirects(): PublicHousingBlockRedirect[] {
  const rows: PublicHousingBlockRedirect[] = [];
  for (const page of ESTATE_PAGES) {
    if (page.estate.housing !== "public") continue;
    if (!isPublicHousingRedirectBlock(page.estate.name)) continue;
    const parent = parentEstate(page.estate);
    if (!parent) continue;
    if (isIndexableEstatePage(page)) continue;
    const parentPage = PAGE_BY_NAME.get(parent.name);
    if (!parentPage || parentPage.slug === page.slug) continue;
    rows.push({
      name: page.estate.name,
      slug: page.slug,
      parentName: parent.name,
      parentSlug: parentPage.slug,
      source: estatePagePath(page),
      destination: estatePagePath(parentPage),
    });
  }
  return rows;
}

/** Canonical path. A noindex row with a parent uses that parent's page. */
export function estateCanonicalPath(page: EstatePage): string {
  if (!isIndexableEstatePage(page)) {
    const parent = parentEstate(page.estate);
    const parentPage = parent ? PAGE_BY_NAME.get(parent.name) : undefined;
    if (parentPage) return estatePagePath(parentPage);
  }
  return estatePagePath(page);
}

export function estateSelectTarget(estate: Estate): { kind: "page"; slug: string } | { kind: "plans"; estate: string; housing: Housing } {
  const parent = parentEstate(estate);
  const parentPage = parent ? PAGE_BY_NAME.get(parent.name) : undefined;
  if (parentPage && (estate.name === "樂嶺樓" || estate.name === "盛頤居")) {
    return { kind: "page", slug: parentPage.slug };
  }
  const page = PAGE_BY_NAME.get(estate.name);
  if (page) return { kind: "page", slug: page.slug };
  return { kind: "plans", estate: estate.name, housing: estate.housing };
}
