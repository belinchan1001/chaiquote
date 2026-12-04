import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { ESTATES, matchKnownEstate, parentEstate, searchEstates } from "./estates.ts";
import { formatFee, getPlan, isIcableDesignatedEstatePlan } from "./plans.ts";
import { estateFaqJsonLd, estateJsonLd } from "./seo.ts";
import { filterPlans } from "./plan-filter.ts";
import {
  ESTATE_PAGES,
  estateCite,
  estateFaq,
  estateIntro,
  estateOpeningParagraphs,
  estatePageFacts,
  estatePlans,
  estateSearchNote,
  estateSeoDescription,
  estateSurroundingCopy,
  fibreOpeningAddon,
  isAddressListPlan,
  estateSelectTarget,
  estateSeoTitle,
  estateCanonicalPath,
  getEstatePage,
  getEstatePageByName,
  INDEXABLE_ESTATE_PAGES,
  isIndexableEstatePage,
  publicHousingBlockRedirects,
  SKIPPED_ESTATE_REQUESTS,
} from "./estate-pages.ts";
import {
  HKBN_FLASH_OFFER_ESTATES,
  HKBN_ZERO_FEE_ESTATES,
  HKBN_INTAKE_OFFER_ESTATES,
  HKBN_LPR_FLASH_ESTATES,
  NETVIGATOR_INTAKE_OFFER_ESTATES,
  NEW_INTAKE,
  NEW_INTAKE_NAMES,
  estateUnlocksPlan,
  isNetvigatorOnlyEstate,
  isNewIntakeEstate,
  newIntakeGroups,
} from "./estate-new-intake.ts";
import { SITEMAP_PAGES } from "./seo.ts";

const here = dirname(fileURLToPath(import.meta.url));

describe("estate SEO pages", () => {
  it("publishes every catalogue estate with a unique HTML slug", () => {
    assert.equal(ESTATE_PAGES.length, ESTATES.length);
    const slugs = new Set<string>();
    const names = new Set<string>();
    for (const page of ESTATE_PAGES) {
      assert.equal(slugs.has(page.slug), false, page.slug);
      slugs.add(page.slug);
      names.add(page.estate.name);
      assert.ok(page.slug.length > 2, page.estate.name);
      assert.match(page.slug, /^[a-z0-9-]+$/);
    }
    assert.equal(names.size, ESTATES.length);
    assert.equal(getEstatePage("tin-yiu")?.estate.name, "天耀邨");
    assert.equal(getEstatePage("wah-fu")?.estate.name, "華富邨");
    assert.equal(getEstatePage("uptown-east")?.estate.name, "泰峯");
    assert.equal(getEstatePage("phoenext")?.estate.name, "薈鳴");
    assert.equal(getEstatePage("sai-kung-town")?.estate.name, "西貢海傍街");
    assert.equal(SKIPPED_ESTATE_REQUESTS.some((item) => item.query === "將軍澳廣場"), true);
    assert.equal(SKIPPED_ESTATE_REQUESTS.some((item) => item.query === "荔景"), true);
  });

  it("keeps public estate pages free of private-only fibre plans", () => {
    const tinYiu = getEstatePage("tin-yiu");
    assert.ok(tinYiu);
    assert.equal(tinYiu.estate.housing, "public");
    const { broadband } = estatePlans(tinYiu.estate);
    assert.ok(broadband.length > 0);
    assert.ok(
      broadband.every((plan) => plan.housing === "all" || plan.housing.includes("public")),
    );
    assert.ok(broadband.every((plan) => plan.housing === "all" || !plan.housing.every((h) => h === "private")));
    assert.match(estateSeoTitle(tinYiu.estate), /天耀邨寬頻｜元朗天水圍公屋適用計劃月費｜齊Quote/);
  });

  it("indexes flagship and exclusive-plan estate pages, not every catalogue row", () => {
    assert.ok(SITEMAP_PAGES.some((page) => page.path === "/estates"));
    const sitemapPaths = new Set(SITEMAP_PAGES.map((page) => page.path));
    const estateUrls = SITEMAP_PAGES.filter((page) => page.path.startsWith("/estates/"));
    assert.equal(estateUrls.length, INDEXABLE_ESTATE_PAGES.length);
    for (const page of ESTATE_PAGES) {
      assert.equal(
        sitemapPaths.has(`/estates/${page.slug}`),
        isIndexableEstatePage(page),
        page.slug,
      );
    }
    assert.equal(isIndexableEstatePage(getEstatePage("tin-yiu")!), true);
    assert.equal(isIndexableEstatePage(getEstatePage("taikoo-shing")!), true);
    assert.equal(isIndexableEstatePage(getEstatePage("kingswood-villas")!), true);
    assert.equal(isIndexableEstatePage(getEstatePage("city-one")!), true);
    assert.equal(isIndexableEstatePage(getEstatePage("yoho")!), true);
    const discoveryParents = [
      "century-gateway",
      "lohas-park",
      "south-horizons",
      "festival-city",
      "laguna-city",
      "heng-fa-chuen",
      "nam-fung-sun-chuen",
      "discovery-bay",
      "metro-city",
      "amoy-gardens",
      "yat-tung",
      "choi-wan",
      "wah-fu",
      "shui-chuen-o",
      "wang-tau-hom",
      "yuet-wu-villa",
      "choi-ming-court",
      "tin-chung-court",
    ] as const;
    assert.equal(discoveryParents.length, 18);
    for (const slug of discoveryParents) {
      const page = getEstatePage(slug);
      assert.ok(page, slug);
      assert.equal(isIndexableEstatePage(page), true, slug);
      assert.equal(sitemapPaths.has(`/estates/${slug}`), true, slug);
    }
    assert.equal(isIndexableEstatePage(getEstatePage("wah-sang-house")!), false);
    assert.equal(sitemapPaths.has("/estates/wah-sang-house"), false);
    assert.equal(isIndexableEstatePage(getEstatePage("wah-kwai")!), false);
    const taikoo = getEstatePage("taikoo-shing")!;
    assert.match(estateSearchNote(taikoo.estate) ?? "", /東區私樓/);
    assert.doesNotMatch(estateSearchNote(taikoo.estate) ?? "", /要地址喺名單內先會出現/);
    assert.match(estateSeoTitle(taikoo.estate), /^太古城寬頻｜/);
    assert.match(estateSeoTitle(getEstatePage("kingswood-villas")!.estate), /^嘉湖山莊寬頻｜/);
    assert.match(estateSeoTitle(getEstatePage("city-one")!.estate), /^沙田第一城寬頻｜/);
    assert.match(estateSeoTitle(getEstatePage("yoho")!.estate), /^YOHO寬頻｜/);
    assert.match(estateSearchNote(getEstatePage("kingswood-villas")!.estate) ?? "", /天耀邨/);
    assert.match(estateSearchNote(getEstatePage("city-one")!.estate) ?? "", /瀝源邨/);
    assert.match(estateSearchNote(getEstatePage("yoho")!.estate) ?? "", /朗城匯/);
    assert.match(estateSearchNote(getEstatePageByName("天耀邨")!.estate) ?? "", /公屋/);
    assert.match(estateSearchNote(getEstatePageByName("瀝源邨")!.estate) ?? "", /沙田第一城/);
    assert.match(estateSearchNote(getEstatePageByName("秀茂坪邨")!.estate) ?? "", /公屋批量/);
    assert.match(estateSearchNote(getEstatePageByName("天瑞邨")!.estate) ?? "", /嘉湖山莊/);
    assert.doesNotMatch(
      SITEMAP_PAGES.map((page) => page.path).join("\n"),
      /\/estates\/.*\?/,
    );
  });

  it("does not change search, plan prices, or locked animation files", () => {
    const search = readFileSync(join(here, "search.ts"), "utf8");
    const card = readFileSync(join(here, "../components/plan-card.tsx"), "utf8");
    const css = readFileSync(join(here, "../styles.css"), "utf8");
    const widget = readFileSync(join(here, "../components/whatsapp-widget.tsx"), "utf8");
    assert.match(search, /parsePlansSearch/);
    assert.match(card, /to="\/plans\/\$planId"/);
    assert.match(css, /plan-list-enter/);
    assert.match(widget, /wa-pulse/);
  });

  it("keeps homepage estate entry as a text line, not a quote-product block", () => {
    const home = readFileSync(join(here, "../routes/index.tsx"), "utf8");
    const panel = readFileSync(join(here, "../components/search-panel.tsx"), "utf8");
    const dir = readFileSync(join(here, "../routes/estates.tsx"), "utf8");
    assert.doesNotMatch(home, /HOME_ESTATE_SLUGS/);
    assert.doesNotMatch(home, /estatesDirTitle/);
    assert.match(panel, /searchPopularLabel/);
    assert.match(panel, /tin-yiu/);
    assert.match(panel, /searchAllEstates/);
    assert.match(panel, /estateDisplayName/);
    assert.match(dir, /estate-dir-q/);
    assert.match(dir, /香港屋苑寬頻比較/);
    assert.match(dir, /href=\{\`\/estates\/\$\{page\.slug\}\`\}/);
    assert.match(dir, /ESTATES\.length/);
    assert.match(dir, /rounded-xl bg-card/);
    assert.match(dir, /estatesIndexCount/);
    assert.match(dir, /estate-dir-district/);
    assert.match(dir, /estateSelectTarget/);
    assert.match(dir, /<details/);
    assert.match(dir, /coverageCheck/);
    assert.match(dir, /skipBlockStep/);
    assert.match(dir, /waFallbackText/);
    assert.match(dir, /<table/);
    assert.match(dir, /FAQPage/);
    const index = readFileSync(join(here, "estate-index.ts"), "utf8");
    assert.match(index, /搵唔到你座單幢樓、唐樓或村屋門牌？WhatsApp 6309 9966 報地址免費查覆蓋/);
    assert.match(index, /新入伙焦點/);
    assert.doesNotMatch(dir, /estatesFindCta/);
    assert.doesNotMatch(dir, /<Select/);
    assert.doesNotMatch(dir, /startTransition/);
    assert.doesNotMatch(dir, /showCards|openDistricts/);
    assert.doesNotMatch(dir, /2026-10-27|3730|最平|最抵|低至|無收佣金|零佣金|無向電訊商/);
    const wahFu = getEstatePage("wah-fu");
    assert.ok(wahFu);
    assert.deepEqual(estateSelectTarget(wahFu.estate), { kind: "page", slug: "wah-fu" });
    const tin = getEstatePage("tin-yiu");
    assert.ok(tin);
    assert.deepEqual(estateSelectTarget(tin.estate), { kind: "page", slug: "tin-yiu" });
  });

  it("lists 香港最新入伙屋苑 in the same catalogue as address search", () => {
    assert.match(readFileSync(join(here, "../routes/estates.tsx"), "utf8"), /香港最新入伙屋苑|estatesNewIntake/);
    assert.equal(NEW_INTAKE_NAMES.size, NEW_INTAKE.length);
    assert.equal(newIntakeGroups(ESTATE_PAGES).reduce((n, group) => n + group.pages.length, 0), NEW_INTAKE.length);
    for (const item of NEW_INTAKE) {
      const row = ESTATES.find((estate) => estate.name === item.name);
      assert.ok(row, item.name);
      assert.equal(searchEstates(item.name, 8)[0]?.name, item.name, item.name);
      assert.equal(matchKnownEstate(item.name)?.name, item.name, item.name);
    }
    assert.equal(matchKnownEstate("朗天峰")?.name, "朗天峰");
    assert.equal(matchKnownEstate("朗天苑")?.name, "朗天苑");
    assert.match(estateIntro(ESTATES.find((item) => item.name === "朗天苑")!), /青山公路－屏山段130號/);
    assert.equal(getEstatePage("long-tin-court")?.estate.housing, "hos");
    assert.equal(getEstatePage("long-tin-peak")?.estate.housing, "private");
    assert.equal(getEstatePage("vista-paradiso")?.estate.name, "聽濤雅苑");
    assert.equal(getEstatePage("monte-vista")?.estate.name, "翠擁華庭");
    assert.equal(getEstatePage("the-beverly-hills")?.estate.name, "比華利山花園");
    assert.equal(getEstatePage("symphony-bay")?.estate.housing, "private");
    assert.equal(getEstatePage("pierhead-garden")?.estate.housing, "private");
    assert.equal(ESTATES.find((item) => item.name === "煥然壹居")?.housing, "hos");
    assert.equal(ESTATES.find((item) => item.name === "煥然懿居")?.housing, "hos");
    assert.equal(getEstatePage("greenfield-garden")?.estate.name, "翠怡花園");
    assert.equal(getEstatePage("tivoli-garden")?.estate.name, "宏福花園");
    assert.equal(getEstatePage("tsing-yi-garden")?.estate.name, "青怡花園");
    assert.equal(ESTATES.find((item) => item.name === "翠林花園")?.district, "屯門");
    assert.equal(isNewIntakeEstate("富蝶邨"), true);
    assert.equal(isNewIntakeEstate("悅安居"), true);
    assert.equal(getEstatePage("pierhead-garden")?.estate.name, "海翠花園");
    assert.equal(getEstatePage("villa-athena")?.estate.name, "雅典居");
    assert.equal(getEstatePage("ocean-view")?.estate.name, "海典灣");
    assert.equal(getEstatePage("mountain-shore")?.estate.name, "曉峯灣畔");
    assert.equal(getEstatePage("double-cove")?.estate.name, "迎海");
    assert.equal(getEstatePage("bayshore-towers")?.estate.name, "海柏花園");
    assert.equal(searchEstates("柴灣常安街簡約公屋")[0]?.name, "柴灣常安街簡約公屋");
    assert.equal(searchEstates("日出康城第12期")[0]?.name, "日出康城第12期");
    assert.equal(ESTATES.find((item) => item.name === "上然")?.district, "大埔");
    assert.equal(ESTATES.find((item) => item.name === "上然")?.housing, "private");
    assert.equal(searchEstates("上然", 8)[0]?.name, "上然");
    assert.equal(matchKnownEstate("上然")?.name, "上然");
    assert.equal(matchKnownEstate("上然第2座")?.name, "上然第2座");
    assert.equal(isNewIntakeEstate("上然"), true);
    assert.equal(isNewIntakeEstate("上然第1座"), true);
    assert.equal(isNewIntakeEstate("上然第3座"), true);
    assert.equal(isNewIntakeEstate("上然第5座"), true);
    assert.equal(isNewIntakeEstate("上然第6座"), true);
    assert.equal(isNewIntakeEstate("上然第7座"), true);
    assert.equal(isNewIntakeEstate("樂嶺軒"), true);
    assert.equal(isNewIntakeEstate("樂嶺樓"), true);
    assert.equal(isNewIntakeEstate("盛頤居"), true);
    assert.equal(isNewIntakeEstate("高宏苑"), true);
    assert.equal(isNewIntakeEstate("清濤苑"), true);
    assert.equal(isNewIntakeEstate("The Monet"), true);
    assert.equal(isNewIntakeEstate("博峯"), true);
    assert.equal(isNewIntakeEstate("安秀苑"), true);
    assert.equal(isNewIntakeEstate("柏蔚森"), true);
    assert.equal(isNewIntakeEstate("樂啟軒"), true);
    assert.equal(isNewIntakeEstate("滶晨"), true);
    assert.equal(isNewIntakeEstate("朗賢峯"), true);
    assert.equal(isNewIntakeEstate("峻譽渣甸山"), true);
    assert.equal(isNewIntakeEstate("滿．意"), true);
    assert.equal(isNewIntakeEstate("恒苑"), false);
    assert.equal(isNewIntakeEstate("錦河邨"), false);
    assert.equal(isNewIntakeEstate("華第"), true);
    assert.equal(isNewIntakeEstate("吉喆"), true);
    assert.equal(isNewIntakeEstate("THE BOUNDARY"), true);
    assert.equal(isNewIntakeEstate("瑜意"), true);
    assert.equal(isNewIntakeEstate("薈淳"), true);
    assert.equal(isNewIntakeEstate("雲向"), true);
    assert.equal(isNewIntakeEstate("滶蘊"), false);
    assert.equal(isNewIntakeEstate("海瑅灣"), false);
    assert.equal(isNewIntakeEstate("澐璟"), true);
    assert.equal(isNewIntakeEstate("凱柏峰"), true);
    assert.equal(isNewIntakeEstate("曉柏峰"), true);
    assert.equal(isNewIntakeEstate("北都滙"), true);
    assert.equal(isNewIntakeEstate("朗然"), true);
    assert.equal(isNewIntakeEstate("海璇"), false);
    assert.equal(isNewIntakeEstate("形瑨"), false);
    assert.equal(isNewIntakeEstate("南灣"), false);
    assert.equal(isNewIntakeEstate("連方"), true);
    assert.equal(isNewIntakeEstate("映居"), true);
    assert.equal(isNewIntakeEstate("擎海"), false);
    assert.equal(isNewIntakeEstate("朗然"), true);
    assert.equal(isNewIntakeEstate("柏瓏"), true);
    assert.equal(isNewIntakeEstate("UNI Residence"), true);
    assert.equal(isNewIntakeEstate("飛揚"), true);
    assert.equal(isNewIntakeEstate("凱和山"), true);
    assert.equal(isNewIntakeEstate("晉環"), false);
    assert.equal(isNewIntakeEstate("揚海"), true);
    assert.equal(isNewIntakeEstate("蔚藍東岸"), true);
    assert.equal(isNewIntakeEstate("天瀧"), true);
    assert.equal(isNewIntakeEstate("天御"), true);
    assert.equal(isNewIntakeEstate("幸薈"), true);
    assert.equal(isNewIntakeEstate("半山名滙"), true);
    assert.equal(isNewIntakeEstate("海嵎"), true);
    assert.equal(isNewIntakeEstate("雅盈峰"), true);
    assert.equal(isNewIntakeEstate("堅尼地道33號"), true);
    assert.equal(isNewIntakeEstate("太子壹號"), true);
    assert.equal(isNewIntakeEstate("嘉居天后"), false);
    assert.equal(isNewIntakeEstate("映匯"), false);
    assert.equal(isNewIntakeEstate("woodis"), false);
    assert.equal(isNewIntakeEstate("the MVP"), false);
    assert.equal(isNewIntakeEstate("瑧博"), false);
    assert.equal(isNewIntakeEstate("柏景峰"), false);
    assert.equal(isNewIntakeEstate("皇都"), false);
    assert.equal(isNewIntakeEstate("朗譽"), true);
    assert.equal(isNewIntakeEstate("南首"), true);
    assert.equal(isNewIntakeEstate("Coasto"), true);
    assert.equal(isNewIntakeEstate("高臨"), true);
    assert.equal(getEstatePage("chill-residence")?.estate.name, "朗譽");
    assert.equal(getEstatePage("chill-residence")?.estate.street, "高超道29號");
    assert.equal(getEstatePage("eight-southpark")?.estate.name, "南首");
    assert.equal(getEstatePage("eight-southpark")?.estate.street, "南角道8號");
    assert.equal(getEstatePage("coasto")?.estate.name, "Coasto");
    assert.equal(getEstatePage("coasto")?.estate.street, "惠風街1號");
    assert.equal(getEstatePage("topside-residences")?.estate.name, "高臨");
    assert.equal(getEstatePage("topside-residences")?.estate.street, "彌敦道350號");
    assert.equal(getEstatePage("tai-choi-yuen-cheung-chau")?.estate.housing, "village");
    assert.equal(getEstatePage("chung-hing-cheung-chau")?.estate.housing, "village");
    assert.equal(getEstatePage("fa-peng-ma-wan")?.estate.housing, "village");
    assert.equal(getEstatePage("pak-kok-kau-tsuen")?.estate.housing, "village");
    assert.equal(getEstatePage("cadenza-sheung-shui")?.estate.name, "華第");
    assert.equal(getEstatePage("33-catchick-street")?.estate.name, "吉喆");
    assert.equal(getEstatePage("the-boundary")?.estate.name, "THE BOUNDARY");
    assert.equal(getEstatePage("zendo-house")?.estate.name, "瑜意");
    assert.equal(getEstatePage("connext")?.estate.name, "薈淳");
    assert.equal(getEstatePage("one-innovale")?.estate.name, "One Innovale");
    assert.equal(getEstatePage("cloudview")?.estate.coverageCheck, true);
    assert.equal(getEstatePage("pavilia-rosa")?.estate.coverageCheck, true);
    assert.equal(getEstatePage("pano-harbour")?.estate.name, "澐璟");
    assert.equal(getEstatePage("hoi-pak-fung")?.estate.name, "凱柏峰");
    assert.equal(getEstatePage("the-paddington")?.estate.name, "曉柏峰");
    assert.equal(getEstatePage("nam-wan-court")?.estate.housing, "hos");
    assert.equal(getEstatePage("northern-hub-kwu-tung")?.estate.coverageCheck, undefined);
    assert.equal(getEstatePage("northern-hub-kwu-tung")?.estate.street, "鄉梓路25號");
    assert.equal(getEstatePage("grand-mayfair")?.estate.name, "柏瓏");
    assert.equal(getEstatePage("grand-jete")?.estate.name, "飛揚");
    assert.equal(getEstatePage("mori-so-kwun-wat")?.estate.name, "凱和山");
    assert.equal(getEstatePage("la-splendeur")?.estate.name, "晉環");
    assert.equal(getEstatePage("montego-bay")?.estate.name, "蔚藍東岸");
    assert.equal(getEstatePage("uni-residence")?.estate.name, "UNI Residence");
    assert.equal(getEstatePage("the-knightsbridge")?.estate.name, "天瀧");
    assert.equal(getEstatePage("the-legacy")?.estate.name, "天御");
    assert.equal(getEstatePage("soyo-square")?.estate.name, "幸薈");
    assert.equal(getEstatePage("soyo-square")?.estate.street, "青山道439號");
    assert.equal(getEstatePage("upper-manor")?.estate.name, "半山名滙");
    assert.equal(getEstatePage("upper-manor")?.estate.street, "高街6號");
    assert.equal(getEstatePage("upper-manor")?.estate.housing, "private");
    assert.equal(getEstatePage("kennedy-bay")?.estate.name, "海嵎");
    assert.equal(getEstatePage("kennedy-bay")?.estate.street, "爹核士街1D號");
    assert.equal(getEstatePage("central-residence-by-the-park")?.estate.name, "雅盈峰");
    assert.equal(getEstatePage("kabitat-tin-hau")?.estate.coverageCheck, true);
    assert.equal(getEstatePage("33-kennedy-road")?.estate.name, "堅尼地道33號");
    assert.equal(getEstatePage("one-edward")?.estate.name, "太子壹號");
    assert.equal(getEstatePage("one-park-place")?.estate.coverageCheck, true);
    assert.equal(getEstatePage("scenic-gardens")?.estate.name, "御景園");
    assert.equal(getEstatePage("scenic-gardens")?.estate.street, "公園南路25號");
    assert.equal(getEstatePage("woodis")?.estate.coverageCheck, true);
    assert.equal(getEstatePage("the-mvp")?.estate.street, "般咸道24-30號");
    assert.equal(getEstatePage("house-muse")?.estate.housing, "private");
    assert.equal(getEstatePage("elize-park")?.estate.street, "洗衣街181號");
    assert.equal(getEstatePage("upper-central")?.estate.street, "堅道48號");
    assert.equal(getEstatePage("diamond-ho-man-tin")?.estate.name, "名鑽");
    assert.ok(getEstatePage("diamond-ho-man-tin")?.estate.aliases.includes("One Princeton"));
    assert.ok(getEstatePage("lung-hsu-ho-man-tin")?.estate.aliases.includes("Terra"));
    assert.equal(getEstatePage("lung-hsu-ho-man-tin")?.estate.street, "太子道西296號");
    assert.equal(getEstatePage("grand-jete")?.estate.aliases[0], "Grand Jete");
    assert.equal(getEstatePage("mori-so-kwun-wat")?.estate.aliases[0], "MORI");
    assert.equal(getEstatePage("la-splendeur")?.estate.aliases[0], "La Splendeur");
    assert.ok(getEstatePage("choi-hung-road")?.estate.aliases.includes("Choi Hung Road Estate"));
    assert.equal(getEstatePage("shing-chi-court")?.estate.street, "宏照道3號");
    assert.equal(getEstatePage("chun-tung-estate")?.estate.coverageCheck, undefined);
    assert.equal(getEstatePage("fung-wong-leng-estate")?.estate.street, "馬適路");
    assert.equal(getEstatePage("bondlane")?.estate.street, "海壇街268號");
    assert.equal(getEstatePage("hemma-amber")?.estate.housing, "hos");
    assert.equal(getEstatePage("sierra-terrace")?.estate.name, "樂嶺軒");
    assert.equal(getEstatePage("the-monet")?.estate.housing, "private");
    assert.equal(getEstatePage("mount-broadcast")?.estate.name, "博峯");
    assert.equal(getEstatePage("deep-water-pavilia")?.estate.name, "滶晨");
    assert.equal(getEstatePage("onmantin")?.estate.name, "朗賢峯");
    assert.equal(getEstatePage("jardini")?.estate.name, "峻譽渣甸山");
    assert.equal(getEstatePage("one-toscana")?.estate.name, "滿．意");
    assert.equal(getEstatePage("one-stanley")?.estate.name, "One Stanley");
    assert.equal(getEstatePage("state-residence")?.estate.name, "皇璇");
    assert.equal(getEstatePage("yan-nga-court")?.estate.coverageCheck, true);
    assert.equal(estateUnlocksPlan("上然", HKBN_INTAKE_OFFER_ESTATES), false);
    assert.equal(isNetvigatorOnlyEstate("上然"), true);
    assert.equal(isNetvigatorOnlyEstate("上然第2座"), true);
    assert.equal(isNetvigatorOnlyEstate("上然第7座"), true);
    assert.equal(isNetvigatorOnlyEstate("天耀邨"), false);
    const leMontFibre = filterPlans({ cat: "broadband", housing: "private", estate: "上然" });
    assert.ok(leMontFibre.length > 0);
    assert.ok(leMontFibre.every((plan) => plan.providerId === "netvigator"));
    const leMontTower = filterPlans({ cat: "broadband", housing: "private", estate: "上然第6座" });
    assert.ok(leMontTower.length > 0);
    assert.ok(leMontTower.every((plan) => plan.providerId === "netvigator"));
    const leMontHome = filterPlans({ cat: "home5g", housing: "private", estate: "上然" });
    assert.ok(leMontHome.length > 0);
    assert.ok(leMontHome.some((plan) => plan.providerId !== "netvigator"));
    const openFibre = filterPlans({ cat: "broadband", housing: "private", estate: "太古城" });
    assert.ok(openFibre.some((plan) => plan.providerId === "hkbn"));
    assert.equal(ESTATES.find((item) => item.name === "東頭村")?.district, "元朗");
    assert.equal(ESTATES.find((item) => item.name === "東頭村")?.housing, "village");
    assert.equal(ESTATES.find((item) => item.name === "東頭邨")?.district, "黃大仙");
    assert.equal(ESTATES.find((item) => item.name === "東頭邨")?.housing, "public");
    assert.equal(searchEstates("東頭村")[0]?.district, "元朗");
    assert.equal(searchEstates("東頭邨")[0]?.district, "黃大仙");
  });

  it("hides HKBN new-move-in fibre until a listed estate is searched", () => {
    const ids = [
      "hkbn-ftth-1000-36m-99-intake",
      "hkbn-ftth-2500-24m-149-intake",
      "hkbn-ftth-2500-36m-149-intake",
      "hkbn-ftth-2x1000-36m-75-intake",
      "hgc-ftth-2000-hos-36m",
    ] as const;
    for (const id of ids) {
      const plan = getPlan(id);
      assert.ok(plan, id);
      assert.equal(plan.newIntakeOffer, true, id);
      assert.equal(plan.quotePick, true, id);
      assert.equal(plan.install, "豁免安裝費", id);
      assert.ok(plan.onlyEstates?.includes("盛緻苑"), id);
    }
    const hidden = filterPlans({ cat: "broadband" }).map((plan) => plan.id);
    for (const id of ids) assert.equal(hidden.includes(id), false, id);
    const intake = filterPlans({ cat: "broadband", intake: true }).map((plan) => plan.id);
    for (const id of ids) assert.equal(intake.includes(id), true, id);
    assert.equal(intake.includes("hkbn-ftth-1000-24m-199-mobile"), false);
    const tinYiuIntake = filterPlans({ cat: "broadband", housing: "public", estate: "天耀邨", intake: true }).map(
      (plan) => plan.id,
    );
    for (const id of ids) assert.equal(tinYiuIntake.includes(id), false, id);
    const tinYiu = filterPlans({ cat: "broadband", housing: "public", estate: "天耀邨" }).map((plan) => plan.id);
    for (const id of ids) assert.equal(tinYiu.includes(id), false, id);
    const unlocked = filterPlans({ cat: "broadband", housing: "hos", estate: "盛緻苑" });
    const unlockedIds = unlocked.map((plan) => plan.id);
    for (const id of ids) assert.equal(unlockedIds.includes(id), true, id);
    const intakeCount = unlocked.filter((plan) => plan.newIntakeOffer).length;
    assert.ok(intakeCount > 0);
    assert.ok(unlocked.slice(0, intakeCount).every((plan) => plan.newIntakeOffer));
    assert.ok(unlocked.slice(intakeCount).every((plan) => !plan.newIntakeOffer));
    assert.equal(estateUnlocksPlan("盛緻苑", HKBN_INTAKE_OFFER_ESTATES), true);
    assert.equal(estateUnlocksPlan("宋皇臺站簡約公屋", HKBN_INTAKE_OFFER_ESTATES), true);
    assert.equal(estateUnlocksPlan("樂嶺樓", HKBN_INTAKE_OFFER_ESTATES), true);
    assert.equal(estateUnlocksPlan("健茵樓", HKBN_INTAKE_OFFER_ESTATES), true);
    assert.equal(estateUnlocksPlan("天耀邨", HKBN_INTAKE_OFFER_ESTATES), false);
    assert.equal(estateUnlocksPlan(undefined, HKBN_INTAKE_OFFER_ESTATES), false);
    assert.equal(isNewIntakeEstate("朗天苑"), true);
    assert.equal(isNewIntakeEstate("朗杏閣"), true);
    assert.equal(isNewIntakeEstate("朗松閣"), true);
    assert.equal(isNewIntakeEstate("朗桃閣"), true);
    assert.equal(isNewIntakeEstate("天耀邨"), false);
    assert.equal(estateUnlocksPlan("朗天苑", HKBN_INTAKE_OFFER_ESTATES), true);
    assert.equal(estateUnlocksPlan("朗杏閣", HKBN_INTAKE_OFFER_ESTATES), true);
    assert.equal(estateUnlocksPlan("朗天苑朗杏閣", HKBN_INTAKE_OFFER_ESTATES), true);
    const longHeng = filterPlans({ cat: "broadband", housing: "hos", estate: "朗杏閣" }).map((plan) => plan.id);
    for (const id of ids) assert.equal(longHeng.includes(id), true, id);
    const lph = filterPlans({ cat: "broadband", housing: "public", estate: "簡約公屋恆光街項目" }).map((plan) => plan.id);
    assert.equal(lph.includes("hgc-ftth-2000-hos-36m"), true);
    const gsh = filterPlans({ cat: "broadband", housing: "hos", estate: "綠置居" }).map((plan) => plan.id);
    assert.equal(gsh.includes("hgc-ftth-2000-hos-36m"), true);
    const shing = estatePlans(ESTATES.find((item) => item.name === "盛緻苑")!);
    assert.ok(ids.every((id) => shing.broadband.some((plan) => plan.id === id)));
    const tin = estatePlans(ESTATES.find((item) => item.name === "天耀邨")!);
    assert.ok(ids.every((id) => !tin.broadband.some((plan) => plan.id === id)));
  });

  it("hides Netvigator new-move-in fibre from public lists and estate unlock", () => {
    const id = "netvigator-ftth-1000-36m-78-intake";
    const plan = getPlan(id)!;
    assert.equal(plan.providerId, "netvigator");
    assert.equal(plan.newIntakeOffer, true);
    assert.equal(plan.quotePick, true);
    assert.equal(plan.staffOffer, "nv78");
    assert.equal(plan.monthlyFee, 78);
    assert.equal(plan.contractMonths, 36);
    assert.equal(plan.speedMbps, 1000);
    assert.equal(plan.install, "豁免安裝費");
    assert.match(plan.perks.join(" "), /MX4050/);
    assert.match(plan.perks.join(" "), /Now TV/);
    assert.ok(plan.onlyEstates?.includes("盛緻苑"));
    assert.ok(plan.onlyEstates?.includes("欣寶路項目"));
    assert.equal(plan.onlyEstates?.includes("朗天苑"), false);
    assert.equal(plan.onlyEstates?.includes("安麗苑"), false);
    const hidden = filterPlans({ cat: "broadband" }).map((row) => row.id);
    assert.equal(hidden.includes(id), false);
    const intake = filterPlans({ cat: "broadband", intake: true }).map((row) => row.id);
    assert.equal(intake.includes(id), false);
    const tinYiu = filterPlans({ cat: "broadband", housing: "public", estate: "天耀邨" }).map((row) => row.id);
    assert.equal(tinYiu.includes(id), false);
    const longTin = filterPlans({ cat: "broadband", housing: "hos", estate: "朗天苑" }).map((row) => row.id);
    assert.equal(longTin.includes(id), false);
    const onLai = filterPlans({ cat: "broadband", housing: "hos", estate: "安麗苑" }).map((row) => row.id);
    assert.equal(onLai.includes(id), false);
    for (const name of NETVIGATOR_INTAKE_OFFER_ESTATES) {
      assert.equal(estateUnlocksPlan(name, NETVIGATOR_INTAKE_OFFER_ESTATES), true, name);
    }
    const shing = filterPlans({ cat: "broadband", housing: "hos", estate: "盛緻苑" }).map((row) => row.id);
    assert.equal(shing.includes(id), false);
    const lokLing = filterPlans({ cat: "broadband", housing: "public", estate: "樂嶺都匯" }).map((row) => row.id);
    assert.equal(lokLing.includes(id), false);
    const yanPo = filterPlans({ cat: "broadband", housing: "public", estate: "簡約公屋欣寶路項目" }).map((row) => row.id);
    assert.equal(yanPo.includes(id), false);
    const olympic = filterPlans({ cat: "broadband", housing: "public", estate: "世運道簡約公屋啟德站" }).map(
      (row) => row.id,
    );
    assert.equal(olympic.includes(id), false);
    const gsh = filterPlans({ cat: "broadband", housing: "hos", estate: "綠置居" }).map((row) => row.id);
    assert.equal(gsh.includes(id), false);
    const shingPage = estatePlans(ESTATES.find((item) => item.name === "盛緻苑")!);
    assert.equal(
      shingPage.broadband.some((row) => row.id === id),
      false,
    );
    const longTinPage = estatePlans(ESTATES.find((item) => item.name === "朗天苑")!);
    assert.equal(
      longTinPage.broadband.some((row) => row.id === id),
      false,
    );
  });

  it("hides the HKBN $0 fibre plan until a listed estate is searched", () => {
    const zero = getPlan("hkbn-ftth-1000-24m-0-flash")!;
    const giga = getPlan("hkbn-ftth-2500-36m-148-flash")!;
    assert.equal(zero.providerId, "hkbn");
    assert.equal(zero.flashOffer, true);
    assert.equal(zero.latestOffer, true);
    assert.equal(zero.quotePick, true);
    assert.equal(zero.newIntakeOffer, undefined);
    assert.equal(zero.monthlyFee, 0);
    assert.equal(zero.contractMonths, 24);
    assert.equal(zero.speedMbps, 1000);
    assert.equal(zero.install, "豁免安裝費");
    assert.equal(zero.prepaid, undefined);
    assert.match(zero.limits ?? "", /不須預繳 HK\$780/);
    assert.doesNotMatch(`${zero.name} ${zero.perks.join(" ")} ${zero.limits}`, /myTV/i);
    assert.ok(zero.perks.includes("名額有限"));
    assert.ok(zero.onlyEstates?.includes("長沙灣邨"));
    assert.ok(zero.onlyEstates?.includes("白田邨"));
    assert.ok(zero.onlyEstates?.includes("彩頤居"));
    assert.ok(zero.onlyEstates?.includes("天恩邨"));
    assert.ok(zero.onlyEstates?.includes("榮昌邨"));
    assert.equal(giga.onlyEstates?.includes("白田邨"), false);
    assert.equal(giga.onlyEstates?.includes("彩頤居"), true);
    assert.equal(giga.monthlyFee, 148);
    assert.equal(giga.contractMonths, 36);
    assert.equal(giga.speedMbps, 2500);
    assert.equal(giga.install, "豁免安裝費");
    assert.match(giga.perks.join(" "), /BE230/);
    assert.match(giga.perks.join(" "), /現金券/);
    const hidden = filterPlans({ cat: "broadband" }).map((plan) => plan.id);
    assert.equal(hidden.includes(zero.id), false);
    assert.equal(hidden.includes(giga.id), false);
    const intake = filterPlans({ cat: "broadband", intake: true }).map((plan) => plan.id);
    assert.equal(intake.includes(zero.id), false);
    assert.equal(estateUnlocksPlan("白田邨", HKBN_FLASH_OFFER_ESTATES), false);
    assert.equal(estateUnlocksPlan("白田邨", HKBN_ZERO_FEE_ESTATES), true);
    assert.equal(estateUnlocksPlan("彩頤居", HKBN_ZERO_FEE_ESTATES), true);
    for (const name of HKBN_ZERO_FEE_ESTATES) {
      assert.equal(estateUnlocksPlan(name, HKBN_ZERO_FEE_ESTATES), true, name);
    }
    assert.equal(estateUnlocksPlan("長沙灣邨", HKBN_FLASH_OFFER_ESTATES), true);
    const pakTin = filterPlans({ cat: "broadband", housing: "public", estate: "白田邨" }).map((plan) => plan.id);
    assert.equal(pakTin.includes(zero.id), true);
    assert.equal(pakTin.includes(giga.id), false);
    const unlocked = filterPlans({ cat: "broadband", housing: "public", estate: "長沙灣邨" }).map((plan) => plan.id);
    assert.equal(unlocked.includes(zero.id), true);
    assert.equal(unlocked.includes(giga.id), true);
    const kamFai = filterPlans({ cat: "broadband", housing: "hos", estate: "錦暉苑" }).map((plan) => plan.id);
    assert.equal(kamFai.includes(zero.id), true);
    const cheerful = filterPlans({ cat: "broadband", housing: "hos", estate: "彩頤居" }).map((plan) => plan.id);
    assert.equal(cheerful.includes(zero.id), true);
    const tinYan = filterPlans({ cat: "broadband", housing: "public", estate: "天恩邨" }).map((plan) => plan.id);
    assert.equal(tinYan.includes(zero.id), true);
    assert.equal(tinYan.includes(giga.id), false);
    const wingCheong = filterPlans({ cat: "broadband", housing: "public", estate: "榮昌邨" }).map((plan) => plan.id);
    assert.equal(wingCheong.includes(zero.id), true);
    const elsewhere = filterPlans({ cat: "broadband", housing: "public", estate: "天耀邨" }).map((plan) => plan.id);
    assert.equal(elsewhere.includes(zero.id), false);
    const cheung = estatePlans(ESTATES.find((item) => item.name === "長沙灣邨")!);
    assert.ok(cheung.broadband.some((plan) => plan.id === zero.id));
    const pakTinPage = estatePlans(ESTATES.find((item) => item.name === "白田邨")!);
    assert.ok(pakTinPage.broadband.some((plan) => plan.id === zero.id));
    assert.equal(pakTinPage.broadband.some((plan) => plan.id === giga.id), false);
  });

  it("hides HKBN LPR flash fibre until a listed estate is searched", () => {
    const sixtyThree = getPlan("hkbn-ftth-1000-36m-63-flash")!;
    const giga = getPlan("hkbn-ftth-2500-36m-148-flash")!;
    const zero = getPlan("hkbn-ftth-1000-24m-0-flash")!;
    assert.equal(sixtyThree.providerId, "hkbn");
    assert.equal(sixtyThree.flashOffer, true);
    assert.equal(sixtyThree.quotePick, true);
    assert.equal(sixtyThree.newIntakeOffer, undefined);
    assert.equal(sixtyThree.monthlyFee, 63);
    assert.equal(sixtyThree.contractMonths, 36);
    assert.equal(sixtyThree.speedMbps, 1000);
    assert.equal(sixtyThree.install, "豁免安裝費");
    assert.ok(sixtyThree.perks.includes("免 3 個月月費"));
    assert.match(sixtyThree.prepaid ?? "", /HK\$200/);
    assert.deepEqual(sixtyThree.housing, ["public", "hos", "private"]);
    assert.ok(sixtyThree.onlyEstates?.includes("安泰邨"));
    assert.equal(sixtyThree.onlyEstates?.includes("長沙灣邨"), false);
    assert.ok(giga.onlyEstates?.includes("安泰邨"));
    assert.ok(giga.onlyEstates?.includes("長沙灣邨"));
    assert.ok(giga.housing.includes("private"));
    const hidden = filterPlans({ cat: "broadband" }).map((plan) => plan.id);
    assert.equal(hidden.includes("hkbn-ftth-1000-36m-63-flash"), false);
    const intake = filterPlans({ cat: "broadband", intake: true }).map((plan) => plan.id);
    assert.equal(intake.includes("hkbn-ftth-1000-36m-63-flash"), false);
    const cheungShaWan = filterPlans({ cat: "broadband", housing: "public", estate: "長沙灣邨" }).map((plan) => plan.id);
    assert.equal(cheungShaWan.includes("hkbn-ftth-1000-36m-63-flash"), false);
    assert.equal(cheungShaWan.includes("hkbn-ftth-2500-36m-148-flash"), true);
    assert.equal(cheungShaWan.includes(zero.id), true);
    for (const name of HKBN_LPR_FLASH_ESTATES) {
      assert.equal(estateUnlocksPlan(name, HKBN_LPR_FLASH_ESTATES), true, name);
      assert.equal(matchKnownEstate(name)?.name, name, name);
    }
    const onTai = filterPlans({ cat: "broadband", housing: "public", estate: "安泰邨" }).map((plan) => plan.id);
    assert.equal(onTai.includes("hkbn-ftth-1000-36m-63-flash"), true);
    assert.equal(onTai.includes("hkbn-ftth-2500-36m-148-flash"), true);
    assert.equal(onTai.includes(zero.id), false);
    const rambler = filterPlans({ cat: "broadband", housing: "private", estate: "藍澄灣" }).map((plan) => plan.id);
    assert.equal(rambler.includes("hkbn-ftth-1000-36m-63-flash"), true);
    assert.equal(rambler.includes("hkbn-ftth-2500-36m-148-flash"), true);
    const greenery = filterPlans({ cat: "broadband", housing: "private", estate: "翠怡花園" }).map((plan) => plan.id);
    assert.equal(greenery.includes("hkbn-ftth-1000-36m-63-flash"), true);
    const floridian = filterPlans({ cat: "broadband", housing: "private", estate: "逸意居" }).map((plan) => plan.id);
    assert.equal(floridian.includes("hkbn-ftth-1000-36m-63-flash"), true);
    const cheerful = filterPlans({ cat: "broadband", housing: "hos", estate: "彩頤居" }).map((plan) => plan.id);
    assert.equal(cheerful.includes("hkbn-ftth-1000-36m-63-flash"), true);
    assert.equal(searchEstates("逸瓏園", 8)[0]?.name, "逸瓏園");
    assert.equal(searchEstates("樂嘉中心", 8)[0]?.name, "樂嘉中心");
    assert.equal(searchEstates("彩頤居", 8)[0]?.name, "彩頤居");
    const onTaiPage = estatePlans(ESTATES.find((item) => item.name === "安泰邨")!);
    assert.ok(onTaiPage.broadband.some((plan) => plan.id === "hkbn-ftth-1000-36m-63-flash"));
    assert.ok(onTaiPage.broadband.some((plan) => plan.id === "hkbn-ftth-2500-36m-148-flash"));
    assert.equal(
      onTaiPage.broadband.some((plan) => plan.id === "hkbn-ftth-1000-24m-0-flash"),
      false,
    );
  });

  it("cites Tin Yiu from the filtered catalogue without a lowest-price claim", () => {
    const estate = getEstatePage("tin-yiu")!.estate;
    const cite = estateCite(estate, "zh");
    const { broadband, home5g } = estatePlans(estate);
    const first = broadband[0]!;
    const text = cite.sentences.join("");
    assert.equal(cite.sentences.length, 2);
    assert.equal(
      cite.sentences[0],
      "天耀邨喺元朗，屬公屋。呢頁只列出適用於呢個樓類嘅參考計劃，唔好用其他樓類嘅月費去估；覆蓋同裝唔裝到，以電訊商確認為準。",
    );
    assert.match(
      cite.sentences[1] ?? "",
      new RegExp(
        `^以站內篩選，適用於天耀邨（公屋）嘅光纖參考計劃，列表第一條係.+ ${first.name.replace(/[()]/g, "\\$&")}，牌面月費 HK\\$${first.monthlyFee}，合約 ${first.contractMonths} 個月。`,
      ),
    );
    assert.match(cite.note ?? "", new RegExp(`${broadband.length} 個光纖`));
    assert.match(cite.note ?? "", new RegExp(`${home5g.length} 個 5G`));
    assert.equal(cite.caption, "適用天耀邨嘅光纖參考計劃（頭幾條）");
    assert.equal(cite.rows.length, Math.min(4, broadband.length));
    assert.equal(cite.rows[0]?.fee, formatFee(first.monthlyFee));
    assert.equal(cite.rows[0]?.name.includes(first.name), true);
    for (const word of ["最抵", "最低", "最平", "保證價", "全部地址都可以申請"]) {
      assert.equal(text.includes(word), false, word);
    }
    const page = readFileSync(join(here, "../routes/estates_.$slug.tsx"), "utf8");
    assert.match(page, /estateCite\(estate, locale\)/);
    assert.match(page, /estateFaq\(estate\)/);
    assert.match(page, /twitter:description/);
    const en = estateCite(estate, "en").sentences.join(" ");
    assert.match(en, /Tin Yiu/);
    assert.match(en, /public housing/i);
  });

  it("uses one locked opening, FAQ, and surrounding template without hardcoded board fees", () => {
    const source = readFileSync(join(here, "estate-pages.ts"), "utf8");
    assert.doesNotMatch(source, /牌面月費 HK\$\d/);
    assert.doesNotMatch(source, /最平|全部地址都可以申請|指定屋苑計劃要地址在名單內/);
    const flash = getPlan("hkbn-ftth-1000-36m-98-sep30")!;
    const icable = getPlan("icable-ftth-1000-48m-58")!;
    const listedFlash = getPlan("hkbn-ftth-1000-36m-63-flash")!;
    const ordinary = getPlan("hkbn-ftth-1000-36m-98")!;
    const villageAddress = getPlan("cmhk-ftth-1000-village-24m-218")!;
    assert.equal(isIcableDesignatedEstatePlan(icable), true);
    assert.equal(fibreOpeningAddon(flash, "private"), "呢條係限時快閃，唔等於呢個屋苑嘅一般月費。");
    assert.equal(fibreOpeningAddon(flash, "private").includes("指定屋苑"), false);
    assert.match(fibreOpeningAddon(icable, "private"), /^呢條計劃名雖然寫指定屋苑/);
    assert.doesNotMatch(fibreOpeningAddon(icable, "private"), /要地址在名單內|全部地址都可以申請/);
    assert.equal(fibreOpeningAddon(icable, "village"), "");
    assert.match(fibreOpeningAddon(listedFlash, "public"), /呢條係限時快閃/);
    assert.match(fibreOpeningAddon(listedFlash, "public"), /指定屋苑優惠只適用於地址已在該計劃名單內嘅單位/);
    assert.doesNotMatch(fibreOpeningAddon(listedFlash, "public"), /呢條計劃名雖然寫指定屋苑/);
    assert.equal(fibreOpeningAddon(ordinary, "private"), "");
    assert.equal(isAddressListPlan(ordinary), false);
    assert.match(fibreOpeningAddon(villageAddress, "village"), /指定屋苑優惠只適用於地址已在該計劃名單內嘅單位/);

    const taikoo = getEstatePage("taikoo-shing")!.estate;
    const opening = estateOpeningParagraphs(taikoo);
    const first = estatePlans(taikoo).broadband[0]!;
    assert.equal(opening[0], "太古城喺東區，屬私樓。呢頁只列出適用於呢個樓類嘅參考計劃，唔好用其他樓類嘅月費去估；覆蓋同裝唔裝到，以電訊商確認為準。");
    assert.match(opening[1] ?? "", new RegExp(`列表第一條係.+，牌面月費 HK\\$${first.monthlyFee}，合約 ${first.contractMonths} 個月。`));
    assert.equal(opening[1]?.endsWith(fibreOpeningAddon(first, taikoo.housing)) ?? false, true);
    assert.equal(estatePlans(taikoo).broadband.some((plan) => plan.id === "icable-ftth-1000-48m-58"), true);
    assert.equal(estateCite(taikoo, "zh").rows.some((row) => row.id === "icable-ftth-1000-48m-58") || estatePlans(taikoo).broadband.findIndex((plan) => plan.id === "icable-ftth-1000-48m-58") >= 4, true);

    const faq = estateFaq(taikoo);
    assert.equal(faq[0]?.q, "太古城寬頻係咪同公屋同一個價？");
    assert.match(faq[0]?.a ?? "", /^唔係。太古城屬私樓。/);
    assert.match(faq[0]?.a ?? "", /在適用樓類入面唔使再限指定屋苑名單，但仍唔等於呢個屋苑一律係呢個價/);
    assert.equal(faq[1]?.q, "太古城寬頻幾錢？");
    assert.equal(faq[1]?.a, `${opening.join("")}想對其他適用計劃，可以喺呢頁繼續睇牌面月費同條款。`);
    const ld = estateJsonLd(getEstatePage("taikoo-shing")!);
    const faqLd = ld["@graph"].find((node) => node["@type"] === "FAQPage");
    assert.equal(faqLd?.mainEntity.length, faq.length);
    faq.forEach((item, index) => {
      assert.equal(faqLd?.mainEntity[index]?.name, item.q);
      assert.equal(faqLd?.mainEntity[index]?.acceptedAnswer.text, item.a);
    });
    const wahFu = getEstatePage("wah-fu")!;
    assert.equal(isIndexableEstatePage(wahFu), true);
    const noindexEstate = getEstatePage("wah-kwai")!;
    assert.equal(isIndexableEstatePage(noindexEstate), false);
    const wahFaq = estateFaq(noindexEstate.estate);
    const wahLd = estateFaqJsonLd(noindexEstate);
    assert.equal(wahLd["@type"], "FAQPage");
    wahFaq.forEach((item, index) => {
      assert.equal(wahLd.mainEntity[index]?.name, item.q);
      assert.equal(wahLd.mainEntity[index]?.acceptedAnswer.text, item.a);
    });

    const surrounding = estateSurroundingCopy(taikoo);
    assert.equal(
      surrounding,
      "太古城寬頻用東區私樓計劃，唔好用其他樓類嘅價。有線寬頻嘅指定屋苑計劃適用於公屋、居屋同私樓，不適用於村屋；在適用樓類入面唔使再限指定屋苑名單，仍然唔等於呢個屋苑一律係呢個價。其他供應商仍然要地址在名單內嘅指定屋苑計劃，只有地址在名單內先會出現。覆蓋同安裝以電訊商確認為準。",
    );
    assert.doesNotMatch(estateSeoDescription(taikoo), /指定屋苑計劃要地址在名單內/);
    assert.match(estateSeoDescription(taikoo), /太古城寬頻用東區私樓計劃/);

    const tinYiu = getEstatePage("tin-yiu")!.estate;
    assert.equal(estateFaq(tinYiu)[0]?.q, "天耀邨寬頻係咪一律同一個價，或者同其他公屋同一個價？");
    assert.doesNotMatch(estateFaq(tinYiu)[0]?.q ?? "", /HK\$/);
    assert.match(estateFaq(tinYiu)[0]?.a ?? "", /^唔係。天耀邨屬公屋。/);
    assert.match(estateSurroundingCopy(tinYiu), /^天耀邨寬頻用元朗公屋計劃/);

    const village = ESTATES.find((item) => item.housing === "village");
    assert.ok(village);
    const villagePlans = estatePlans(village);
    assert.equal(villagePlans.broadband.some((plan) => isIcableDesignatedEstatePlan(plan)), false);
    const villageFaq = estateFaq(village);
    assert.match(villageFaq[0]?.a ?? "", new RegExp(`^唔係。${village.name}屬村屋。`));
    assert.match(villageFaq[0]?.a ?? "", /不適用於村屋。其他供應商仍然要地址在名單內嘅指定屋苑或指定地址計劃，唔等於呢條村一律係呢個價。/);
    assert.doesNotMatch(villageFaq[0]?.a ?? "", /在適用樓類入面唔使再限指定屋苑名單/);
    assert.match(estateSurroundingCopy(village), new RegExp(`^${village.name}寬頻用${village.district}村屋計劃`));
    assert.match(estateSurroundingCopy(village), /或指定地址計劃，只有地址在名單內先會出現/);
    if (!villagePlans.broadband.length) {
      assert.equal(
        estateOpeningParagraphs(village)[1],
        `以站內篩選，而家未有列出適用於${village.name}（村屋）嘅光纖參考計劃。`,
      );
    }

    const facts = estatePageFacts(taikoo, "zh");
    assert.deepEqual(
      facts.neighbors.map((item) => item.slug),
      ["sheung-on-street-lph", "hong-tung-estate"],
    );
    assert.deepEqual(
      facts.neighbors.map((item) => item.label),
      ["柴灣常安街簡約公屋", "康東邨"],
    );
    for (const item of facts.neighbors) {
      assert.equal(item.href, `/estates/${item.slug}`);
      assert.notEqual(item.href, "/estates");
    }
  });
});

describe("public housing block 301s", () => {
  const redirects = publicHousingBlockRedirects();
  const byName = new Map(redirects.map((row) => [row.name, row]));

  it("301s each noindex public 樓／閣 to the parentEstate() page and keeps the route", () => {
    assert.equal(redirects.length, 1565);
    const sources = new Set<string>();
    const sourcePaths = new Set(redirects.map((row) => row.source));
    for (const row of redirects) {
      assert.equal(sources.has(row.source), false, row.source);
      sources.add(row.source);
      assert.match(row.source, /^\/estates\/[a-z0-9]+(?:-[a-z0-9]+)*$/);
      assert.match(row.destination, /^\/estates\/[a-z0-9]+(?:-[a-z0-9]+)*$/);
      assert.notEqual(row.source, row.destination);
      assert.equal(sourcePaths.has(row.destination), false, row.destination);
      const page = getEstatePage(row.slug);
      assert.equal(page?.estate.name, row.name);
      assert.equal(page?.estate.housing, "public");
      assert.equal(isIndexableEstatePage(page!), false);
      assert.equal(parentEstate(page!.estate)?.name, row.parentName);
      const parentPage = getEstatePageByName(row.parentName);
      assert.equal(parentPage?.slug, row.parentSlug);
      assert.equal(row.destination, `/estates/${parentPage!.slug}`);
      assert.equal(estateCanonicalPath(page!), row.destination);
      assert.equal(SITEMAP_PAGES.some((item) => item.path === row.source), false);
    }
    const tungTau = getEstatePage("tung-tau");
    assert.ok(tungTau);
    assert.equal(estateCanonicalPath(tungTau), "/estates/tung-tau");
    assert.equal(getEstatePage("mei-tung-house")?.estate.name, "美東樓");
  });

  it("uses the #224 sample parents from parentEstate(), including 海富苑", () => {
    const samples: [string, string, string, string][] = [
      ["美東樓", "/estates/mei-tung-house", "/estates/tung-tau", "東頭邨"],
      ["美寶樓", "/estates/mei-po-house", "/estates/mei-tung", "美東邨"],
      ["美仁樓", "/estates/mei-yan-house", "/estates/mei-tung", "美東邨"],
      ["美德樓", "/estates/mei-tak-house", "/estates/mei-tung", "美東邨"],
      ["康東樓", "/estates/hong-tung-house", "/estates/tung-tau", "東頭邨"],
      ["裕東樓", "/estates/yu-tung-house", "/estates/tung-tau", "東頭邨"],
      ["耀東樓", "/estates/yiu-tung-house", "/estates/tung-tau", "東頭邨"],
      ["富東樓", "/estates/fu-tung-house", "/estates/tung-tau", "東頭邨"],
      ["泰東樓", "/estates/tai-tung-house", "/estates/tung-tau", "東頭邨"],
      ["宏康樓", "/estates/wang-hong-house", "/estates/lok-fu", "樂富邨"],
      ["健茵樓", "/estates/kin-yan-house", "/estates/hiu-yan-estate", "曉茵邨"],
      ["雅田樓", "/estates/nga-tin-house", "/estates/pak-tin", "白田邨"],
      ["進漁樓", "/estates/chun-yu-house", "/estates/sam-shing-estate", "三聖邨"],
      ["泰民樓", "/estates/tai-man-house", "/estates/tai-yuen", "大元邨"],
      ["海嵐閣", "/estates/hoi-lan-house", "/estates/hoi-fu-court", "海富苑"],
    ];
    for (const [name, source, destination, parentName] of samples) {
      const row = byName.get(name);
      assert.ok(row, name);
      assert.equal(row.source, source, name);
      assert.equal(row.destination, destination, name);
      assert.equal(row.parentName, parentName, name);
      assert.equal(parentEstate(name)?.name, parentName, name);
    }
    const notChuen = redirects.filter((row) => !row.parentName.endsWith("邨"));
    assert.deepEqual(
      notChuen.map((row) => [row.name, row.parentName, row.destination]),
      [
        ["海嵐閣", "海富苑", "/estates/hoi-fu-court"],
        ["海泰閣", "海富苑", "/estates/hoi-fu-court"],
        ["海裕閣", "海富苑", "/estates/hoi-fu-court"],
        ["海韻閣", "海富苑", "/estates/hoi-fu-court"],
        ["海欣閣", "海富苑", "/estates/hoi-fu-court"],
        ["樂嶺樓", "樂嶺都匯", "/estates/lok-ling-hub"],
        ["盛頤居", "樂嶺都匯", "/estates/lok-ling-hub"],
      ],
    );
    assert.equal(byName.has("彩楊閣"), false);
  });

  it("writes the same paths into vercel.json as 301s and leaves other redirects alone", () => {
    const vercel = JSON.parse(readFileSync(join(here, "../../vercel.json"), "utf8")) as {
      redirects: { source: string; destination: string; statusCode: number; has?: unknown }[];
    };
    const estateRules = vercel.redirects.filter((rule) => rule.source.startsWith("/estates/"));
    const other = vercel.redirects.filter((rule) => !rule.source.startsWith("/estates/"));
    assert.deepEqual(
      estateRules.map((rule) => [rule.source, rule.destination, rule.statusCode]),
      redirects.map((row) => [row.source, row.destination, 301]),
    );
    assert.deepEqual(
      other.map((rule) => rule.source),
      [
        "/go/broadband",
        "/go/home5g",
        "/go/village",
        "/go/public",
        "/go/private",
        "/go/hkbn",
        "/sales",
        "/sales/:path*",
        "/desk",
        "/staff",
        "/guides/is-1000m-enough",
        "/guides/village-fees",
        "/guides/village-cmhk",
        "/guides/village-onsite",
        "/guides/village-5g-test",
        "/guides/shop-broadband",
        "/((?!.well-known/assetlinks.json$|manifest.webmanifest$).*)",
        "/(.*)",
        "/(.*)",
      ],
    );
    const broadband = other.find((rule) => rule.source === "/go/broadband");
    const home5g = other.find((rule) => rule.source === "/go/home5g");
    assert.equal(broadband?.destination, "/plans?cat=broadband&from=ad");
    assert.equal(broadband?.statusCode, 302);
    assert.equal(home5g?.destination, "/plans?cat=home5g&from=ad");
    assert.equal(home5g?.statusCode, 302);
    assert.equal(
      vercel.redirects.some((rule) => rule.source === "/guides/home-broadband-2026"),
      false,
    );
    for (const rule of estateRules) {
      assert.equal(rule.statusCode, 301);
      assert.equal(rule.destination.startsWith("/estates/"), true);
      assert.equal("has" in rule, false);
    }
    const route = readFileSync(join(here, "../routes/estates_.$slug.tsx"), "utf8");
    assert.match(route, /getEstatePage\(params\.slug\)/);
    assert.match(route, /if \(!page\) throw notFound\(\)/);
    assert.match(route, /estateCanonicalPath\(page\)/);
    assert.match(route, /noindex,follow/);
  });
});
