import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { hongKongCalendarDate } from "./catalogue-date.ts";
import { averageFee, getPlan } from "./plans.ts";
import { filterPlans } from "./plan-filter.ts";
import { SINGLE_BRAND_GUIDE_SLUGS, carrierBroadbandReferencePlans } from "./guide-carrier-plans.ts";
import {
  CATALOGUE_CONTENT_STAMP,
  SITE,
  VILLAGE_CMHK_OPENING,
  VILLAGE_SPECIFIED_ADDRESS_CITE,
  linkCmhkVillageAmounts,
} from "./site.ts";
import {
  CITE_VISUAL_ROLES,
  GUIDE_INTRO_TERMS_ZH,
  cmhkVillageCitePieces,
  emphasizeGuideTerms,
  markGuidePrices,
  hkbnNetvigatorCitePieces,
  splitGuideTitle,
} from "./guide-typography.ts";
import {
  GUIDES,
  formulaLines,
  getGuide,
  guideCopy,
  guidePlainText,
  guideReadingMinutes,
  rowDisplayText,
  splitTrailingFigure,
} from "./guides.ts";
import { GUIDE_REDIRECTS } from "./guide-redirects.ts";
import { SITEMAP_PAGES, guideJsonLd, sitemapLastmod } from "./seo.ts";
import { descriptionFromDocument, grokOgHeadTags } from "../../scripts/grok-pwa-shared.mjs";

const here = dirname(fileURLToPath(import.meta.url));

describe("guide manuscript dates vs catalogue stamp", () => {
  it("keeps guide lastmod on the manuscript date, not SITE.updated", () => {
    assert.equal(SITE.updated, hongKongCalendarDate());
    assert.equal(CATALOGUE_CONTENT_STAMP, "2026-11-14");
    const fiber = getGuide("fiber");
    assert.ok(fiber);
    assert.equal(fiber.published, "2026-09-09");
    assert.equal(fiber.modified, "2026-11-24");
    assert.equal(sitemapLastmod("/guides/fiber"), "2026-11-24");
    assert.equal(fiber.h1, "香港光纖點揀：先分樓類，再睇月費");
    assert.equal(
      fiber.description,
      "香港光纖唔係一張價。先分公屋、居屋、私樓定村屋，再對 1000M／2500M 參考月費。價錢同覆蓋以電訊商確認為準。",
    );
    assert.equal(
      fiber.descriptionEn,
      "Hong Kong fibre is not one price. Sort public housing, HOS, private or village first, then compare 1000M and 2500M reference fees. The carrier confirms the price and coverage.",
    );
    assert.doesNotMatch(`${fiber.description}\n${fiber.descriptionEn}`, /無佣金|No commission|commission/i);

    const port = getGuide("port-in");
    assert.ok(port);
    assert.equal(port.published, "2026-09-05");
    assert.equal(port.modified, "2026-11-24");
    assert.equal(sitemapLastmod("/guides/port-in"), "2026-11-24");
    assert.equal(sitemapLastmod("/guides/port-in"), port.modified);
    if (SITE.updated !== port.modified) {
      assert.notEqual(sitemapLastmod("/guides/port-in"), SITE.updated);
    }
    const feeGuide = getGuide("home-broadband-2026");
    const feeParagraph = feeGuide?.body
      .flatMap((section) => section.paragraphs)
      .find((paragraph) => paragraph.includes("資料更新"));
    assert.match(feeParagraph ?? "", /資料更新 2026-11-14/);
    assert.equal(feeGuide?.modified, "2026-11-24");

    const publishedWithModified: Record<string, { published: string; modified: string }> = {
      "broadband-total-cost": { published: "2026-10-14", modified: "2026-11-20" },
      "1000m-or-2500m": { published: "2026-10-14", modified: "2026-11-01" },
      "broadband-renewal": { published: "2026-10-21", modified: "2026-11-20" },
      "broadband-stability": { published: "2026-10-21", modified: "2026-10-21" },
      "old-building-broadband": { published: "2026-10-21", modified: "2026-10-21" },
      "home5g-data-cap": { published: "2026-10-21", modified: "2026-11-29" },
      "move-broadband": { published: "2026-10-21", modified: "2026-11-19" },
      "yuen-long": { published: "2026-10-21", modified: "2026-11-01" },
      "mobile-broadband-bundle": { published: "2026-10-21", modified: "2026-10-21" },
      "router-wifi": { published: "2026-10-21", modified: "2026-10-21" },
      "tuen-mun": { published: "2026-10-21", modified: "2026-11-01" },
      "student-plans": { published: "2026-10-21", modified: "2026-10-21" },
      "elderly-broadband": { published: "2026-10-21", modified: "2026-10-21" },
      "kwun-tong": { published: "2026-10-21", modified: "2026-11-01" },
      "ma-on-shan": { published: "2026-10-21", modified: "2026-11-01" },
      "early-termination": { published: "2026-10-21", modified: "2026-11-19" },
      "10g-broadband": { published: "2026-10-21", modified: "2026-10-21" },
      "village-5g-test": { published: "2026-10-21", modified: "2026-10-21" },
      "spectrum-2-3ghz": { published: "2026-10-21", modified: "2026-11-14" },
    };
    for (const [slug, dates] of Object.entries(publishedWithModified)) {
      const guide = getGuide(slug);
      assert.ok(guide, slug);
      assert.equal(guide.published, dates.published);
      assert.equal(guide.modified, dates.modified);
      assert.equal(sitemapLastmod(`/guides/${slug}`), dates.modified);
    }
  });
});

describe("village guide cite", () => {
  const villageFee =
    "村屋有指定地址優惠 HK$218／月（中國移動香港村屋 1000M、24 個月，豁免安裝費原價 HK$680），唔等於所有村屋都係呢個價；同系列正價為 HK$378。";
  const opening = `${linkCmhkVillageAmounts(villageFee)}唔好用私樓或公屋價。有冇線睇條村、條街，列出嘅月費係參考例子。四間固網商牌面月費見本頁「站內參考月費」。`;
  const cite = `${villageFee}唔好用太古城、嘉湖或公屋價去估。有冇線睇條村、條街，列出嘅月費係參考例子。覆蓋要填完整地址。`;
  const who =
    "站內列出嘅村屋光纖計劃，包括中國移動香港、香港寬頻、網上行同 HGC。有線同數碼通嘅家居光纖計劃唔適用村屋。";
  const fees = `${linkCmhkVillageAmounts(villageFee)}香港寬頻特選村屋 2000M（24 個月）HK$229。網上行村屋 1000M（36 個月）HK$278。網上行村屋 2500M HK$376（24 個月同 36 個月）。HGC 村屋 1G 連電話（24 個月）HK$319。四間固網商牌面月費見上面個表。`;

  it("locks the specified-address cite, and keeps CMHK in the provider list", () => {
    const guide = getGuide("village");
    assert.ok(guide);
    assert.equal(guide.h1, "村屋光纖點算：邊間有、幾多錢");
    assert.equal(guide.title, guide.h1);
    assert.equal(guide.seoTitle, "村屋光纖點算｜邊間有、參考月費｜齊Quote");
    assert.equal(guide.published, "2026-09-05");
    assert.equal(guide.modified, "2026-11-20");
    assert.equal(guide.excerpt, opening);
    assert.equal(guide.description, cite);
    assert.equal(guide.body[0]?.paragraphs[0], who);
    assert.equal(
      guide.body[0]?.paragraphs[1],
      "有冇線唔係「新界村屋一律有」，而係睇你條村、條街，甚至左右鄰。同一條村兩邊，可能一邊拉到、一邊要另計路經。下面月費係站內列出嘅參考例子，唔等於新界每條村都裝到，亦唔等於你個地址一定用到同一檔指定地址優惠。覆蓋、上門安裝同最終月費，要填完整地址，以電訊商確認為準。",
    );
    assert.equal(
      guide.body[0]?.paragraphs[2],
      "如果你而家轉台，要先查舊約完約日，再約新線；做法係先裝後停，見[轉台寬頻](/guides/switch-broadband)。",
    );
    assert.equal(guide.body[1]?.paragraphs[0], fees);
    const matrix = guide.body[1]?.matrix;
    assert.ok(matrix);
    assert.deepEqual(matrix.headers, ["固網商", "計劃", "牌面月費", "合約"]);
    assert.deepEqual(
      matrix.rows.map((row) => [row[0], row[2], row[3]]),
      [
        ["中國移動香港（指定地址）", "HK$218／月", "24 個月"],
        ["中國移動香港（正價）", "HK$378／月", "24 個月"],
        ["香港寬頻", "HK$229／月", "24 個月"],
        ["網上行", "HK$278／月", "36 個月"],
        ["網上行", "HK$376／月", "24 個月／36 個月"],
        ["HGC", "HK$319／月", "24 個月"],
      ],
    );
    assert.equal(fees.includes("網上行村屋 1000M（36 個月）HK$278"), true);
    assert.equal(fees.includes("網上行村屋 1000M（24 個月）"), false);
    assert.equal(
      guide.body[1]?.paragraphs[1],
      "以上都係計劃卡上嘅牌面月費；合約期以各計劃為準，唔好當成一律 24 個月（網上行村屋 1000M 為 36 個月）。HK$218 只係中國移動香港村屋 1000M 嘅指定地址優惠，同一系列正價係 HK$378；你個地址計唔計到優惠，要電訊商用完整地址確認。比較計劃時用牌面月費；免月費、回贈、預繳同安裝費要另外計真實平均月費，見[寬頻合約總成本點計](/guides/broadband-total-cost)。真實平均月費只供自己判斷，站內列出嘅係牌面月費。",
    );
    assert.equal(
      guide.body[1]?.paragraphs[2],
      "太古城、嘉湖山莊、沙田第一城同 YOHO 係私樓，見[太古城寬頻](/estates/taikoo-shing)、[嘉湖山莊寬頻](/estates/kingswood-villas)、[沙田第一城寬頻](/estates/city-one)、[YOHO寬頻](/estates/yoho)。嗰啲月費唔可以搬去村屋。公屋批量價同樣唔適用，見[公屋居屋寬頻分別](/guides/public-vs-hos)。",
    );
    assert.equal(guide.body[1]?.paragraphs[2]?.includes("喪啲月費"), false);
    assert.equal(guide.body[1]?.paragraphs[2]?.includes("嗰啲月費"), true);
    assert.equal(
      guide.body[2]?.paragraphs[0],
      "拉線路經、井蓋、天台機位，網上相睇唔晒。需要就約實地視察同現場測 5G。",
    );
    assert.equal(
      guide.body[2]?.paragraphs[1],
      "未有光纖可以一併睇 [5G 家居](/guides/home5g)。5G 家居速度同穩定度視現場訊號，唔好當固定光纖替代。實際覆蓋、安裝期同月費以電訊商確認為準。",
    );
    assert.equal(
      guide.body[2]?.paragraphs[2],
      "以上僅供參考，唔係排名，亦唔保證你座村屋一定有線；實際覆蓋、安裝期、月費同合約，一律以電訊商確認為準。",
    );
    assert.match(guide.excerptEn, /have a specified-address promo of \[HK\$218\/month\]/);
    assert.doesNotMatch(guide.excerpt ?? "", /／月起/);
    assert.doesNotMatch(guide.faq?.[0]?.a ?? "", /／月起/);
    assert.doesNotMatch(`${guide.excerpt}\n${guide.excerptEn}\n${guide.descriptionEn}`, /\/guides\/village-fees|\/guides\/village-cmhk/);
    assert.match(guide.excerptEn, /list price in the same series is \[HK\$378\]/);
    assert.match(guide.descriptionEn ?? "", /specified-address promo of HK\$218\/month/);
    assert.match(guide.descriptionEn ?? "", /list price in the same series is HK\$378/);
    assert.equal(
      guide.bodyEn[0]?.paragraphs[0],
      "Village fibre on this site includes CMHK, HKBN, Netvigator and HGC. i-Cable and SmarTone home-fibre plans are not for village houses.",
    );
    assert.equal(
      guide.bodyEn[1]?.paragraphs[0],
      "Village houses have a specified-address promo of [HK$218/month](/plans/cmhk-ftth-1000-village-24m-218) (CMHK village 1000M, 24 months, installation waived from HK$680). That promo is not the price at every village house; the list price in the same series is [HK$378](/plans/cmhk-ftth-1000-village-24m-378). HKBN selected village 2000M (24 months) is HK$229. Netvigator village 1000M (36 months) is HK$278. Netvigator village 2500M is HK$376 for both 24 and 36 months. HGC village 1G with a phone line (24 months) is HK$319. The four-carrier table is above.",
    );
    assert.equal(guidePlainText(opening).includes("["), false);
    assert.equal(guidePlainText(opening).includes("村屋有指定地址優惠 HK$218／月"), true);
    assert.doesNotMatch(guidePlainText(opening), /村屋由 HK\$218(?:／月)?起/);
    assert.equal(sitemapLastmod("/guides/village"), "2026-11-20");

    const blob = [
      guide.excerpt,
      guide.description,
      guide.excerptEn,
      guide.descriptionEn ?? "",
      ...guide.body.flatMap((section) => section.paragraphs),
      ...guide.bodyEn.flatMap((section) => section.paragraphs),
      ...(guide.faq ?? []).flatMap((item) => [item.q, item.a]),
      ...(guide.faqEn ?? []).flatMap((item) => [item.q, item.a]),
    ].join("\n");
    for (const phrase of [
      "只得三間",
      "只得香港寬頻",
      "由 HK$229 起",
      "特選村屋由 HK$229",
      "中國移動、數碼通",
      "中國移動唔適用",
      "最平",
      "only HKBN",
      "i-Cable, CMHK",
      "CMHK and SmarTone",
      "from HK$229",
      "starts at HK$229",
      "Listed plans start at HK$229",
    ]) {
      assert.equal(blob.includes(phrase), false, phrase);
    }
    assert.doesNotMatch(blob, /中國移動[^。\n]{0,16}唔適用/);
    assert.equal((fees.match(/HK\$229/g) ?? []).length, 1);
    assert.match(opening, /\/plans\/cmhk-ftth-1000-village-24m-218/);
    assert.match(opening, /\/plans\/cmhk-ftth-1000-village-24m-378/);
    assert.doesNotMatch(opening, /\/guides\/village-fees/);
    assert.doesNotMatch(opening, /\/guides\/village-cmhk/);
    assert.match(fees, /\/plans\/cmhk-ftth-1000-village-24m-218/);
    assert.match(fees, /\/plans\/cmhk-ftth-1000-village-24m-378/);
    assert.doesNotMatch(fees, /\/guides\/village-fees/);
    assert.equal(guide.related?.includes("village-cmhk"), false);
    assert.deepEqual(
      guide.plans?.map((item) => item.href),
      ["/plans?cat=broadband&housing=village", "/plans?cat=home5g"],
    );
    assert.equal(guide.cta, undefined);
    assert.equal(guide.plansOnlyCta, undefined);
    assert.deepEqual(
      guide.estates?.map((item) => item.href),
      ["/estates"],
    );

    const page = readFileSync(join(here, "../routes/guides_.$slug.tsx"), "utf8");
    const index = readFileSync(join(here, "../routes/guides.tsx"), "utf8");
    assert.match(page, /<GuideRichText text=\{copy\.excerpt\} \/>/);
    assert.match(index, /guidePlainText\(copy\?\.excerpt \?\? ""\)/);
    assert.match(index, /guidePlainText\(copy\.excerpt\)/);

    const messages = readFileSync(join(here, "messages.ts"), "utf8");
    const hero = messages.match(/heroTitle1:\s*"([^"]+)"/);
    assert.equal(hero?.[1], "搵寬頻唔使四圍問");
    assert.equal(hero?.[1]?.codePointAt(0), 0x6435);
  });
});

describe("HKBN vs Netvigator guide", () => {
  it("opens with the approved cite, then the two-carrier table and one plans exit", () => {
    const guide = getGuide("hkbn-vs-netvigator");
    assert.ok(guide);
    assert.equal(guide.category, "fiber");
    assert.equal(guide.h1, "香港寬頻 vs 網上行：月費、計劃同公司比較");
    assert.equal(guide.seoTitle, "香港寬頻 vs 網上行：月費、計劃同公司比較｜1000M／2500M｜齊Quote");
    assert.equal(
      guide.description,
      "按公居屋、私樓、村屋，用站內可見例子比較香港寬頻同網上行嘅 1000M／2500M 參考月費、合約同公司分別。價錢同覆蓋以電訊商確認為準。",
    );
    assert.equal(
      guide.excerpt,
      "同一句 1000M，兩間喺公居屋、私樓、村屋見到嘅月費同合約都可以唔同。下面用站內可見例子分開睇。",
    );
    assert.equal(guide.published, "2026-11-10");
    assert.equal(guide.modified, "2026-11-19");
    assert.equal(sitemapLastmod("/guides/hkbn-vs-netvigator"), "2026-11-19");
    assert.equal(guide.plansOnlyCta, true);
    assert.equal(guide.cta, undefined);
    assert.equal(guide.plans?.length, 1);
    assert.equal(guide.plans?.[0]?.href, "/plans?cat=broadband");
    assert.equal(guide.plans?.[0]?.label, "按樓類睇光纖計劃");
    assert.deepEqual(guide.estates, []);

    const cite = `網上行係 HKT 家居寬頻品牌。全站（各電訊商）光纖參考：公居屋約 HK$58–98／月、私樓約 HK$88–109／月、${VILLAGE_SPECIFIED_ADDRESS_CITE}呢條中國移動香港計劃唔屬呢篇兩間比較。2026 年 11 月站內可見，呢篇只比較香港寬頻同網上行：公居屋／私樓 1000M 香港寬頻約 HK$98／月（24 或 36 個月）、網上行約 HK$108／月（36 個月＋路由器）；村屋係另一套，網上行村屋 1000M 約 HK$278／月，香港寬頻特選村屋 2000M 約 HK$229／月（香港寬頻村屋 1000M（27 個月）約 HK$378／月）。HK$108 只係網上行公居屋／私樓 1000M 例子，唔係全站私樓參考；HK$229 只係香港寬頻特選村屋 2000M 例子，唔係全站村屋起步價。月費、覆蓋同安裝以電訊商確認為準。`;
    assert.equal(guide.answer?.lead.length, 0);
    assert.equal(guide.answer?.cite, cite);
    assert.equal(guide.answer?.cite.includes(VILLAGE_SPECIFIED_ADDRESS_CITE), true);
    assert.doesNotMatch(guide.answer?.cite ?? "", /村屋由 HK\$218(?:／月)?起/);
    assert.match(guide.answer?.cite ?? "", /香港寬頻村屋 1000M（27 個月）約 HK\$378／月/);
    assert.equal((guide.answer?.cite ?? "").includes("1000M 村屋例子約 HK$378"), false);
    assert.match(guide.answer?.cite ?? "", /呢條中國移動香港計劃唔屬呢篇兩間比較/);
    assert.match(
      guide.answerEn?.cite ?? "",
      /HKBN village 1000M is about HK\$378\/month for 27 months/,
    );
    assert.equal(
      (guide.answerEn?.cite ?? "").includes("a village 1000M example is about HK$378/month"),
      false,
    );
    assert.match(guide.answer?.afterCite?.[0] ?? "", /^你想對香港寬頻同網上行/);

    const table = guide.answer?.table;
    assert.ok(table);
    assert.deepEqual(table.headers, [
      "樓類／速率",
      "香港寬頻（站內可見例子）",
      "網上行（站內可見例子）",
    ]);
    assert.equal(table.rows.length, 5);
    assert.equal(table.rows[1]?.[2], "約 HK$108／月（36 個月＋路由器）；綑綁方案約 HK$186–198／月");
    assert.match(table.rows[4]?.[1] ?? "", /特選 2000M 約 HK\$229／月/);
    assert.match(table.rows[4]?.[1] ?? "", /1000M 約 HK\$378／月/);
    assert.match(table.rows[4]?.[2] ?? "", /1000M 約 HK\$278／月/);
    assert.match(table.notes?.[0] ?? "", /\/plans\?cat=broadband&provider=hkbn/);
    assert.match(table.notes?.[0] ?? "", /\/plans\?cat=broadband&provider=netvigator/);

    const page = JSON.stringify(guide);
    const headToHead = page
      .replace(guide.answer?.cite ?? "", "")
      .replace(guide.answerEn?.cite ?? "", "");
    for (const href of [
      "/guides/fiber",
      "/guides/public-hos-fees",
      "/guides/private-1000-fees",
      "/guides/village",
      "/guides/1000m-or-2500m",
      "/guides/contract-fees",
      "/plans?cat=broadband",
    ]) {
      assert.equal(page.includes(href), true, href);
    }
    assert.equal(page.includes("最平"), false);
    assert.equal(page.includes("村屋由 HK$229"), false);
    assert.equal(page.includes("村屋由 HK$218 起"), false);
    assert.equal(page.includes("村屋由 HK$218／月起"), false);
    assert.equal(page.includes("HK$229／月起"), false);
    assert.equal(headToHead.includes("HK$58–98"), false);
    assert.equal(headToHead.includes("HK$88–109"), false);
    assert.equal(JSON.stringify(table).includes("HK$58–98"), false);
    assert.equal(JSON.stringify(table).includes("HK$88–109"), false);
    assert.equal(JSON.stringify(table).includes("中國移動"), false);
    assert.equal(page.includes("118"), false);
    assert.equal(page.includes("六大電訊"), false);
    assert.equal(page.includes("HGC"), false);
    assert.equal(page.includes("有線"), false);
    assert.equal(page.includes("數碼通"), false);

    assert.deepEqual(
      guide.body.map((section) => section.heading),
      ["點樣睇呢張表", "月費比較", "計劃比較", "公司比較", "下一步：按樓類睇光纖計劃"],
    );
    const company = guide.body.find((section) => section.heading === "公司比較");
    assert.deepEqual(
      company?.flow
        ?.filter((block) => block.kind === "p")
        .slice(0, 3)
        .map((block) => (block.kind === "p" ? block.text : "")),
      [
        "網上行係香港電訊（HKT）嘅家居寬頻品牌，服務由 Hong Kong Telecommunications (HKT) Limited 提供。香港寬頻係另一間獨立電訊商，同樣做家居光纖，但兩間唔屬同一集團。",
        "對用家嚟講，分別主要喺報價同配套點組：網上行同一集團仲有流動同媒體服務，所以站內私樓計劃有時會連電話、電視或者其他會籍一齊報。香港寬頻家居計劃多數以寬頻合約同配備為主，部分價錢屬限時快閃，預約安裝有期限。呢啲只係營運同報價方式嘅分別，唔等於邊間覆蓋更廣、安裝更快，或者整體較好。",
        "控股股東係中國移動香港有限公司，仍然獨立上市、分開報價，呢篇比較嘅係香港寬頻家居光纖計劃，唔等同中國移動香港嘅村屋計劃。",
      ],
    );
    assert.equal(JSON.stringify(company).includes("2025 年 9 月"), false);
    assert.equal(JSON.stringify(company).includes("78%"), false);
    assert.equal(JSON.stringify(guide.body).includes("HK$148"), false);
    assert.match(
      company?.flow?.at(-1) && company.flow.at(-1)?.kind === "p"
        ? (company.flow.at(-1)?.text ?? "")
        : "",
      /^呢四樣要以電訊商確認為準/,
    );
    assert.equal(
      GUIDES.filter((item) => item.category === "fiber").some(
        (item) => item.slug === "hkbn-vs-netvigator",
      ),
      true,
    );
    assert.equal(
      SITEMAP_PAGES.some((item) => item.path === "/guides/hkbn-vs-netvigator"),
      true,
    );

    const route = readFileSync(join(here, "../routes/guides_.$slug.tsx"), "utf8");
    const citeAt = route.indexOf("copy.answer.cite");
    const afterAt = route.indexOf("copy.answer.afterCite");
    const tableAt = route.indexOf("<GuideAnswerTable");
    const laterAt = route.indexOf('part="later"');
    assert.ok(citeAt > 0 && afterAt > citeAt && tableAt > afterAt && laterAt > tableAt);
    assert.match(route, /guide\.plansOnlyCta/);
    assert.equal(route.includes("sr-only"), false);
    assert.equal(route.includes("visually-hidden"), false);
  });

  it("breaks the locked cite into visible pieces without changing a character", () => {
    const guide = getGuide("hkbn-vs-netvigator");
    assert.ok(guide?.answer && guide.answerEn);
    for (const cite of [guide.answer.cite, guide.answerEn.cite]) {
      const pieces = hkbnNetvigatorCitePieces(cite);
      assert.ok(pieces);
      assert.equal(pieces.map((piece) => piece.text).join(""), cite);
      assert.equal(
        pieces.some((piece) => piece.role === "note"),
        true,
      );
      assert.equal(
        pieces.some((piece) => piece.role === "site-caveat"),
        true,
      );
      for (const role of CITE_VISUAL_ROLES) {
        assert.equal(
          pieces.some((piece) => piece.role === role),
          true,
          role,
        );
      }
    }
    assert.equal(guide.answer.cite.includes(VILLAGE_SPECIFIED_ADDRESS_CITE), true);
    const zhPieces = hkbnNetvigatorCitePieces(guide.answer.cite);
    assert.ok(zhPieces);
    const opening = zhPieces
      .filter((piece) => piece.placement === "opening")
      .map((piece) => piece.text)
      .join("");
    const later = zhPieces
      .filter((piece) => piece.placement === "later")
      .map((piece) => piece.text)
      .join("");
    assert.equal(opening.includes("HK$58–98"), true);
    assert.equal(opening.includes("HK$98／月"), true);
    assert.equal(opening.includes("HK$108／月"), true);
    assert.equal(opening.includes("呢條中國移動香港計劃唔屬呢篇兩間比較"), false);
    assert.equal(opening.includes("HK$108 只係"), false);
    assert.equal(opening.includes("HK$229 只係"), false);
    assert.equal(opening.includes("月費、覆蓋同安裝以電訊商確認為準"), false);
    assert.equal(later.includes("豁免安裝費原價 HK$680"), true);
    assert.equal(later.includes("唔等於所有村屋都係呢個價"), true);
    assert.equal(later.includes("同系列正價為 HK$378"), true);
    assert.equal(later.includes("呢條中國移動香港計劃唔屬呢篇兩間比較"), true);
    assert.equal(later.includes("HK$108 只係網上行公居屋／私樓 1000M 例子"), true);
    assert.equal(later.includes("HK$229 只係香港寬頻特選村屋 2000M 例子"), true);
    assert.equal(later.includes("月費、覆蓋同安裝以電訊商確認為準"), true);
    const visible = hkbnNetvigatorCitePieces(guide.answer.cite)
      ?.map((piece) => piece.text)
      .join("");
    for (const fact of [
      "網上行係 HKT 家居寬頻品牌。",
      "全站（各電訊商）光纖參考：",
      "公居屋約 HK$58–98／月",
      "私樓約 HK$88–109／月",
      "村屋有指定地址優惠 HK$218／月",
      "中國移動香港村屋 1000M、24 個月，豁免安裝費原價 HK$680",
      "唔等於所有村屋都係呢個價",
      "同系列正價為 HK$378。",
      "呢條中國移動香港計劃唔屬呢篇兩間比較。",
      "2026 年 11 月站內可見，呢篇只比較香港寬頻同網上行：",
      "公居屋／私樓 1000M 香港寬頻約 HK$98／月（24 或 36 個月）",
      "網上行約 HK$108／月（36 個月＋路由器）",
      "村屋係另一套",
      "網上行村屋 1000M 約 HK$278／月",
      "香港寬頻特選村屋 2000M 約 HK$229／月",
      "香港寬頻村屋 1000M（27 個月）約 HK$378／月",
      "HK$108 只係網上行公居屋／私樓 1000M 例子，唔係全站私樓參考",
      "HK$229 只係香港寬頻特選村屋 2000M 例子，唔係全站村屋起步價",
      "月費、覆蓋同安裝以電訊商確認為準。",
    ]) {
      assert.equal(visible?.includes(fact), true, fact);
    }
    assert.equal(hkbnNetvigatorCitePieces(getGuide("fiber")?.answer?.cite ?? ""), null);
    const title = splitGuideTitle(guide.h1);
    assert.ok(title);
    assert.equal(title.title + title.mark + title.subtitle, guide.h1);
    assert.equal(title.title, "香港寬頻 vs 網上行");
    assert.equal(title.subtitle, "月費、計劃同公司比較");
    const intro = emphasizeGuideTerms(guide.answer.afterCite?.[0] ?? "", GUIDE_INTRO_TERMS_ZH);
    assert.equal(intro.replaceAll("**", ""), guide.answer.afterCite?.[0]);
    assert.match(intro, /\*\*香港寬頻\*\*/);
    assert.match(intro, /\*\*網上行\*\*/);
    assert.match(intro, /\*\*樓類\*\*/);
    assert.match(intro, /\*\*速率\*\*/);
    assert.doesNotMatch(intro, /\*\*公居屋\*\*/);
    assert.equal(intro.includes("最平"), false);
  });
});

describe("village fibre fee guide", () => {
  it("lists the HK$378 list price and keeps HK$218 as the specified-address promo", () => {
    const guide = getGuide("village-fees");
    assert.ok(guide);
    assert.equal(
      guide.excerpt,
      `村屋光纖月費係另一套計劃。${VILLAGE_SPECIFIED_ADDRESS_CITE}僅供參考。唔好套用公屋／居屋／私樓月費。`,
    );
    assert.equal(
      guide.description,
      `2026年10月村屋同丁屋光纖係另一套月費，唔好套用公屋或私樓價。${VILLAGE_SPECIFIED_ADDRESS_CITE}可以比較參考計劃，再查你個地址覆蓋。實際安裝以電訊商確認為準。`,
    );
    assert.equal(guide.plans?.length, 1);
    assert.equal(guide.plans?.[0]?.href, "/plans?cat=broadband&housing=village");
    assert.equal(guide.plans?.[0]?.label, "村屋光纖計劃");
    assert.ok(guide.cta);

    const table = guide.body[0]?.table;
    assert.ok(table);
    assert.equal(table.rows[0]?.label, "中國移動香港｜村屋 1000M 光纖（24 個月）正價");
    assert.equal(table.rows[0]?.value, "村屋｜HK$378");
    assert.equal(table.rows[0]?.href, "/plans/cmhk-ftth-1000-village-24m-378");
    assert.equal(table.rows[1]?.label, "中國移動香港｜村屋 1000M 光纖（24 個月）指定地址優惠");
    assert.equal(table.rows[1]?.value, "村屋｜HK$218");
    assert.equal(table.rows[1]?.href, "/plans/cmhk-ftth-1000-village-24m-218");
    assert.equal(table.rows[2]?.label, "香港寬頻｜特選村屋 2000M 光纖（24 個月）");
    assert.equal(table.rows[2]?.value, "村屋｜HK$229");
    assert.equal(table.rows[2]?.href, "/plans/hkbn-village-2000-24m");
    assert.equal(table.rows.length, 8);
    assert.equal(guide.bodyEn[0]?.table?.rows[0]?.href, "/plans/cmhk-ftth-1000-village-24m-378");
    assert.equal(guide.bodyEn[0]?.table?.rows[0]?.value, "Village | HK$378");
    assert.equal(guide.bodyEn[0]?.table?.rows[1]?.href, "/plans/cmhk-ftth-1000-village-24m-218");
    assert.equal(guide.bodyEn[0]?.table?.rows[1]?.value, "Village | HK$218");

    const separate = guide.body.find((section) => section.heading === "點解村屋光纖月費通常分開報");
    assert.equal(
      separate?.paragraphs[0],
      `公屋、居屋好多時有批量合約；村屋、丁屋入線睇條村、條街、井蓋同屋地，所以月費、安裝費、完工期都係另一套。${VILLAGE_SPECIFIED_ADDRESS_CITE}香港寬頻特選村屋 2000M HK$229 係另一行例子，唔等於新界每條村都有。`,
    );
    assert.equal(
      guide.faq[0]?.a,
      `${VILLAGE_SPECIFIED_ADDRESS_CITE}完整表就係本頁，去到網上行村屋 2500M HK$376／36 個月。香港寬頻特選村屋 2000M 係 HK$229／24 個月，係表上另一個例子，唔係全站村屋起步價。呢啲唔係保證價，亦唔等於你條村一定有。實際以電訊商確認為準。`,
    );
    assert.equal(
      guide.faq.find((item) => item.q === "特選村屋計劃係咪每條村都有？")?.a,
      `唔係。香港寬頻特選村屋 2000M HK$229 係特選村屋例子，唔等於新界每條村都有，亦唔係表上起步價。${VILLAGE_SPECIFIED_ADDRESS_CITE}覆蓋以電訊商確認為準。`,
    );

    const page = JSON.stringify(guide);
    assert.equal(page.includes("最平"), false);
    assert.equal(page.includes("村屋由 HK$229 起"), false);
    assert.equal(page.includes("表上由 HK$229 起"), false);
    assert.equal(page.includes("村屋由 HK$218 起"), false);
    assert.equal(page.includes("村屋由 HK$218／月起"), false);
    assert.equal(page.includes(VILLAGE_SPECIFIED_ADDRESS_CITE), true);
    assert.equal(page.includes("由特選村屋 2000M HK$229"), false);
    for (const href of [
      "/plans?cat=broadband&housing=village",
      "/plans?cat=home5g",
      "/guides/village",
      "/guides/home-broadband-2026",
      "/guides/private-1000-fees",
      "/guides/home5g",
      "/guides/tin-shui-wai",
      "/guides/tseung-kwan-o",
      "/guides/estate-filter",
      "/plans/hkbn-village-2000-24m",
      "/plans/cmhk-ftth-1000-village-24m-218",
      "/plans/cmhk-ftth-1000-village-24m-378",
    ]) {
      assert.equal(page.includes(href), true, href);
    }
    assert.equal(page.includes("/guides/village-cmhk"), false);
    assert.equal(guide.related?.includes("village-cmhk"), false);
    assert.equal(guide.plansOnlyCta, undefined);
    assert.equal(sitemapLastmod("/guides/village-fees"), "2026-11-14");
  });
});

describe("CMHK village 1000M guide", () => {
  it("locks the GEO opening, the two-price table, and a single plans exit", () => {
    const guide = getGuide("village-cmhk");
    assert.ok(guide);
    assert.equal(guide.h1, "村屋光纖新選擇：中國移動香港 1000M");
    assert.equal(guide.seoTitle, "村屋光纖新選擇：中國移動香港 1000M｜齊Quote");
    assert.equal(guide.description, VILLAGE_CMHK_OPENING);
    assert.equal(guide.published, "2026-11-14");
    assert.equal(guide.modified, "2026-11-14");
    assert.equal(sitemapLastmod("/guides/village-cmhk"), "2026-11-14");
    assert.equal(
      SITEMAP_PAGES.some((item) => item.path === "/guides/village-cmhk"),
      false,
    );
    assert.equal(guide.plansOnlyCta, true);
    assert.equal(guide.cta, undefined);
    assert.deepEqual(guide.plans, [
      {
        href: "/plans?cat=broadband&housing=village",
        label: "村屋光纖計劃",
        labelEn: "Village fibre plans",
      },
    ]);
    assert.deepEqual(guide.related, ["village", "fiber"]);
    assert.equal(getGuide("fiber")?.related?.includes("village"), true);
    assert.equal(getGuide("village")?.related?.includes("village-cmhk"), false);
    assert.equal(getGuide("village-fees")?.related?.includes("village"), true);

    assert.equal(guide.answer?.lead.length, 0);
    assert.equal(guidePlainText(guide.answer?.cite ?? ""), VILLAGE_CMHK_OPENING);
    const cmhkPieces = cmhkVillageCitePieces(guide.answer?.cite ?? "");
    const cmhkEn = cmhkVillageCitePieces(guide.answerEn?.cite ?? "");
    assert.ok(cmhkPieces && cmhkEn);
    assert.equal(cmhkPieces.map((piece) => piece.text).join(""), guide.answer?.cite);
    assert.equal(cmhkEn.map((piece) => piece.text).join(""), guide.answerEn?.cite);
    assert.equal(
      cmhkPieces.every((piece) => piece.placement === "opening"),
      true,
    );
    assert.equal(
      guidePlainText(cmhkPieces.map((piece) => piece.text).join("")),
      VILLAGE_CMHK_OPENING,
    );
    const cmhkTitle = splitGuideTitle(guide.h1);
    assert.ok(cmhkTitle);
    assert.equal(cmhkTitle.title + cmhkTitle.mark + cmhkTitle.subtitle, guide.h1);
    assert.equal(cmhkTitle.title, "村屋光纖新選擇");
    assert.equal(cmhkTitle.subtitle, "中國移動香港 1000M");
    assert.equal(guidePlainText(guide.excerpt), VILLAGE_CMHK_OPENING);
    assert.match(guide.answer?.cite ?? "", /\/plans\/cmhk-ftth-1000-village-24m-378/);
    assert.match(guide.answer?.cite ?? "", /\/plans\/cmhk-ftth-1000-village-24m-218/);
    assert.match(guide.answer?.afterCite?.[0] ?? "", /\[村屋光纖月費\]\(\/guides\/village\)/);
    assert.match(guide.answer?.afterCite?.[0] ?? "", /\[村屋光纖點算\]\(\/guides\/village\)/);

    const table = guide.answer?.table;
    assert.ok(table);
    assert.deepEqual(table.headers, ["計劃", "月費", "安裝費", "適用"]);
    assert.equal(table.rows.length, 5);
    assert.match(table.rows[0]?.[0] ?? "", /正價/);
    assert.equal(table.rows[0]?.[1], "HK$378");
    assert.equal(table.rows[0]?.[2], "豁免安裝費");
    assert.match(table.rows[0]?.[0] ?? "", /\/plans\/cmhk-ftth-1000-village-24m-378/);
    assert.match(table.rows[1]?.[0] ?? "", /指定地址優惠/);
    assert.equal(table.rows[1]?.[1], "HK$218");
    assert.equal(table.rows[1]?.[2], "豁免安裝費（原價 HK$680）");
    assert.match(table.rows[1]?.[0] ?? "", /\/plans\/cmhk-ftth-1000-village-24m-218/);
    assert.equal(table.rows[2]?.[1], "HK$229");
    assert.equal(table.rows[3]?.[1], "HK$278");
    assert.equal(table.rows[4]?.[1], "HK$319");
    assert.match(table.notes?.[0] ?? "", /\/guides\/village/);

    const route = readFileSync(join(here, "../routes/guides_.$slug.tsx"), "utf8");
    const tableFn = route.slice(
      route.indexOf("function GuideAnswerTable"),
      route.indexOf("function GuideFlow"),
    );
    const scrollAt = tableFn.indexOf("overflow-x-auto");
    const notesAt = tableFn.indexOf("table.notes");
    const scrollClose = tableFn.indexOf("</div>", scrollAt);
    assert.ok(
      scrollAt > 0 && notesAt > scrollClose,
      "table notes sit outside the horizontal scroll",
    );

    const page = JSON.stringify(guide);
    assert.equal(page.includes("最平"), false);
    assert.equal(page.includes("村屋由 HK$229 起"), false);
    assert.equal(page.includes("表上由 HK$229 起"), false);
    assert.equal(page.includes("村屋由 HK$218 起"), false);
    assert.equal(page.includes("村屋由 HK$218／月起"), false);
    assert.equal(page.includes("查核報價"), false);
    assert.equal(page.includes("WhatsApp"), false);
    assert.match(page, /\/plans\?cat=broadband&housing=village/);
    assert.match(page, /\/guides\/village/);
    assert.doesNotMatch(page, /\/guides\/village-fees/);

    const fiber = getGuide("fiber");
    assert.equal(fiber?.answer?.cite.includes(VILLAGE_SPECIFIED_ADDRESS_CITE), true);
    assert.doesNotMatch(fiber?.answer?.cite ?? "", /村屋由 HK\$218(?:／月)?起/);
    assert.equal(sitemapLastmod("/guides/home-broadband-2026"), "2026-11-24");
    assert.equal(sitemapLastmod("/guides/fiber-vs-5g"), "2026-11-14");
  });
});

describe("guide end CTA mobile clearance", () => {
  it("lifts the WhatsApp FAB and pads #guide-end-cta without touching the banner or exits", () => {
    const css = readFileSync(join(here, "../styles.css"), "utf8");
    const route = readFileSync(join(here, "../routes/guides_.$slug.tsx"), "utf8");
    const widget = readFileSync(join(here, "../components/whatsapp-widget.tsx"), "utf8");
    const tip = readFileSync(join(here, "../components/pwa-install-tip.tsx"), "utf8");
    const phone = css.slice(
      css.indexOf("@media (max-width: 639px) {\n  article[data-guide-fab-clear]"),
    );
    assert.ok(phone.startsWith("@media (max-width: 639px)"));
    assert.match(
      phone,
      /article\[data-guide-fab-clear\][\s\S]*padding-bottom:\s*calc\(11rem \+ env\(safe-area-inset-bottom, 0px\)\)/,
    );
    assert.match(
      phone,
      /#guide-end-cta[\s\S]*padding-bottom:\s*calc\(11rem \+ env\(safe-area-inset-bottom, 0px\)\)/,
    );
    assert.match(
      phone,
      /body:has\(\[data-guide-fab-clear\]\) \.guide-fab:not\(\.is-lifted\)[\s\S]*bottom:\s*calc\(2\.75rem \+ env\(safe-area-inset-bottom, 0px\)\)/,
    );
    assert.match(phone, /body:has\(#guide-end-cta\) \.guide-fab:not\(\.is-lifted\)/);

    assert.match(route, /id="guide-end-cta"/);
    assert.match(route, /data-guide-fab-clear=\{answerLed \? "" : undefined\}/);
    assert.match(route, /href=\{primaryPlan\.href\}/);
    assert.match(route, /guide\.plansOnlyCta/);
    assert.match(route, /variant="whatsapp"/);
    assert.match(route, /copy\.ctaButton && copy\.waText/);
    assert.doesNotMatch(route, /guide-end-cta[\s\S]{0,800}wa-pulse-fab/);

    assert.match(widget, /lifted && "is-lifted"/);
    assert.match(widget, /bottom-\[calc\(6\.5rem\+env\(safe-area-inset-bottom\)\)\] sm:bottom-20/);
    assert.match(widget, /trackWaClick/);
    assert.match(tip, /aria-label="加到主畫面"/);
    assert.match(tip, /加到主畫面/);
    assert.match(tip, /aria-label="關閉"/);
    assert.match(tip, /bottom-6/);
    assert.doesNotMatch(tip, /hidden|display:\s*none/);

    const hkbn = getGuide("hkbn-vs-netvigator");
    const village = getGuide("village-fees");
    assert.equal(hkbn?.plansOnlyCta, true);
    assert.equal(hkbn?.plans?.[0]?.href, "/plans?cat=broadband");
    assert.equal(hkbn?.cta, undefined);
    assert.equal(village?.plansOnlyCta, undefined);
    assert.equal(village?.plans?.[0]?.href, "/plans?cat=broadband&housing=village");
    assert.equal(village?.cta?.button, "WhatsApp 查核村屋光纖月費");
  });
});

describe("total-cost and contract-fee guides", () => {
  const FORMULA =
    "（牌面月費 × 實付月數 ＋ 未豁免安裝費 ＋ 預繳 ＋ 其他一次性收費 − 現金回贈 − 禮券面值）÷ 合約總月數";
  const EXAMPLE =
    "假設牌面月費 **HK$98**／月、**36** 個月合約、其中 **3** 個月免月費：實付 33 個月，月費合計 **HK$3,234**。若只計月費，平均約 **HK$89.8**／月。";
  const WITH_EXTRAS =
    "如果同一份合約仲有未豁免安裝費 **HK$800**、現金回贈 **HK$500**，總支出變成 **HK$3,534**，平均約 **HK$98.2**／月。免月費睇落平咗一截，加返安裝費、減走回贈之後，可以同牌面幾乎一樣，甚至更高。";

  function shown(section: {
    paragraphs: string[];
    flow?: { kind: string; text?: string; items?: string[] }[];
  }) {
    const source = section.flow?.length
      ? section.flow
          .map((block) => (block.text != null ? block.text : (block.items ?? []).join("")))
          .join("")
      : section.paragraphs.join("");
    return guidePlainText(source).replace(/\s+/g, "");
  }

  it("keeps the draft H1s, the new total-cost opening, and one plans exit", () => {
    const total = getGuide("broadband-total-cost");
    const fees = getGuide("contract-fees");
    assert.ok(total && fees);

    assert.equal(total.h1, "寬頻合約總成本點計：標示月費同實際平均月費");
    assert.equal(total.seoTitle, "寬頻合約總成本點計：標示月費同實際平均月費｜齊Quote");
    assert.equal(
      total.description,
      "標示月費唔等於合約期內實際平均月費。要計免月費、回贈、預繳、安裝費同行政費；公屋、居屋、私樓同村屋數字唔好混用。僅供參考，以電訊商確認為準。",
    );
    assert.equal(
      total.excerpt,
      "標示月費唔等於實際平均月費。要計合約期、免月費、現金回贈、超市禮券、預繳、未豁免安裝費同行政費，樓類唔好混用。",
    );
    assert.match(total.excerpt, /安裝費/);
    assert.match(total.excerpt, /行政費/);
    assert.match(total.excerpt, /超市禮券/);
    assert.equal(total.published, "2026-10-14");
    assert.equal(total.modified, "2026-11-20");
    assert.equal(sitemapLastmod("/guides/broadband-total-cost"), "2026-11-20");

    assert.equal(fees.h1, "月費以外：安裝費、預繳、合約");
    assert.equal(fees.seoTitle, "月費以外：安裝費、預繳、合約點睇｜齊Quote");
    assert.equal(
      fees.description,
      "計首年總支出，唔好只睇標示月費。問清楚安裝費、預繳、路由器送定租、提早終止點計。實際條款以電訊商確認為準。",
    );
    assert.equal(fees.description.includes("標價"), false);
    assert.equal(fees.description.includes("標示月費"), true);
    assert.equal(fees.excerpt, "計首年總支出，唔好只睇標價。問路由器送定租、提早終止點計。");
    assert.equal(fees.published, "2026-09-09");
    assert.equal(fees.modified, "2026-11-20");
    assert.equal(sitemapLastmod("/guides/contract-fees"), "2026-11-20");

    for (const guide of [total, fees]) {
      const title = splitGuideTitle(guide.h1);
      assert.ok(title);
      assert.equal(title.title + title.mark + title.subtitle, guide.h1);
      assert.equal(guide.plansOnlyCta, true);
      assert.equal(guide.cta, undefined);
      assert.equal(guide.plans?.length, 1);
      assert.equal(guide.plans?.[0]?.href, "/plans?cat=broadband");
      assert.equal(guide.plans?.[0]?.label, "按樓類睇光纖計劃");
      assert.deepEqual(guide.estates, []);
      assert.equal(guide.minutes, guideReadingMinutes(guide));
      assert.equal(guide.body[0]?.paragraphs.includes(guide.disclaimer ?? ""), false);
      assert.equal(guide.excerpt.includes(guide.disclaimer ?? ""), false);

      const page = JSON.stringify({
        excerpt: guide.excerpt,
        body: guide.body,
        faq: guide.faq,
        disclaimer: guide.disclaimer,
        plans: guide.plans,
      });
      assert.equal(page.includes("最平"), false);
      assert.equal(page.includes("WhatsApp"), false);
      assert.equal(page.includes("wa.me"), false);
      assert.equal(page.includes("HK$218"), false);
      assert.equal(page.includes("HK$378"), false);
      for (const section of guide.body) {
        assert.equal(
          shown(section),
          guidePlainText(section.paragraphs.join("")).replace(/\s+/g, ""),
        );
      }
    }

    assert.equal(total.minutes, 6);
    assert.equal(fees.minutes, 4);
    assert.deepEqual(
      total.body.map((section) => section.heading),
      [
        "牌面月費係用來比較，平均月費要自己計",
        "點計真實平均月費",
        "如果係轉台",
        "樓類唔好混用",
        "下一步：對自己地址格價",
      ],
    );
    assert.deepEqual(
      fees.body.map((section) => section.heading),
      [
        "表面月費同合約總支出唔係同一個數",
        "路由器：送、包，定到期要還",
        "完約後會唔會自動轉正價",
        "提早終止",
        "下一步：對自己地址格價",
      ],
    );

    const worked = total.body.find((section) => section.heading === "點計真實平均月費");
    assert.equal(guidePlainText(worked?.paragraphs[1] ?? ""), FORMULA);
    assert.equal(formulaLines(FORMULA).join(""), FORMULA);
    assert.equal(worked?.paragraphs[3], EXAMPLE);
    assert.equal(worked?.paragraphs[4], WITH_EXTRAS);
    const exampleRows = worked?.flow?.filter((block) => block.kind === "rows") ?? [];
    assert.equal(exampleRows.length, 2);
    assert.equal(exampleRows[0]?.kind === "rows" ? exampleRows[0].items.join("") : "", EXAMPLE);
    assert.equal(splitTrailingFigure("假設牌面月費 **HK$98**／月、")?.value, "**HK$98**／月、");
    assert.equal(splitTrailingFigure("**36** 個月合約、"), null);
    for (const [source, shown] of [
      ["**HK$98**／月、", "**HK$98**／月"],
      ["**36** 個月合約、", "**36** 個月合約"],
      ["其中 **3** 個月免月費：", "其中 **3** 個月免月費"],
      ["實付 33 個月，", "實付 33 個月"],
      ["**HK$3,234**。", "**HK$3,234**"],
      ["**HK$89.8**／月。", "**HK$89.8**／月"],
      ["**HK$800**、", "**HK$800**"],
      ["**HK$500**，", "**HK$500**"],
      ["**HK$3,534**，", "**HK$3,534**"],
      ["若只計月費，平均約", "若只計月費，平均約"],
    ] as const) {
      assert.equal(rowDisplayText(source), shown, source);
    }
    for (const block of exampleRows) {
      if (block.kind !== "rows") continue;
      for (const item of block.items) {
        const row = splitTrailingFigure(item);
        const visible = row
          ? `${rowDisplayText(row.label)} ${rowDisplayText(row.value)}`
          : rowDisplayText(item);
        assert.equal(/[、，。：]$/u.test(rowDisplayText(row?.label ?? item)), false, item);
        assert.equal(/[、，。：]$/u.test(visible.trim()), false, item);
      }
    }
    assert.match(worked?.paragraphs.at(-1) ?? "", /\[村屋光纖月費\]\(\/guides\/village\)/);
    assert.doesNotMatch(worked?.paragraphs.at(-1) ?? "", /HK\$218|HK\$378/);

    assert.equal(
      total.disclaimer,
      "以上例子僅供示範計法，連同站內列出計劃一律只供參考，唔係排名，亦唔保證你座樓一定有；實際覆蓋、安裝期、月費、合約同路由器條款，一律以電訊商確認為準。",
    );
    assert.equal(
      fees.disclaimer,
      "以上僅供參考，唔係排名，亦唔保證你座樓一定有；實際覆蓋、安裝期、月費、合約同路由器條款，一律以電訊商確認為準。",
    );
    assert.deepEqual(
      total.faq?.map((item) => item.q),
      [
        "標示月費同平均月費，邊個先係齊Quote 引用？",
        "有免月費，係咪一定平過牌面？",
        "禮券同現金回贈點計？",
        "點解唔好用其他樓類嘅月費來計？",
        "轉台解約費要唔要計入平均月費？",
      ],
    );
    assert.deepEqual(
      fees.faq?.map((item) => item.q),
      [
        "計劃卡上嘅月費包唔包安裝費？",
        "送路由器同包路由器有咩分別？",
        "完約冇回覆會唔會自動續？",
        "提早終止費係點計？",
      ],
    );

    const route = readFileSync(join(here, "../routes/guides_.$slug.tsx"), "utf8");
    const css = readFileSync(join(here, "../styles.css"), "utf8");
    assert.match(route, /broadband-total-cost/);
    assert.match(route, /contract-fees/);
    assert.match(route, /guide\.plansOnlyCta/);
    assert.match(css, /\.guide-inline-link \{[^}]*color: var\(--color-accent\)/);
    assert.doesNotMatch(css, /\.guide-article \.guide-inline-link/);
    assert.doesNotMatch(
      css,
      /color: color-mix\(in srgb, var\(--color-fg\) 70%, var\(--color-muted\)\)/,
    );
  });
});

describe("switch and renewal guides", () => {
  const DISCLAIMER =
    "以上僅供參考，唔係排名，亦唔保證你座樓一定有；實際覆蓋、安裝期、月費、合約同路由器條款，一律以電訊商確認為準。";

  function shown(section: {
    paragraphs: string[];
    flow?: { kind: string; text?: string; items?: string[] }[];
  }) {
    const source = section.flow?.length
      ? section.flow
          .map((block) => (block.text != null ? block.text : (block.items ?? []).join("")))
          .join("")
      : section.paragraphs.join("");
    return guidePlainText(source).replace(/\s+/g, "");
  }

  it("keeps the draft H1s, one plans exit, and the manuscript dates", () => {
    const switched = getGuide("switch-broadband");
    const renewal = getGuide("broadband-renewal");
    assert.ok(switched && renewal);

    assert.equal(switched.h1, "2027 轉台寬頻：完約日、先裝後停、先安裝後生效");
    assert.equal(switched.title, switched.h1);
    assert.equal(switched.seoTitle, "2027 轉台寬頻：完約日、先裝後停、先安裝後生效｜齊Quote");
    assert.equal(switched.slug, "switch-broadband");
    const lockedMeta =
      "2027 轉台寬頻：先查完約日，唔好先取消舊台。家居寬頻唔能夠攜號，要先裝後停。「先安裝後生效」同「先裝後停」唔同。固網電話攜號要分開處理。實際安排以電訊商確認為準。";
    assert.equal(switched.description, lockedMeta);
    assert.equal(switched.excerpt, lockedMeta);
    assert.equal(switched.excerpt.includes("見攜號文"), false);
    assert.equal(switched.description.startsWith("2027 寬頻轉台"), false);
    const opening = switched.opening ?? [];
    assert.deepEqual(
      opening.map((line) => line.text),
      [
        "轉家居寬頻要先查舊約完約日，再約新線安裝期，而唔係先取消舊台。",
        "家居寬頻唔能夠攜號，要先裝後停：新線裝好、測到上網，先停舊台，減少斷網空窗。",
        "留手機號碼係另一套攜號流程，見[攜號轉台點樣做，先唔會斷線](https://www.chaiquote.hk/guides/port-in)。",
        "若要保留家居固網電話號碼，同取消寬頻、同手機攜號都要分開處理，唔好未辦轉攜就先行取消固網電話。詳見下文。",
      ],
    );
    assert.equal(opening[0]?.caveat, undefined);
    assert.equal(opening[1]?.caveat, undefined);
    assert.equal(opening[2]?.caveat, "實際安裝期同完約安排以電訊商確認為準。");
    assert.equal(opening[3]?.caveat, undefined);
    assert.equal(
      guidePlainText(opening[2]?.text ?? "") + (opening[2]?.caveat ?? ""),
      "留手機號碼係另一套攜號流程，見攜號轉台點樣做，先唔會斷線。實際安裝期同完約安排以電訊商確認為準。",
    );
    const openingPlain = opening.map((line) => guidePlainText(line.text) + (line.caveat ?? "")).join("");
    assert.equal(openingPlain.includes("牌面月費"), false);
    assert.equal(openingPlain.includes("HK$"), false);
    assert.equal(openingPlain.includes("最平"), false);
    assert.equal(guideCopy(switched, "zh").opening, switched.opening);
    assert.equal(guideCopy(switched, "en").opening, undefined);
    assert.equal(switched.published, "2026-09-09");
    assert.equal(switched.modified, "2026-11-20");
    assert.equal(sitemapLastmod("/guides/switch-broadband"), "2026-11-20");

    assert.equal(renewal.h1, "寬頻續約點做：新客價同續約價點計");
    assert.equal(renewal.title, renewal.h1);
    assert.equal(renewal.seoTitle, "寬頻續約點做：新客價同續約價點計｜齊Quote");
    assert.equal(
      renewal.description,
      "新客價多數吸引轉台，續約價可能較高。要計實際平均月費，先決定續約定轉台。最終報價以電訊商確認為準。",
    );
    assert.equal(renewal.excerpt, "新客價多數吸引轉台，續約價可能較高。點計實際月費同決定續約定轉台。");
    assert.equal(renewal.published, "2026-10-21");
    assert.equal(renewal.modified, "2026-11-20");
    assert.equal(sitemapLastmod("/guides/broadband-renewal"), "2026-11-20");

    for (const guide of [switched, renewal]) {
      const title = splitGuideTitle(guide.h1);
      assert.ok(title);
      assert.equal(title.title + title.mark + title.subtitle, guide.h1);
      assert.equal(guide.plansOnlyCta, true);
      assert.equal(guide.cta, undefined);
      assert.equal(guide.plans?.length, 1);
      if (guide.slug === "switch-broadband") {
        assert.equal(guide.plans?.[0]?.href, "https://www.chaiquote.hk/plans?cat=broadband");
        assert.equal(guide.plans?.[0]?.label, "光纖格價");
        assert.equal(guide.disclaimer, `${DISCLAIMER}報酬披露見頁尾。`);
      } else {
        assert.equal(guide.plans?.[0]?.href, "/plans?cat=broadband");
        assert.equal(guide.plans?.[0]?.label, "按樓類睇光纖計劃");
        assert.equal(guide.disclaimer, DISCLAIMER);
      }
      assert.deepEqual(guide.estates, []);
      assert.equal(guide.answer, undefined);
      assert.equal(guide.minutes, guideReadingMinutes(guide));
      assert.equal(guide.body[0]?.paragraphs.includes(guide.disclaimer ?? ""), false);
      assert.equal(guide.excerpt.includes(guide.disclaimer ?? ""), false);

      const page = JSON.stringify({
        excerpt: guide.excerpt,
        body: guide.body,
        faq: guide.faq,
        disclaimer: guide.disclaimer,
        plans: guide.plans,
      });
      assert.equal(page.includes("最平"), false);
      assert.equal(page.includes("最抵"), false);
      assert.equal(page.includes("低至"), false);
      if (guide.slug === "switch-broadband") {
        assert.equal(page.includes("WhatsApp 6309 9966"), true);
        assert.equal(page.includes("wa.me"), false);
        assert.equal(page.includes("見攜號文"), false);
        assert.equal(page.includes("[標註："), false);
        assert.equal(page.includes("2026-11-30"), false);
        assert.equal(page.includes("號碼會被收回"), false);
        assert.equal(page.includes("一次性行政費）。"), false);
      } else {
        assert.equal(page.includes("WhatsApp"), false);
        assert.equal(page.includes("wa.me"), false);
      }
      assert.equal(page.includes("HK$218"), false);
      assert.equal(page.includes("HK$378"), false);
      for (const section of guide.body) {
        assert.equal(
          shown(section),
          guidePlainText(section.paragraphs.join("")).replace(/\s+/g, ""),
        );
        for (const block of section.flow ?? []) {
          if (block.kind !== "ul" && block.kind !== "ol") continue;
          for (const item of block.items) {
            const visible = rowDisplayText(item);
            assert.equal(/[、，。：]$/u.test(visible), false, item);
            assert.equal(item.startsWith(visible), true, item);
          }
        }
      }
    }

    assert.equal(switched.minutes, guideReadingMinutes(switched));
    assert.equal(renewal.minutes, 5);
    assert.deepEqual(
      switched.body.map((section) => section.heading),
      [
        "轉寬頻最易搞混嘅 4 個概念",
        "先查舊約完約日",
        "轉台前對一次嘅清單",
        "轉台實際成本同回本期",
        "新線安裝期",
        "重疊幾日，好過空窗",
        "先安裝後生效，同先裝後停唔同",
        "舊台終止同 Cut Form",
        "家居固網電話攜號",
        "安裝費、預繳、路由器",
        "下一步：對自己地址格價",
      ],
    );
    assert.deepEqual(
      renewal.body.map((section) => section.heading),
      [
        "新客價同續約價通常唔同",
        "點計實際平均月費",
        "續約前要問清楚嘅清單",
        "續約常見陷阱",
        "邊種情況續約、邊種轉台",
        "下一步：對市場參考計劃",
      ],
    );

    const checklist = switched.body.find((section) => section.heading === "轉台前對一次嘅清單");
    assert.match(
      checklist?.paragraphs.join("\n") ?? "",
      /\[月費以外：安裝費、預繳、合約\]\(https:\/\/www\.chaiquote\.hk\/guides\/contract-fees\)/,
    );
    assert.match(
      checklist?.paragraphs.join("\n") ?? "",
      /\[寬頻合約總成本點計：標示月費同實際平均月費\]\(https:\/\/www\.chaiquote\.hk\/guides\/broadband-total-cost\)/,
    );
    assert.equal(checklist?.matrix?.headers.length, 4);
    assert.equal(checklist?.matrix?.rows.length, 7);
    assert.equal(checklist?.matrix?.keepWords, true);
    assert.equal(checklist?.heading, checklist?.matrix ? "轉台前對一次嘅清單" : "");
    const concepts = switched.body.find((section) => section.heading === "轉寬頻最易搞混嘅 4 個概念");
    assert.equal(concepts?.matrix?.headers.length, 5);
    assert.equal(concepts?.matrix?.rows.length, 4);
    assert.match(
      switched.body.find((section) => section.heading === "新線安裝期")?.paragraphs[0] ?? "",
      /\[村屋寬頻：實地視察同現場測 5G\]\(https:\/\/www\.chaiquote\.hk\/guides\/village\)/,
    );
    assert.match(
      switched.body.find((section) => section.heading === "安裝費、預繳、路由器")?.paragraphs[2] ?? "",
      /\[攜號轉台點樣做，先唔會斷線\]\(https:\/\/www\.chaiquote\.hk\/guides\/port-in\)/,
    );
    assert.match(
      switched.body.at(-1)?.paragraphs[0] ?? "",
      /\[光纖格價\]\(https:\/\/www\.chaiquote\.hk\/plans\?cat=broadband\)/,
    );
    assert.match(switched.body.at(-1)?.paragraphs[0] ?? "", /揀啱樓類，或者喺首頁/);
    assert.deepEqual(
      switched.faq?.map((item) => item.q),
      [
        "轉寬頻會唔會斷網？",
        "申請要唔要證件？",
        "寬頻可唔可以攜號？",
        "新線同舊約點樣銜接先唔會空窗？",
        "香港轉寬頻點樣計總成本同回本期？",
        "先安裝後生效，係咪等於先裝後停？",
        "家居固網電話可唔可以攜號？",
        "舊台 Cut Form 係唔係一律要提前 30 日交？",
      ],
    );
    assert.equal(
      switched.faq?.[0]?.a,
      "新線未測好就停舊台，屋企會無網。寬頻唔能夠攜號，要**先裝後停**：新線裝好、測到上網，先取消舊台。實際安裝期以電訊商確認為準。",
    );
    assert.equal(
      switched.faq?.[1]?.a,
      "通常要身分證明同安裝地址；有時會問舊台月結單或者管理處資料。每間電訊商要嘅文件可以唔同，申請前向該電訊商確認。",
    );
    assert.equal(
      switched.faq?.[2]?.a,
      "唔可以。寬頻唔能夠攜號過台，要上門裝新線。留手機號碼先至係攜號，見[攜號轉台](/guides/port-in)。",
    );
    assert.equal(
      switched.faq?.[3]?.a,
      "預早問新線預計生效日同舊約完約日、截數日，短時間重疊通常穩陣過剛剛接上。銜接唔到先安排後備上網。",
    );
    assert.equal(
      switched.faq?.[4]?.a,
      "轉台實際成本 = 舊約解約費 + 新計劃一次性開支（未豁免安裝費、預繳、行政費）。回本期（月）= 轉台實際成本 ÷ 每月月費差額。每月月費差額用舊計劃同新計劃嘅牌面月費。解約費點計以合約為準。實際安排以電訊商確認為準。",
    );
    assert.equal(
      switched.faq?.[5]?.a,
      "唔係。先安裝後生效係指可唔可以先上門安裝，合約同收費由約定生效日先開始；先裝後停係新線裝好、測到上網，先停舊台，減少斷網空窗。可預幾耐以該電訊商確認為準。",
    );
    assert.match(switched.faq?.[2]?.a ?? "", /\[攜號轉台\]\(\/guides\/port-in\)/);
    assert.deepEqual(switched.related, [
      "early-termination",
      "port-in",
      "contract-fees",
      "move-broadband",
      "new-estate-intake-broadband-timeline",
      "broadband-renewal",
      "broadband-total-cost",
      "hk-telecom-broadband-price-comparison",
      "fiber",
      "home-broadband-2026",
    ]);
    const cost = switched.body.find((section) => section.heading === "轉台實際成本同回本期");
    assert.equal(
      cost?.paragraphs[0],
      "轉寬頻除咗對好舊約完約日同新線安裝期，仲要計轉台實際成本同回本期，先決定而家轉定等到完約。",
    );
    assert.equal(cost?.paragraphs[0]?.includes("除咁") || cost?.paragraphs[0]?.includes("除咋"), false);
    assert.equal(
      cost?.paragraphs[1],
      "轉台實際成本 = 舊約解約費 + 新計劃一次性開支（未豁免安裝費、預繳、行政費）。回本期（月）= 轉台實際成本 ÷ 每月月費差額。",
    );
    assert.equal(
      cost?.paragraphs[2],
      "每月月費差額，係舊計劃牌面月費減新計劃牌面月費（牌面月費即計劃卡上嘅標示月費）。",
    );
    assert.equal([..."設備未攤折舊"].includes("攤") && "設備未攤折舊".codePointAt("設備未攤折舊".indexOf("攤")), 0x6524);
    assert.match(cost?.paragraphs.join("\n") ?? "", /設備未攤折舊/);
    assert.equal((cost?.paragraphs.join("") ?? "").includes("攥"), false);
    assert.equal(
      cost?.paragraphs[4],
      "公式入面嘅行政費，係指新計劃實際會收、而且未獲豁免嘅一次性行政費。部分手機計劃先常見每月行政費 HK$18 或 HK$28，唔好把呢筆套入光纖或 5G 家居轉台例子。",
    );
    assert.match(cost?.paragraphs.join("\n") ?? "", /時間軸見 \[2027 新入伙屋苑寬頻/);
    assert.match(
      switched.body.at(-1)?.paragraphs[0] ?? "",
      /亦可見 \[2027 香港電訊及寬頻月費比較懶人包\]/,
    );
    assert.match(switched.opening?.[2]?.text ?? "", /見\[攜號轉台點樣做，先唔會斷線\]/);
    assert.equal((switched.opening?.[2]?.text ?? "").includes("見 [攜號"), false);
    assert.match(
      switched.body.find((section) => section.heading === "安裝費、預繳、路由器")?.paragraphs[1] ?? "",
      /轉台涉及嘅解約費、一次性開支同回本期，見上面「轉台實際成本同回本期」。/,
    );
    assert.match(
      switched.faq?.[4]?.a ?? "",
      /每月月費差額用舊計劃同新計劃嘅牌面月費/,
    );
    assert.equal((switched.faq?.[4]?.a ?? "").includes("轉台實際成本 = 舊約解約費"), true);

    const method = renewal.body.find((section) => section.heading === "點計實際平均月費");
    assert.match(method?.paragraphs[0] ?? "", /\[寬頻合約總成本點計\]\(\/guides\/broadband-total-cost\)/);
    assert.match(method?.paragraphs[2] ?? "", /呢頁唔放具體數字例子/);
    assert.doesNotMatch(method?.paragraphs.join("\n") ?? "", /HK\$/);
    const ask = renewal.body.find((section) => section.heading === "續約前要問清楚嘅清單");
    assert.match(ask?.paragraphs.join("\n") ?? "", /\[寬頻路由器點揀\]\(\/guides\/router-wifi\)/);
    assert.match(ask?.paragraphs.join("\n") ?? "", /\[月費以外\]\(\/guides\/contract-fees\)/);
    assert.match(ask?.paragraphs.join("\n") ?? "", /就嚟搬家/);
    assert.match(
      renewal.body.find((section) => section.heading === "邊種情況續約、邊種轉台")?.paragraphs[1] ?? "",
      /\[轉台寬頻\]\(\/guides\/switch-broadband\)/,
    );
    assert.deepEqual(
      renewal.faq?.map((item) => item.q),
      [
        "續約價會唔會同新客價一樣？",
        "點計續約嘅實際平均月費？",
        "續約定轉台好？",
        "完約冇回覆會唔會自動續？",
      ],
    );
    assert.match(renewal.faq?.[1]?.a ?? "", /\[寬頻合約總成本點計\]\(\/guides\/broadband-total-cost\)/);
    assert.match(renewal.faq?.[2]?.a ?? "", /\[轉台寬頻\]\(\/guides\/switch-broadband\)/);
    assert.match(renewal.faq?.[3]?.a ?? "", /\[月費以外\]\(\/guides\/contract-fees\)/);
    const traps = renewal.body.find((section) => section.heading === "續約常見陷阱");
    const trapItems = traps?.flow?.[0]?.kind === "ul" ? traps.flow[0].items : [];
    assert.match(
      traps?.paragraphs.at(-1) ?? "",
      /點計、可唔可以提早終止，要以你簽嘅合約同電訊商確認為準；呢頁只幫你對住合約原文，問清未完約期、終止費同優惠補回。/,
    );
    assert.equal(trapItems.at(-1), traps?.paragraphs.at(-1));
    for (const item of trapItems) {
      assert.equal(item.startsWith(rowDisplayText(item)), true, item);
      assert.equal(guidePlainText(rowDisplayText(item)).length > 0, true, item);
    }

    const route = readFileSync(join(here, "../routes/guides_.$slug.tsx"), "utf8");
    const css = readFileSync(join(here, "../styles.css"), "utf8");
    const tip = readFileSync(join(here, "../components/pwa-install-tip.tsx"), "utf8");
    assert.match(route, /switch-broadband/);
    assert.match(route, /broadband-renewal/);
    assert.match(route, /rowDisplayText/);
    assert.match(route, /id="guide-end-cta"/);
    assert.match(route, /guide\.plansOnlyCta/);
    const openingFn = route.slice(
      route.indexOf("function GuideOpening"),
      route.indexOf("function GuideTitle"),
    );
    assert.match(openingFn, /<p key=\{line\.text\}/);
    assert.match(
      openingFn,
      /\[\s*<GuideRichText key="line" text=\{line\.text\} \/>,\s*line\.caveat \? \([\s\S]*?text-subtle">\s*\{line\.caveat\}\s*<\/span>[\s\S]*?\]/,
    );
    assert.match(route, /copy\.opening\?\.length/);
    assert.doesNotMatch(route, /guide-end-cta[\s\S]{0,800}wa-pulse-fab/);
    assert.match(css, /\.guide-inline-link \{[^}]*color: var\(--color-accent\)/);
    assert.doesNotMatch(css, /\.guide-article \.guide-inline-link/);
    assert.match(
      css,
      /#guide-end-cta[\s\S]*padding-bottom:\s*calc\(11rem \+ env\(safe-area-inset-bottom, 0px\)\)/,
    );
    assert.match(
      css,
      /article\[data-guide-fab-clear\][\s\S]*padding-bottom:\s*calc\(11rem \+ env\(safe-area-inset-bottom, 0px\)\)/,
    );
    assert.match(
      css,
      /body:has\(#guide-end-cta\) \.guide-fab:not\(\.is-lifted\)[\s\S]*bottom:\s*calc\(2\.75rem \+ env\(safe-area-inset-bottom, 0px\)\)/,
    );
    assert.match(tip, /aria-label="加到主畫面"/);
    assert.match(tip, /加到主畫面/);
  });
});

describe("2026-11-24 GEO citation copy", () => {
  const BANNED = /最平|最抵|最佳|最真實|低至/;

  function faqAnswer(ld: ReturnType<typeof guideJsonLd>, q: string) {
    const faq = ld["@graph"].find((node) => node["@type"] === "FAQPage") as
      | { mainEntity: { name: string; acceptedAnswer: { text: string } }[] }
      | undefined;
    return faq?.mainEntity.find((item) => item.name === q)?.acceptedAnswer.text;
  }

  it("replaces the home-broadband opening and appends one FAQ in sync with FAQPage", () => {
    const guide = getGuide("home-broadband-2026");
    assert.ok(guide);
    assert.equal(guide.h1, "2026 家居寬頻 1000M：六大電訊商參考月費比較");
    assert.equal(guide.seoTitle, "2026家居寬頻1000M｜六大電訊月費比較｜齊Quote");
    assert.equal(
      guide.excerpt,
      "六大電訊 1000M 參考月費一眼表。公屋、居屋、私樓、村屋唔好混價。僅供參考，唔係劃一價。",
    );
    assert.deepEqual(
      guide.opening?.map((line) => line.text),
      [
        "家居寬頻邊間好，唔可以一句話斷定；要先分樓類同地址覆蓋，再用同一樓類、同一速率嘅牌面月費並排，亦要睇合約期、路由器同係唔係限時快閃。",
        "呢頁係六大電訊 1000M 參考月費一眼表，唔係全港排名，亦唔保證邊間適合你個地址。",
        "公屋、居屋、私樓、村屋唔好混價；僅供參考，唔係劃一價，月費、覆蓋同安裝以電訊商確認為準。",
      ],
    );
    assert.equal(guide.opening?.some((line) => line.text === guide.excerpt), false);
    const item = guide.faq?.at(-1);
    assert.equal(item?.q, "家居寬頻比較，邊間家居寬頻好？");
    assert.equal(
      item?.a,
      "唔可以一句話斷定邊間好。要先分樓類同地址覆蓋，再用同一樓類、同一速率嘅牌面月費並排，亦要睇合約期、路由器同係唔係限時快閃。呢頁係六大電訊 1000M 參考月費一眼表，唔係全港排名，亦唔保證邊間適合你個地址。月費、覆蓋同安裝以電訊商確認為準。",
    );
    assert.equal(faqAnswer(guideJsonLd(guide), item?.q ?? ""), item?.a);
    assert.doesNotMatch((guide.opening ?? []).map((line) => line.text).join("\n") + (item?.a ?? ""), BANNED);
    const next = guide.body.find((section) => section.heading === "下一步");
    assert.deepEqual(next?.paragraphs, [
      "去 [光纖格價](/plans?cat=broadband) 免費比較計劃卡。覆蓋同月費以電訊商確認為準。地區例子：[天水圍寬頻](/guides/tin-shui-wai)、[沙田寬頻](/guides/sha-tin)、[將軍澳寬頻](/guides/tseung-kwan-o)。",
      "以上只供參考。實際覆蓋、安裝期、月費、合約同路由器條款，一律以電訊商確認為準，唔好假設一定有線或者一定裝到。",
    ]);
    const nextEn = guide.bodyEn.find((section) => section.heading === "Next step");
    assert.deepEqual(nextEn?.paragraphs, [
      "Open [fibre compare](/plans?cat=broadband) and compare the cards for free. Coverage and fees are confirmed by the carrier. District pages: [Tin Shui Wai](/guides/tin-shui-wai), [Sha Tin](/guides/sha-tin), [Tseung Kwan O](/guides/tseung-kwan-o).",
      "The above is for reference only. Coverage, install dates, fees, contracts and router terms are confirmed by the carrier. Do not assume a line exists or that it can be installed.",
    ]);
    const free = guide.faq?.find((item) => item.q === "邊度可以免費比較？");
    assert.equal(
      free?.a,
      "用齊Quote 輸入屋苑，開 [光纖格價](/plans?cat=broadband) 睇計劃卡，再用 WhatsApp 6309 9966 核實。比較免費。非官方客服，唔好傳銀行戶口或信用卡密碼。",
    );
    assert.equal(faqAnswer(guideJsonLd(guide), free?.q ?? ""), guidePlainText(free?.a ?? ""));
    assert.doesNotMatch(free?.a ?? "", /本站無向電訊商收取佣金或廣告費/);
    const freeEn = guide.faqEn?.find((item) => item.q === "Where can I compare for free?");
    assert.equal(
      freeEn?.a,
      "Enter your estate on ChaiQuote, open [fibre compare](/plans?cat=broadband), then confirm on WhatsApp 6309 9966. Comparison is free. Not official customer service. Do not send bank or card passwords.",
    );
    assert.doesNotMatch(freeEn?.a ?? "", /commission or advertising fees/);
    const sharedFee = guide.body[0]?.paragraphs[0] ?? "";
    assert.match(sharedFee, /資料更新 2026-11-14/);
    assert.match(sharedFee, /以上只係站內列出參考，唔係排名，亦唔代表你座樓一定有。$/);
    assert.doesNotMatch(sharedFee, /最終月費、覆蓋同安裝以電訊商確認為準/);
    const sharedFeeEn = guide.bodyEn[0]?.paragraphs[0] ?? "";
    assert.match(sharedFeeEn, /As of 2026-11-14/);
    assert.match(sharedFeeEn, /These are listed examples, not a ranking, and they do not mean your building has them\.$/);
    assert.doesNotMatch(sharedFeeEn, /The carrier confirms the final fee, coverage and installation/);
  });

  it("adds the fiber, public and private FAQs without touching openings", () => {
    const fiber = getGuide("fiber");
    const publicHos = getGuide("public-hos-fees");
    const privateFees = getGuide("private-1000-fees");
    assert.ok(fiber && publicHos && privateFees);
    assert.equal(fiber.opening, undefined);
    assert.equal(publicHos.opening, undefined);
    assert.equal(privateFees.opening, undefined);
    assert.equal(
      fiber.answer?.lead[0],
      "電訊商多數按**樓類**同屋苑入線路經報價。公屋、居屋、私樓、村屋，同一句「1000M」都可以差好遠，所以要先分樓類，再睇月費。",
    );
    assert.equal(publicHos.excerpt, "公屋寬頻月費唔係劃一價。下列係站內列出例子，僅供參考，唔代表你屋苑一定有。");
    assert.equal(privateFees.excerpt, "唔係劃一價。下列係站內列出例子，僅供參考。部分計劃亦適用公屋／居屋，以計劃卡為準。");
    assert.equal(fiber.faq?.at(-1)?.q, "家居寬頻邊間好？");
    assert.equal(
      fiber.faq?.at(-1)?.a,
      "唔可以一句話斷定邊間好。電訊商多數按樓類同屋苑入線路經報價；要先分公屋、居屋、私樓定村屋，再用同一樓類、同一速率嘅牌面月費並排。呢頁唔係全港排名，亦唔保證邊間適合你個地址。價錢同覆蓋以電訊商確認為準。",
    );
    assert.equal(publicHos.faq?.at(-1)?.q, "家居寬頻報價點攞？");
    assert.equal(
      publicHos.faq?.at(-1)?.a,
      "報價要有地址同申請資格。呢頁係公屋／居屋 1000M 嘅站內參考月費例子，只供參考，唔代表你屋苑一定有；實際月費、覆蓋同安裝，一律以電訊商確認為準。",
    );
    assert.equal(privateFees.faq?.at(-1)?.q, "家居寬頻報價點攞？");
    assert.equal(
      privateFees.faq?.at(-1)?.a,
      "報價要有地址同申請資格。呢頁係私樓 1000M 嘅站內參考月費例子，只供參考，唔代表你屋苑一定有；部分計劃亦適用公屋或居屋，以計劃卡為準。實際月費、覆蓋同安裝，一律以電訊商確認為準。",
    );
    for (const guide of [fiber, publicHos, privateFees]) {
      const item = guide.faq?.at(-1);
      assert.ok(item);
      assert.equal(faqAnswer(guideJsonLd(guide), item.q), guidePlainText(item.a));
      assert.doesNotMatch(`${item.q}\n${item.a}`, BANNED);
      assert.equal(item.a.includes("的"), false);
    }
  });

  it("puts the new 5G home and mobile sentences in the first three lines and links the data-cap guide", () => {
    const home5g = getGuide("home5g");
    const mobile = getGuide("mobile");
    const cap = getGuide("home5g-data-cap");
    assert.ok(home5g && mobile && cap);
    assert.equal(home5g.h1, "香港 5G 家居點揀：免拉線，速度視現場");
    assert.equal(mobile.h1, "香港手機月費點揀：先分本地、5G、大灣區");
    assert.equal(cap.excerpt, "5G 家居唔好只睇標示速度。問清楚用量上限、公平使用同用完之後點算。");
    assert.equal(cap.opening, undefined);
    assert.deepEqual(
      home5g.opening?.slice(0, 3).map((line) => line.text),
      [
        "5G 家居寬頻邊間好，唔可以一句話斷定；要先查你個地址嘅覆蓋同訊號，再對計劃卡嘅牌面月費、合約同數據上限。",
        "呢頁講 5G 家居寬頻（免拉線、插電路由器），唔係手機 5G 上台，亦唔好當固定光纖替代。",
        "數據上限同覆蓋要以電訊商確認為準；用量用完之後點算，見 [5G 家居數據上限同公平使用](/guides/home5g-data-cap)。",
      ],
    );
    assert.equal(home5g.opening?.[3]?.text, home5g.excerpt);
    assert.equal(home5g.related?.[0], "home5g-data-cap");
    assert.match(
      home5g.body.find((section) => section.heading === "數據上限同速度")?.paragraphs[1] ?? "",
      /詳情見 \[月費以外\]\(\/guides\/contract-fees\)。五間電訊商各一張代表計劃卡，同計劃卡同一行，見 \[5G 家居數據上限同公平使用\]\(\/guides\/home5g-data-cap\)。/,
    );
    const homeFaq = home5g.faq?.find((item) => item.q === "5G 家居寬頻幾錢？邊間好？");
    assert.equal(homeFaq?.q, "5G 家居寬頻幾錢？邊間好？");
    assert.equal(
      guidePlainText(homeFaq?.a ?? ""),
      "唔可以一句話斷定邊間好，亦唔好用一張全港劃一價去估。要先查你個地址嘅覆蓋同訊號，再對計劃卡嘅牌面月費、合約同數據上限。呢頁講 5G 家居寬頻，唔係手機 5G 上台。數據上限同覆蓋要以電訊商確認為準。用量用完之後點算，見 5G 家居數據上限同公平使用。",
    );
    assert.equal(faqAnswer(guideJsonLd(home5g), homeFaq?.q ?? ""), guidePlainText(homeFaq?.a ?? ""));
    assert.deepEqual(
      mobile.opening?.slice(0, 3).map((line) => line.text),
      [
        "呢頁講手機 5G／4G 上台同月費點揀，唔係 5G 家居寬頻。",
        "5G 上台優惠要先睇本地數據、合約期、行政費，同你部手機係唔係支援 5G，再對計劃卡；實際月費、數據同優惠以電訊商確認為準。",
        "攜號轉台要問生效日同行政費，唔好提早自己取消舊約；流程見[攜號轉台點樣做](/guides/port-in)。",
      ],
    );
    assert.equal(mobile.opening?.[3]?.text, mobile.excerpt);
    assert.equal(mobile.faq?.at(-2)?.q, "5G 上台有咩優惠？");
    assert.equal(
      mobile.faq?.at(-2)?.a,
      "呢條係手機上台，唔係 5G 家居寬頻。優惠要先睇本地數據、合約期、行政費，同手機係唔係支援 5G，再對計劃卡；實際月費、數據、轉台優惠同生效日以電訊商確認為準。",
    );
    assert.equal(mobile.faq?.at(-1)?.q, "攜號轉台點樣比較？");
    assert.equal(
      guidePlainText(mobile.faq?.at(-1)?.a ?? ""),
      "唔可以一句話斷定邊間適合。要先問舊約完約日、新台生效日同行政費，唔好提早自己取消舊約。流程見攜號轉台點樣做。實際安排以電訊商確認為準。",
    );
    assert.equal(
      faqAnswer(guideJsonLd(mobile), "攜號轉台點樣比較？"),
      guidePlainText(mobile.faq?.at(-1)?.a ?? ""),
    );
    assert.doesNotMatch(
      [...(home5g.opening ?? []), ...(mobile.opening ?? [])].map((line) => line.text).join("\n"),
      BANNED,
    );
  });

  it("keeps the port-in first sentence and adds two sentences plus a FAQPage", () => {
    const guide = getGuide("port-in");
    assert.ok(guide);
    assert.equal(guide.h1, "攜號轉台點樣做，先唔會斷線");
    assert.equal(guide.seoTitle, "攜號轉台點樣做｜齊Quote");
    assert.equal(guide.description, "留舊號碼轉去新電訊商：行政費、幾時生效，同寬頻轉台有咩分別。實際以電訊商確認為準。");
    assert.deepEqual(
      guide.opening?.map((line) => line.text),
      [
        guide.excerpt,
        "攜號轉台係手機留舊號碼轉去新電訊商，唔係 5G 家居寬頻，亦唔係寬頻轉台。",
        "邊間適合要睇生效日、行政費同舊約條款，唔可以只憑牌面月費斷定；實際以電訊商確認為準。",
      ],
    );
    assert.equal(guide.faq?.length, 1);
    assert.equal(guide.faq?.[0]?.q, "攜號轉台點樣比較，先唔會斷線？");
    assert.equal(
      guide.faq?.[0]?.a,
      "向新台申請攜號轉台，新 SIM 未生效前，舊卡仍然用得；唔好提早自己取消舊約。行政費是否豁免，以申請時電訊商確認為準。呢頁講手機攜號，唔係 5G 家居寬頻，亦唔係寬頻轉台。",
    );
    assert.equal(faqAnswer(guideJsonLd(guide), guide.faq?.[0]?.q ?? ""), guide.faq?.[0]?.a);
    assert.doesNotMatch((guide.opening ?? []).map((line) => line.text).join(""), BANNED);
  });
});

describe("2027 guide preview batch", () => {
  function faqAnswer(ld: ReturnType<typeof guideJsonLd>, q: string) {
    const faq = ld["@graph"].find((node) => node["@type"] === "FAQPage") as
      | { mainEntity: { name: string; acceptedAnswer: { text: string } }[] }
      | undefined;
    return faq?.mainEntity.find((item) => item.name === q)?.acceptedAnswer.text;
  }

  const banned =
    /最平|最抵|最佳|低至|不偏幫|零佣金|研究組|three-home5g-w6|(?<![\d])HK\$78(?![\d])|88–\$128|88-\$128|兩年慳超過|相差超過 HK\$4,000|／月起/;

  function blob(slug: string) {
    const guide = getGuide(slug);
    assert.ok(guide, slug);
    return [
      guide.seoTitle,
      guide.h1,
      guide.description,
      guide.excerpt,
      guide.titleEn,
      guide.excerptEn,
      guide.descriptionEn ?? "",
      guide.h1En ?? "",
      ...(guide.opening ?? []).map((line) => line.text),
      ...guide.body.flatMap((section) => [
        section.heading,
        ...section.paragraphs,
        ...(section.flow ?? []).flatMap((block) =>
          block.kind === "ul" || block.kind === "ol" || block.kind === "rows" ? block.items : [block.text],
        ),
        ...(section.matrix ? [section.matrix.caption, ...section.matrix.headers, ...section.matrix.rows.flat()] : []),
      ]),
      ...guide.bodyEn.flatMap((section) => [
        section.heading,
        ...section.paragraphs,
        ...(section.flow ?? []).flatMap((block) =>
          block.kind === "ul" || block.kind === "ol" || block.kind === "rows" ? block.items : [block.text],
        ),
        ...(section.matrix ? [section.matrix.caption, ...section.matrix.headers, ...section.matrix.rows.flat()] : []),
      ]),
      ...(guide.faq ?? []).flatMap((item) => [item.q, item.a]),
      ...(guide.faqEn ?? []).flatMap((item) => [item.q, item.a]),
      guide.disclaimer ?? "",
      guide.disclaimerEn ?? "",
    ].join("\n");
  }

  it("adds the hub and the intake timeline without changing locked openings", () => {
    const hub = getGuide("hk-telecom-broadband-price-comparison");
    const intake = getGuide("new-estate-intake-broadband-timeline");
    const home5g = getGuide("home5g");
    const cap = getGuide("home5g-data-cap");
    const year = getGuide("home-broadband-2026");
    assert.ok(hub && intake && home5g && cap && year);
    assert.equal(hub.h1.includes("2027"), true);
    assert.equal(hub.slug.includes("2027"), false);
    assert.equal(intake.slug.includes("2027"), false);
    assert.equal(year.h1, "2026 家居寬頻 1000M：六大電訊商參考月費比較");
    assert.equal(year.seoTitle, "2026家居寬頻1000M｜六大電訊月費比較｜齊Quote");
    assert.equal(home5g.h1, "香港 5G 家居點揀：免拉線，速度視現場");
    assert.equal(home5g.seoTitle, "5G家居寬頻點揀｜免拉線月費同覆蓋注意｜齊Quote");
    assert.equal(cap.h1, "5G 家居寬頻數據上限同公平使用點睇");
    assert.equal(cap.opening, undefined);
    assert.equal(
      home5g.opening?.[0]?.text,
      "5G 家居寬頻邊間好，唔可以一句話斷定；要先查你個地址嘅覆蓋同訊號，再對計劃卡嘅牌面月費、合約同數據上限。",
    );
    assert.equal(
      home5g.opening?.[1]?.text,
      "呢頁講 5G 家居寬頻（免拉線、插電路由器），唔係手機 5G 上台，亦唔好當固定光纖替代。",
    );
    assert.equal(home5g.body.some((section) => section.heading === "2027 格價時要分清嘅幾件事"), true);
    assert.equal(cap.body.some((section) => section.heading === "用量點估，同用完之後嘅寫法點樣唔同"), true);
    assert.match(blob("home5g"), /\/guides\/home5g-data-cap/);
    assert.match(blob("home5g"), /\/guides\/new-estate-intake-broadband-timeline/);
    assert.match(blob("home5g-data-cap"), /\/guides\/home5g/);
    assert.match(blob("hk-telecom-broadband-price-comparison"), /\/guides\/new-estate-intake-broadband-timeline/);
    assert.match(blob("new-estate-intake-broadband-timeline"), /\/guides\/hk-telecom-broadband-price-comparison/);
    assert.match(blob("new-estate-intake-broadband-timeline"), /\/new-intake/);
    assert.doesNotMatch(blob("hk-telecom-broadband-price-comparison"), /\/reports\//);
    assert.doesNotMatch(blob("new-estate-intake-broadband-timeline"), /\/reports\//);
    assert.doesNotMatch(blob("home5g"), /\/guides\/5g-home-broadband-fup-comparison/);
    for (const slug of [
      "hk-telecom-broadband-price-comparison",
      "new-estate-intake-broadband-timeline",
      "home5g",
      "home5g-data-cap",
    ]) {
      const guide = getGuide(slug);
      assert.ok(guide);
      assert.doesNotMatch(blob(slug), banned, slug);
      assert.equal(guide.faq?.length, guide.faqEn?.length, slug);
      for (const item of guide.faq ?? []) {
        assert.equal(faqAnswer(guideJsonLd(guide), item.q), guidePlainText(item.a));
      }
    }
    assert.match(blob("hk-telecom-broadband-price-comparison"), /HK\$88 至 HK\$109/);
    assert.match(
      hub.opening?.[0]?.text ?? "",
      /^本頁適用於 2026 年底至 2027 年續約、轉台及新居規劃。下列參考月費沿用站內計劃卡嘅牌面月費；實際覆蓋、合約同收費，請到格價頁按屋苑核對最新計劃卡，並以電訊商確認為準。$/,
    );
    assert.doesNotMatch(blob("hk-telecom-broadband-price-comparison"), /並已再對站內計劃目錄/);
    assert.match(blob("hk-telecom-broadband-price-comparison"), /每月 HK\$18 或 HK\$28/);
    assert.doesNotMatch(blob("hk-telecom-broadband-price-comparison"), /每月 HK\$18 至 HK\$28/);
    assert.doesNotMatch(blob("hk-telecom-broadband-price-comparison"), /最後核實日期/);
  });
});

describe("internal editorial notes stay off cleaned Chinese guide copy", () => {
  const CLEANED = [
    "hk-telecom-broadband-price-comparison",
    "new-estate-intake-broadband-timeline",
    "home5g",
    "home-broadband-2026",
    "home5g-data-cap",
    "broadband-renewal",
    "contract-fees",
    "mobile-broadband-bundle",
    "move-broadband",
    "early-termination",
    "kwun-tong",
    "ma-on-shan",
    "sha-tin",
    "tin-shui-wai",
    "tseung-kwan-o",
    "tuen-mun",
    "yuen-long",
  ] as const;

  const BANNED = [
    "標註",
    "待核實",
    "未獨立核實",
    "發佈前再數",
    "發佈前再同目錄核對",
    "上線前要用官方網站再核",
    "上線前要用官方指定網站再核",
    "原稿曾寫",
    "原稿已寫",
    "原稿數字",
    "原稿月費",
    "教學文案修訂",
    "文案修訂",
    "長稿待補",
    "系列未另交",
    "本頁唔寫劃一區間",
    "本頁唔寫死未核",
    "本頁唔另造新假設銀碼",
    "唔開未有嘅新 slug",
    "今輪唔改該頁",
    "亦唔做 301",
    "本頁唔另抄一套價",
    "本頁唔教避約",
    "本頁亦唔教避約",
    "本頁唔提供避約方法",
    "本頁唔教你點樣避約",
    "亦唔教點樣避約",
    "上架前須再",
    "呢頁唔寫一律",
    "呢頁唔寫劃一",
    "呢頁唔設劃一",
    "呢啲都唔寫進下表",
    "合成一行",
    "已鎖說明",
    "本篇唔取代",
    "待補 2027",
    "混寫成一律",
    "未核區間",
    "本頁唔引用未",
    "全表已核",
    "195 個公開參考計劃",
  ];

  function chinesePublicText(slug: string) {
    const guide = getGuide(slug);
    assert.ok(guide, slug);
    const chunks: string[] = [
      guide.seoTitle,
      guide.h1,
      guide.description,
      guide.title,
      guide.excerpt,
      ...(guide.opening ?? []).flatMap((line) => [line.text, line.caveat ?? ""]),
      guide.disclaimer ?? "",
      guide.cta?.lead ?? "",
      ...(guide.answer?.lead ?? []),
      guide.answer?.cite ?? "",
      ...(guide.answer?.afterCite ?? []),
      ...(guide.answer?.table
        ? [
            guide.answer.table.caption,
            ...guide.answer.table.headers,
            ...guide.answer.table.rows.flat(),
            ...(guide.answer.table.notes ?? []),
          ]
        : []),
      ...(guide.faq ?? []).flatMap((item) => [item.q, item.a]),
    ];
    for (const section of guide.body) {
      chunks.push(section.heading, ...section.paragraphs);
      for (const block of section.flow ?? []) {
        if (block.kind === "ul" || block.kind === "ol" || block.kind === "rows") chunks.push(...block.items);
        else chunks.push(block.text);
      }
      if (section.matrix) {
        chunks.push(
          section.matrix.caption,
          ...section.matrix.headers,
          ...section.matrix.rows.flat(),
          ...(section.matrix.notes ?? []),
        );
      }
      if (section.table) {
        chunks.push(
          section.table.caption,
          ...section.table.headers,
          ...section.table.rows.flatMap((row) => [row.label, row.value]),
        );
      }
    }
    return chunks.join("\n");
  }

  function faqAnswer(ld: ReturnType<typeof guideJsonLd>, q: string) {
    const faq = ld["@graph"].find((node) => node["@type"] === "FAQPage") as
      | { mainEntity: { name: string; acceptedAnswer: { text: string } }[] }
      | undefined;
    return faq?.mainEntity.find((item) => item.name === q)?.acceptedAnswer.text;
  }

  it("rejects editor-note phrases on the Chinese pages this cleanup changes", () => {
    for (const slug of CLEANED) {
      const guide = getGuide(slug);
      assert.ok(guide, slug);
      const text = chinesePublicText(slug);
      for (const phrase of BANNED) {
        assert.equal(text.includes(phrase), false, `${slug} still has「${phrase}」`);
      }
      for (const item of guide.faq ?? []) {
        assert.equal(faqAnswer(guideJsonLd(guide), item.q), guidePlainText(item.a), `${slug} ${item.q}`);
      }
    }
  });

  it("keeps homepage counts, the home5g disclaimer move, and early-termination meta in sync", () => {
    const hub = getGuide("hk-telecom-broadband-price-comparison");
    const intake = getGuide("new-estate-intake-broadband-timeline");
    const home5g = getGuide("home5g");
    const year = getGuide("home-broadband-2026");
    const early = getGuide("early-termination");
    assert.ok(hub && intake && home5g && year && early);
    const hubText = chinesePublicText(hub.slug);
    assert.match(hubText, /現網首頁顯示，站內可以一次過睇 \*\*8 間電訊商、212 個參考計劃同 3,732 個屋苑\*\*/);
    assert.match(hubText, /目錄有兩種讀法：212 係計劃表總數，199 個可公開篩選/);
    assert.doesNotMatch(hubText, /204 個參考計劃/);
    const hubEn = JSON.stringify(hub.bodyEn);
    assert.match(hubEn, /On 29 November 2026 the homepage showed \*\*8 carriers, 204 reference plans and 3,732 estates\*\*/);
    assert.match(hubEn, /The catalogue now lists 212 reference plans, of which 199 are publicly listable/);
    assert.match(hubText, /現網首頁顯示 3,732 個屋苑/);
    assert.doesNotMatch(hubText, /2026-11-30/);
    assert.doesNotMatch(hubText, /195 個公開參考計劃/);
    assert.equal(hub.h1, "2027 香港電訊及寬頻月費比較懶人包｜公屋、居屋、私樓、村屋、5G 家居及手機轉台全對照");
    assert.equal(hub.modified, "2026-11-29");
    assert.match(
      hubText,
      /完整公式同假設例子見\[寬頻合約總成本點計\]\(\/guides\/broadband-total-cost\)；本頁引用計劃時維持用牌面月費。/,
    );
    const hubFaq = hub.faq?.[0];
    assert.ok(hubFaq);
    assert.match(hubFaq.a, /唔好把中國移動香港正價 HK\$378 當成所有村屋完約後嘅劃一價/);
    const hubLd = guideJsonLd(hub);
    const hubFaqLd = hubLd["@graph"].find((node) => node["@type"] === "FAQPage") as {
      mainEntity: { name: string; acceptedAnswer: { text: string } }[];
    };
    assert.equal(
      hubFaqLd.mainEntity.find((item) => item.name === hubFaq.q)?.acceptedAnswer.text,
      guidePlainText(hubFaq.a),
    );

    assert.match(chinesePublicText(intake.slug), /見\[村屋\]\(\/guides\/village\)/);
    assert.match(chinesePublicText(intake.slug), /\/guides\/old-building-broadband/);
    assert.equal(intake.h1, "2027 新入伙屋苑寬頻：收樓時間表同拉線避伏");
    assert.equal(intake.modified, "2026-11-29");

    const method =
      "齊Quote 唔係電訊商官網、附屬機構或官方客服；用公開市場資料、按同一標準整理，用家自己比較、自己揀計劃。經本站查詢或轉介申請唔會另收費；報酬披露見頁尾。所列月費、數據上限同合約條款僅供參考，一律以電訊商公佈及你同電訊商簽署嘅合約為準。";
    assert.equal(home5g.opening?.[4]?.text, method);
    assert.equal(chinesePublicText(home5g.slug).split(method).length - 1, 1);
    assert.equal(
      home5g.body.find((section) => section.heading === "2027 格價時要分清嘅幾件事")?.paragraphs.includes(method),
      false,
    );
    assert.match(chinesePublicText(home5g.slug), /見\[村屋光纖點算\]\(\/guides\/village\)/);
    assert.match(chinesePublicText(home5g.slug), /系列總樞紐見 \[2027 香港電訊及寬頻月費比較\]/);
    assert.equal(
      home5g.body.at(-1)?.paragraphs.at(-1),
      "以上只供參考。實際覆蓋、安裝期、月費、合約同路由器條款，一律以電訊商確認為準，唔好假設一定有線或者一定裝到。",
    );
    assert.equal(home5g.h1, "香港 5G 家居點揀：免拉線，速度視現場");
    assert.equal(home5g.modified, "2026-11-29");

    assert.match(chinesePublicText(year.slug), /免費比較/);
    assert.match(chinesePublicText("yuen-long"), /有線指定屋苑例子 HK\$58／月（48 個月）/);
    assert.doesNotMatch(chinesePublicText("yuen-long"), /由 HK\$58 起/);
    assert.match(chinesePublicText("sha-tin"), /有線指定屋苑例子 HK\$58／月（48 個月）/);
    assert.doesNotMatch(chinesePublicText("sha-tin"), /由 HK\$58 起/);

    const earlyLine = "呢頁唔放任何金額例子。決定之前，對住合約原文問清未完約期、終止費同路由器點處理。";
    assert.match(early.description, /呢頁唔放任何金額例子。決定之前，對住合約原文問清未完約期、終止費同路由器點處理。/);
    assert.match(chinesePublicText(early.slug), new RegExp(earlyLine.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")));
    const earlyLd = guideJsonLd(early);
    const article = earlyLd["@graph"].find((node) => node["@type"] === "Article") as { description: string };
    assert.equal(article.description, early.description);
    const route = readFileSync(join(here, "../routes/guides_.$slug.tsx"), "utf8");
    assert.match(route, /\{ name: "description", content: guide\.description \}/);
    assert.match(route, /\{ property: "og:description", content: guide\.description \}/);
    const html = `<head><meta name="description" content="${early.description}"></head>`;
    assert.equal(descriptionFromDocument(html), early.description);
    const tags = grokOgHeadTags({ documentDescription: early.description }).join("");
    assert.match(tags, new RegExp(`property="og:description" content="${early.description.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}"`));
    assert.match(tags, new RegExp(`name="twitter:description" content="${early.description.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}"`));

    const switched = getGuide("switch-broadband");
    assert.match(
      switched?.faq?.map((item) => item.a).join("\n") ?? "",
      /每間電訊商要嘅文件可以唔同，申請前向該電訊商確認。/,
    );
  });

  it("does not leave markdown link syntax in captions or other unrendered fields", () => {
    const route = readFileSync(join(here, "../routes/guides_.$slug.tsx"), "utf8");
    const matrixFn = route.slice(
      route.indexOf("function GuideMatrixTable"),
      route.indexOf("function GuideCompareCards"),
    );
    assert.match(matrixFn, /<GuideRichText text=\{matrix\.caption\} \/>/);
    assert.doesNotMatch(matrixFn, />\s*\{matrix\.caption\}\s*</);
    const year = getGuide("home-broadband-2026");
    assert.ok(year);
    const caption =
      year.body.find((section) => section.matrix?.caption.includes("光纖格價"))?.matrix?.caption ?? "";
    assert.match(caption, /請到\[光纖格價\]\(\/plans\?cat=broadband\)頁按屋苑核對最新計劃卡。/);
    for (const slug of CLEANED) {
      const guide = getGuide(slug);
      assert.ok(guide);
      if (mdLeak(guide.h1)) assert.fail(`${slug} h1`);
      if (guide.cta && mdLeak(guide.cta.lead)) assert.fail(`${slug} cta`);
      for (const item of guide.faq ?? []) {
        if (mdLeak(item.q)) assert.fail(`${slug} faq question`);
      }
      for (const section of guide.body) {
        if (mdLeak(section.heading)) assert.fail(`${slug} heading ${section.heading}`);
        if (section.matrix) {
          for (const header of section.matrix.headers) {
            if (mdLeak(header)) assert.fail(`${slug} matrix header ${header}`);
          }
        }
        if (section.table) {
          if (mdLeak(section.table.caption)) assert.fail(`${slug} card caption`);
          for (const header of section.table.headers) {
            if (mdLeak(header)) assert.fail(`${slug} card header`);
          }
          for (const row of section.table.rows) {
            if (mdLeak(row.label) || mdLeak(row.value)) assert.fail(`${slug} card row ${row.label}`);
          }
        }
      }
      if (guide.answer?.table && mdLeak(guide.answer.table.caption)) {
        assert.fail(`${slug} answer caption`);
      }
    }
  });
});

function mdLeak(text: string) {
  return text.includes("](") || text.includes("**");
}

describe("2027 pin and approved guide redirects", () => {
  it("drops the editor instructions and keeps the three hub pages", () => {
    const hub = getGuide("hk-telecom-broadband-price-comparison");
    const intake = getGuide("new-estate-intake-broadband-timeline");
    const switched = getGuide("switch-broadband");
    assert.ok(hub && intake && switched);
    const hubText = JSON.stringify(hub);
    const intakeText = JSON.stringify(intake);
    assert.equal(hubText.includes("兩頁唔合併"), false);
    assert.equal(hubText.includes("兩頁分開睇"), false);
    assert.equal(hubText.includes("兩頁分開"), false);
    assert.equal(intakeText.includes("唔好同朗然或樂啟軒當成同一個盤"), false);
    assert.match(intakeText, /朗然同樂啟軒係另外兩個屋苑/);
    assert.match(intakeText, /樂啟軒同「樂啟都匯」出租部分唔係同一個項目/);
    assert.equal(switched.faq?.[1]?.a.includes("本頁唔會寫死"), false);
    const index = readFileSync(join(here, "../routes/guides.tsx"), "utf8");
    assert.match(index, /2027 核心格價及轉台必讀總表/);
    assert.match(index, /2027 core comparison and switching/);
    assert.match(index, /電訊商單品牌月費比較/);
    assert.match(index, /Single-carrier monthly fees/);
    assert.match(index, /guide-pin-brands/);
    assert.equal(index.includes("2027 核心必讀總表"), false);
    const cardsAt = index.indexOf("guide-hub-fiber");
    const pinAt = index.indexOf("2027 核心格價及轉台必讀總表");
    const listAt = index.indexOf("mt-14 divide-y");
    assert.ok(cardsAt > 0 && pinAt > cardsAt && listAt > pinAt);
    assert.ok(index.indexOf("<GuideCardDate guide={guide} />") > pinAt);
    assert.equal(switched.modified, "2026-11-20");
    assert.match(index, /hk-telecom-broadband-price-comparison/);
    assert.match(index, /new-estate-intake-broadband-timeline/);
    assert.match(index, /switch-broadband/);
    const cap = getGuide("home5g-data-cap");
    assert.ok(cap);
    const matrix = cap.body.find((section) => section.heading === "五間電訊商代表計劃")?.matrix;
    assert.ok(matrix);
    assert.equal(matrix.headers.length, 7);
    assert.deepEqual(
      matrix.rows.map((row) => row[2]),
      [
        "HK$138／月",
        "HK$88／月",
        "HK$118／月（卡寫所示月費為平均月費，已包租借路由器）",
        "HK$108／月",
        "HK$168／月",
      ],
    );
    assert.match(matrix.rows[1]?.[5] ?? "", /128kbps/);
    assert.match(JSON.stringify(matrix), /cmhk-home5g-350-48-88/);
    assert.match(JSON.stringify(matrix), /three-home5g-unlimited-48-138-public/);
    assert.match(JSON.stringify(matrix), /smartone-home5g-w6-36-118/);
    assert.match(JSON.stringify(matrix), /csl-home5g-wifi6/);
    assert.match(JSON.stringify(matrix), /hkbn-home5g/);
    assert.equal(getPlan("cmhk-home5g-350-48-88")?.monthlyFee, 88);
    assert.equal(getPlan("cmhk-home5g-350-48-88")?.contractMonths, 48);
    assert.equal(getPlan("cmhk-home5g-350-48-88")?.highSpeedGb, 350);
    assert.match(getPlan("cmhk-home5g-350-48-88")?.fupNote ?? "", /128kbps/);
    const vercel = readFileSync(join(here, "../../vercel.json"), "utf8");
    assert.match(vercel, /"source": "\/guides\/is-1000m-enough"/);
    assert.match(vercel, /"destination": "\/guides\/1000m-or-2500m"/);
    assert.equal(vercel.includes('"/guides/home-broadband-2026"'), false);
    assert.match(
      vercel,
      /"source": "\/guides\/shop-broadband",\s*"destination": "\/guides\/business",\s*"statusCode": 301/,
    );
    for (const source of ["village-fees", "village-cmhk", "village-onsite", "village-5g-test"]) {
      assert.match(vercel, new RegExp(`"source": "/guides/${source}"`));
    }
    assert.match(vercel, /"destination": "\/guides\/village"/);
    const business = getGuide("business");
    assert.ok(business);
    const checklist = business.body.find((section) => section.heading === "報價前準備")?.paragraphs.join("\n") ?? "";
    assert.match(checklist, /商業登記/);
    assert.match(checklist, /租約或者業權/);
    assert.match(checklist, /負責人身分證明/);
    assert.match(checklist, /固定 IP/);
    const fixedIp = business.body.find((section) => section.heading === "固定 IP、安裝、支援");
    assert.match(fixedIp?.paragraphs.join("\n") ?? "", /收銀機、VPN、鏡頭、郵件伺服器/);
    assert.match(fixedIp?.paragraphs.join("\n") ?? "", /家居動態 IP/);
    assert.equal(GUIDE_REDIRECTS["shop-broadband"], "/guides/business");
    assert.equal(GUIDE_REDIRECTS["home-broadband-2026"], undefined);
    assert.equal(getGuide("home-broadband-2026")?.slug, "home-broadband-2026");
    assert.equal(getGuide("shop-broadband")?.slug, "shop-broadband");
    const sitemapPaths = new Set(SITEMAP_PAGES.map((page) => page.path));
    for (const [slug, target] of Object.entries(GUIDE_REDIRECTS)) {
      assert.equal(sitemapPaths.has(`/guides/${slug}`), false, slug);
      assert.equal(sitemapPaths.has(target), true, target);
    }
    assert.equal(sitemapPaths.has("/guides/home-broadband-2026"), true);
  });
});

describe("guide table of contents", () => {
  it("puts a real space between the number and the heading, and renders one nav", () => {
    const page = readFileSync(join(here, "../routes/guides_.$slug.tsx"), "utf8");
    assert.match(page, /shrink-0 border-r border-border pr-3 tabular-nums/);
    assert.match(page, /flex min-h-11 items-baseline gap-3/);
    assert.doesNotMatch(page, /inline-block w-6/);
    assert.match(page, /guide\.slug !== "fiber"/);
    assert.equal((page.match(/<GuideToc /g) ?? []).length, 2);
    assert.doesNotMatch(page, /lg:hidden/);
    assert.doesNotMatch(page, /sticky top-24/);
    const answerToc = page.indexOf("copy.answer ?");
    const plainToc = page.indexOf("!answerLed && toc.length > 2");
    assert.ok(answerToc > 0 && plainToc > answerToc);
  });
});

describe("HKBN and Netvigator evergreen plan guides", () => {
  const HKBN_TITLE = "2027 香港寬頻 (HKBN) 月費比較：1000M、雙1000M 及 2500M 計劃條款拆解｜齊Quote";
  const NV_TITLE = "2027 網上行 (Netvigator) 月費比較：1000M、2500M 及村屋光纖計劃拆解｜齊Quote";
  const BANNED = [
    "無佣金",
    "無收佣金",
    "無收廣告費",
    "零佣金",
    "無向電訊商收取佣金",
    "撲落去",
    "待核實",
    "發佈前再核",
    "本頁唔寫死",
    "長稿待補",
    "兩頁唔合併",
    "全港最平",
    "全港唯一",
    "保證最低",
    "最平",
    "最抵",
    "低至",
  ];

  function units(text: string) {
    return [...guidePlainText(text).replace(/\s+/g, "")].length;
  }

  function publicText(slug: string) {
    const guide = getGuide(slug);
    assert.ok(guide);
    const chunks = [
      guide.seoTitle,
      guide.h1,
      guide.title,
      guide.description,
      guide.excerpt,
      guide.descriptionEn ?? "",
      guide.excerptEn,
      guide.disclaimer ?? "",
      guide.disclaimerEn ?? "",
      guide.faqLead ?? "",
      guide.faqLeadEn ?? "",
      guide.compliance?.position ?? "",
      guide.compliance?.sales ?? "",
      guide.compliance?.remuneration ?? "",
      guide.complianceEn?.position ?? "",
      guide.complianceEn?.sales ?? "",
      guide.complianceEn?.remuneration ?? "",
      ...(guide.opening ?? []).map((line) => line.text),
      ...(guide.openingEn ?? []).map((line) => line.text),
      ...(guide.faq ?? []).flatMap((item) => [item.q, item.a]),
      ...(guide.faqEn ?? []).flatMap((item) => [item.q, item.a]),
    ];
    for (const section of [...guide.body, ...guide.bodyEn]) {
      chunks.push(section.heading, ...section.paragraphs);
      if (section.matrix) {
        chunks.push(
          section.matrix.caption,
          ...section.matrix.headers,
          ...section.matrix.rows.flat(),
          ...(section.matrix.notes ?? []),
        );
      }
    }
    return chunks.join("\n");
  }

  function faqAnswer(slug: string, question: string) {
    const guide = getGuide(slug);
    assert.ok(guide);
    const faq = guideJsonLd(guide)["@graph"].find((node) => node["@type"] === "FAQPage") as {
      mainEntity: { name: string; acceptedAnswer: { text: string } }[];
    };
    return faq.mainEntity.find((item) => item.name === question)?.acceptedAnswer.text;
  }

  it("locks titles, catalogue counts, card fees, and FAQ JSON-LD", () => {
    const hkbn = getGuide("hkbn-broadband-plans");
    const nv = getGuide("netvigator-broadband-plans");
    assert.ok(hkbn && nv);
    assert.equal(hkbn.seoTitle, HKBN_TITLE);
    assert.equal(nv.seoTitle, NV_TITLE);
    assert.equal(hkbn.h1, HKBN_TITLE.replace(/｜齊Quote$/, ""));
    assert.equal(hkbn.title, hkbn.h1);
    assert.equal(nv.h1, NV_TITLE.replace(/｜齊Quote$/, ""));
    assert.equal(nv.title, nv.h1);
    assert.equal(hkbn.seoTitle, `${hkbn.h1}｜齊Quote`);
    assert.equal(nv.seoTitle, `${nv.h1}｜齊Quote`);
    assert.equal(hkbn.h1.includes("｜齊Quote"), false);
    assert.equal(nv.h1.includes("｜齊Quote"), false);
    assert.equal(hkbn.h1En?.includes("| ChaiQuote"), false);
    assert.equal(nv.h1En?.includes("| ChaiQuote"), false);
    const copy = `${publicText(hkbn.slug)}\n${publicText(nv.slug)}`;
    assert.doesNotMatch(copy, /包括兩張 HK\$98 快閃卡|including both HK\$98 flash cards|兩張卡嘅限制欄都寫「本計劃為自動續約」/);
    assert.match(copy, /\/plans\/hkbn-ftth-1000-36m-98/);
    assert.doesNotMatch(copy, /hkbn-ftth-1000-24m-0-flash|hkbn-ftth-1000-36m-63-flash/);
    assert.equal((getPlan("hkbn-ftth-1000-36m-98-sep30")?.limits ?? "").includes("本計劃為自動續約"), false);
    assert.equal((getPlan("hkbn-ftth-1000-24m-98-sep30")?.limits ?? "").includes("本計劃為自動續約"), false);
    assert.match(publicText(nv.slug), /見\[轉台寬頻\]\(\/guides\/switch-broadband\)/);
    assert.doesNotMatch(publicText(nv.slug), /見 \[轉台寬頻\]/);
    assert.match(publicText(hkbn.slug), /\[月費以外：安裝費、預繳、合約\]\(\/guides\/contract-fees\)/);
    assert.doesNotMatch(copy, /月費以外的安裝費同預繳/);
    assert.match(nv.faq?.find((item) => item.q.includes("搬遷費津貼"))?.a ?? "", /14 張/);
    assert.match(nv.faq?.find((item) => item.q.includes("搬遷費津貼"))?.a ?? "", /3 張/);
    assert.match(nv.faq?.find((item) => item.q.includes("搬遷費津貼"))?.a ?? "", /10000M 卡禮遇欄未寫搬遷安排/);
    assert.match(nv.faqEn?.find((item) => item.q.includes("relocation subsidy"))?.a ?? "", /14 list/);
    assert.match(nv.faqEn?.find((item) => item.q.includes("relocation subsidy"))?.a ?? "", /Three say the relocation fee is waived/);
    assert.equal(hkbn.excerpt, hkbn.description);
    assert.equal(nv.excerpt, nv.description);
    assert.equal(hkbn.slug.includes("2027"), false);
    assert.equal(nv.slug.includes("2027"), false);

    const hkbnPlans = carrierBroadbandReferencePlans("hkbn");
    const nvPlans = carrierBroadbandReferencePlans("netvigator");
    assert.equal(hkbnPlans.length, 36);
    assert.equal(nvPlans.length, 18);
    assert.equal(filterPlans({ cat: "broadband", provider: "hkbn" }).length, 29);
    assert.equal(filterPlans({ cat: "broadband", provider: "netvigator" }).length, 18);
    assert.equal(hkbn.body[0]?.matrix?.rows.length, 34);
    assert.equal(nv.body[0]?.matrix?.rows.length, nvPlans.length);
    assert.equal(
      hkbn.opening?.[0]?.text,
      "指定新入伙公居屋牌面 HK$75／月，一般公居屋及私樓牌面 HK$98／月，特選村屋牌面 HK$229／月",
    );
    assert.match(hkbn.description, /本頁引用 34 個參考計劃/);
    assert.match(hkbn.description, /指定新入伙公居屋牌面 HK\$75／月，一般公居屋及私樓牌面 HK\$98／月，特選村屋牌面 HK\$229／月/);
    assert.doesNotMatch(publicText(hkbn.slug), /／月起|本頁起步|from HK\$\d+\/month/);
    assert.doesNotMatch(publicText(hkbn.slug), /HK\$0|HK\$63|(?<![\d])\$0(?!\d)|(?<![\d])\$63(?!\d)/);
    assert.match(publicText(hkbn.slug), /淨額為零/);
    assert.match(publicText(hkbn.slug), /cancel out \(net zero\)/);

    const hkbnOpen = hkbn.opening?.[0]?.text ?? "";
    const nvOpen = nv.opening?.[0]?.text ?? "";
    assert.ok([...hkbnOpen].length <= 100);
    assert.equal(
      nvOpen,
      "公屋、居屋及私樓 1000M–2500M 牌面 HK$108 至 HK$244／月（另有 10000M 計劃 HK$998），村屋牌面 HK$278 至 HK$376／月",
    );
    assert.match(nv.opening?.[1]?.text ?? "", /18 個網上行家居光纖參考計劃/);
    assert.doesNotMatch(nvOpen, /^[^（]*HK\$998/);
    assert.equal(markGuidePrices("目錄平均月費都係 HK$89.8。"), "目錄平均月費都係 **HK$89.8**。");
    assert.equal(emphasizeGuideTerms("目錄平均月費都係 HK$89.8。", ["香港寬頻"], true).includes("**HK$89**.8"), false);

    const cited = [
      ["hkbn-ftth-1000-36m-98-sep30", 98, 36, 3],
      ["hkbn-ftth-1000-24m-98-sep30", 98, 24, 2],
      ["hkbn-ftth-2x1000-36m-75-intake", 75, 36, 0],
      ["hkbn-ftth-1000-36m-99-intake", 99, 36, 0],
      ["hkbn-ftth-2500-24m-149-intake", 149, 24, 0],
      ["hkbn-ftth-2500-36m-149-intake", 149, 36, 0],
      ["hkbn-ftth-1000-24m-109", 109, 24, 0],
      ["hkbn-ftth-2500-36m-178-sep30", 178, 36, 3],
      ["hkbn-village-2000-24m", 229, 24, 0],
      ["hkbn-ftth-1000-36m-98", 98, 36, 0],
      ["hkbn-ftth-2500-24m-149", 149, 24, 0],
      ["netvigator-ftth-1000-36m-108-wifi7", 108, 36, 0],
      ["netvigator-ftth-1000-private-36m-118", 108, 36, 0],
      ["netvigator-ftth-2500-public-36m-158", 158, 36, 0],
      ["netvigator-ftth-2500-private-36m-176", 178, 36, 0],
      ["netvigator-ftth-1000-village-24m", 278, 24, 0],
      ["netvigator-ftth-1000-village-36m", 278, 36, 0],
      ["netvigator-ftth-2500-village-24m", 376, 24, 0],
      ["netvigator-ftth-2500-village-36m", 376, 36, 0],
    ] as const;
    const joined = `${publicText(hkbn.slug)}\n${publicText(nv.slug)}`;
    for (const [id, fee, term, waived] of cited) {
      const plan = getPlan(id);
      assert.ok(plan, id);
      assert.equal(plan.monthlyFee, fee, id);
      assert.equal(plan.contractMonths, term, id);
      assert.equal(plan.freeMonths, waived, id);
      assert.match(joined, new RegExp(`/plans/${id}`), id);
      assert.match(joined, new RegExp(`HK\\$${fee}`), id);
    }
    const omitted = new Set(["hkbn-ftth-1000-24m-0-flash", "hkbn-ftth-1000-36m-63-flash"]);
    for (const plan of [...hkbnPlans, ...nvPlans]) {
      if (omitted.has(plan.id)) {
        assert.doesNotMatch(joined, new RegExp(`/plans/${plan.id}`));
        continue;
      }
      assert.match(joined, new RegExp(`/plans/${plan.id}`));
      assert.match(joined, new RegExp(`HK\\$${plan.monthlyFee}`));
    }

    const flash36 = getPlan("hkbn-ftth-1000-36m-98-sep30");
    const flash24 = getPlan("hkbn-ftth-1000-24m-98-sep30");
    assert.ok(flash36 && flash24);
    assert.equal(averageFee(flash36), 89.8);
    assert.equal(averageFee(flash24), 89.8);
    assert.match(joined, /HK\$98 × 33 ÷ 36 ≈ HK\$89\.8／月/);
    assert.match(joined, /HK\$98 × 22 ÷ 24 ≈ HK\$89\.8／月/);
    assert.match(joined, /HK\$89\.8/);
    assert.match(joined, /89\.833/);
    assert.match(joined, /預繳 HK\$200 與首 4 個月合共 HK\$200 回贈互相抵銷（淨額為零），並非額外月費折扣，故平均月費維持 HK\$89\.8/);
    assert.doesNotMatch(joined, /冇填回贈金額|因為卡上冇填/);
    assert.doesNotMatch(publicText(nv.slug), /網址編號|URL id|員工優惠|不公開/);
    assert.doesNotMatch(publicText(nv.slug), /HK\$108 × 36 ÷ 36/);
    assert.match(publicText(nv.slug), /HK\$278 × 24 = HK\$6,672/);
    assert.match(publicText(nv.slug), /HK\$278 × 36 = HK\$10,008/);
    assert.match(publicText(nv.slug), /HK\$376 × 24 = HK\$9,024/);
    assert.match(publicText(nv.slug), /HK\$376 × 36 = HK\$13,536/);
    assert.equal(joined.includes("89.83"), true);
    assert.equal(joined.includes("89.83/"), false);
    assert.match(joined, /HK\$50 × 4 = HK\$200/);
    assert.equal(flash36.prepaid, "須預繳 HK$200，服務開始計起第 1 至第 4 個月每月回贈 HK$50");

    for (const slug of [hkbn.slug, nv.slug]) {
      const guide = getGuide(slug);
      assert.ok(guide);
      assert.equal(guide.faq?.length, guide.faqEn?.length);
      for (const item of guide.faq ?? []) {
        assert.equal(faqAnswer(slug, item.q), item.a, item.q);
      }
      const article = guideJsonLd(guide)["@graph"].find((node) => node["@type"] === "Article") as {
        name: string;
        headline: string;
        description: string;
      };
      assert.equal(article.name, guide.seoTitle);
      assert.equal(article.headline, guide.h1);
      assert.equal(article.description, guide.description);
      for (const section of guide.body) {
        const first = section.flow?.find((block) => block.kind === "p");
        assert.equal(first?.kind, "p");
        if (first?.kind === "p") {
          const count = units(first.text);
          assert.ok(count >= 30 && count <= 60, `${section.heading} ${count}`);
        }
      }
      const lead = units(guide.faqLead ?? "");
      assert.ok(lead >= 30 && lead <= 60, guide.faqLead);
      assert.ok(SITEMAP_PAGES.some((page) => page.path === `/guides/${slug}`));
      assert.equal(guide.plans?.some((item) => item.href.startsWith("/go/")), false);
      assert.equal(guide.body.some((section) => section.jumps?.some((item) => item.href.startsWith("/go/"))), false);
    }

    const llms = readFileSync(join(here, "../../public/llms.txt"), "utf8");
    assert.match(llms, /\/guides\/hkbn-broadband-plans/);
    assert.match(llms, /\/guides\/netvigator-broadband-plans/);
    assert.match(llms, /\/guides\/cmhk-broadband-plans/);
    assert.match(llms, /\/guides\/hgc-broadband-plans/);
    assert.match(llms, /\/guides\/icable-broadband-plans/);
    const toc = readFileSync(join(here, "../routes/guides_.$slug.tsx"), "utf8");
    assert.match(toc, /\{"\\u00A0"\}\{item\.label\}/);

    const meta = `${publicText(hkbn.slug)}\n${publicText(nv.slug)}\n${JSON.stringify(guideJsonLd(hkbn))}\n${JSON.stringify(guideJsonLd(nv))}\n${llms}`;
    for (const phrase of BANNED) {
      assert.equal(meta.includes(phrase), false, phrase);
    }
  });
});

describe("CMHK, HGC and i-CABLE evergreen plan guides", () => {
  const slugs = ["cmhk-broadband-plans", "hgc-broadband-plans", "icable-broadband-plans"] as const;

  function units(text: string) {
    return [...guidePlainText(text).replace(/\s+/g, "")].length;
  }

  function publicText(slug: string) {
    const guide = getGuide(slug);
    assert.ok(guide);
    const chunks = [
      guide.seoTitle,
      guide.h1,
      guide.title,
      guide.description,
      guide.excerpt,
      guide.descriptionEn ?? "",
      guide.excerptEn,
      ...(guide.opening ?? []).map((line) => line.text),
      ...(guide.openingEn ?? []).map((line) => line.text),
      ...(guide.faq ?? []).flatMap((item) => [item.q, item.a]),
      ...(guide.faqEn ?? []).flatMap((item) => [item.q, item.a]),
    ];
    for (const section of [...guide.body, ...guide.bodyEn]) {
      chunks.push(section.heading, ...section.paragraphs);
      if (section.matrix) {
        chunks.push(section.matrix.caption, ...section.matrix.headers, ...section.matrix.rows.flat(), ...(section.matrix.notes ?? []));
      }
    }
    return chunks.join("\n");
  }

  it("follows the HKBN title split, live cards, and formula results", () => {
    const titles = {
      "cmhk-broadband-plans": "2027 中國移動香港 (CMHK) 寬頻比較：家居光纖、村屋 HK$218 及 5G 家居計劃拆解｜齊Quote",
      "hgc-broadband-plans": "2027 HGC 環電寬頻月費比較：私樓 1000M、新居屋簡約公屋 2000M 及村屋計劃拆解｜齊Quote",
      "icable-broadband-plans": "2027 有線寬頻 (i-CABLE) 月費比較：指定屋苑 HK$58 光纖、私樓計劃及長約條款拆解｜齊Quote",
    } as const;
    assert.equal(carrierBroadbandReferencePlans("cmhk").length, 4);
    assert.equal(carrierBroadbandReferencePlans("hgc").length, 13);
    assert.equal(carrierBroadbandReferencePlans("icable").length, 9);
    assert.equal(filterPlans({ cat: "broadband", provider: "hgc" }).length, 12);
    assert.equal(filterPlans({ cat: "home5g", provider: "cmhk" }).length, 6);
    assert.equal(getPlan("cmhk-ftth-2500")?.name, "1000M 光纖入屋（36 個月）");
    assert.equal(getPlan("cmhk-ftth-2500")?.speedMbps, 1000);
    assert.equal(getPlan("cmhk-ftth-2500")?.monthlyFee, 88);
    assert.equal(getPlan("hgc-ftth-2000-hos-36m")?.onlyEstates?.length, 38);
    assert.equal(getPlan("icable-ftth-200-36m")?.speedMbps, 200);

    for (const slug of slugs) {
      const guide = getGuide(slug);
      assert.ok(guide);
      assert.equal(guide.seoTitle, titles[slug]);
      assert.equal(guide.h1, titles[slug].replace(/｜齊Quote$/, ""));
      assert.equal(guide.title, guide.h1);
      assert.equal(guide.h1.includes("｜齊Quote"), false);
      assert.equal(guide.excerpt, guide.description);
      assert.equal(guide.slug.includes("2027"), false);
      assert.equal(guide.compliance?.sales, undefined);
      assert.match(guide.compliance?.remuneration ?? "", /報酬/);
      for (const section of guide.body) {
        const first = section.flow?.find((block) => block.kind === "p");
        assert.equal(first?.kind, "p");
        if (first?.kind === "p") {
          const count = units(first.text);
          assert.ok(count >= 30 && count <= 60, `${slug} ${section.heading} ${count} ${first.text}`);
        }
      }
      const lead = units(guide.faqLead ?? "");
      assert.ok(lead >= 30 && lead <= 60, guide.faqLead);
      const article = guideJsonLd(guide)["@graph"].find((node) => node["@type"] === "Article") as {
        name: string;
        headline: string;
      };
      assert.equal(article.name, guide.seoTitle);
      assert.equal(article.headline, guide.h1);
      const crumb = guideJsonLd(guide)["@graph"].find((node) => node["@type"] === "BreadcrumbList") as {
        itemListElement: { position: number; name: string }[];
      };
      assert.equal(crumb.itemListElement[2]?.name, guide.h1);
      const faq = guideJsonLd(guide)["@graph"].find((node) => node["@type"] === "FAQPage") as {
        mainEntity: { name: string; acceptedAnswer: { text: string } }[];
      };
      for (const item of guide.faq ?? []) {
        assert.equal(faq.mainEntity.find((row) => row.name === item.q)?.acceptedAnswer.text, item.a);
      }
      assert.equal(guide.plans?.some((item) => item.href.startsWith("/go/")), false);
      assert.doesNotMatch(publicText(slug), /／月起|HK\$\d+起|from HK\$\d+\/month|待核實|網址編號|員工優惠/);
      assert.ok(SITEMAP_PAGES.some((page) => page.path === `/guides/${slug}`));
    }

    const cmhk = publicText("cmhk-broadband-plans");
    const hgc = publicText("hgc-broadband-plans");
    const icable = publicText("icable-broadband-plans");
    assert.match(cmhk, /HK\$98 × 33 ÷ 36 ≈ HK\$89\.8／月/);
    assert.doesNotMatch(cmhk, /HK\$88 × 36 ÷ 36/);
    assert.match(cmhk, /HK\$88 × 36 = HK\$3,168/);
    assert.match(cmhk, /HK\$218 × 24 = HK\$5,232/);
    assert.match(cmhk, new RegExp(VILLAGE_SPECIFIED_ADDRESS_CITE.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")));
    assert.match(cmhk, /以信用卡自動轉賬可豁免按金 HK\$1,500/);
    assert.match(cmhk, /128kbps/);
    assert.match(cmhk, /1000M 光纖入屋（36 個月）/);
    assert.doesNotMatch(cmhk.replace(/\([^)]*\)/g, ""), /cmhk-ftth-2500|cmhk-ftth-1000-36m-98-1111|網址|slug/);
    assert.doesNotMatch(cmhk, /2500M|stored name|速度欄/);
    assert.match(hgc, /只限38個指定新入伙屋苑/);
    assert.match(hgc, /HK\$75 × 36 = HK\$2,700/);
    assert.match(hgc, /HK\$89 × 39 = HK\$3,471/);
    assert.doesNotMatch(hgc, /× 36 ÷ 36|× 39 ÷ 39/);
    assert.match(icable, /\*\*200M\*\*/);
    assert.match(icable, /HK\$58 × 48 = HK\$2,784/);
    assert.match(icable, /不適用村屋/);
    assert.match(icable, /1000M 牌面 HK\$58 至 HK\$118／月（另有 200M 計劃 HK\$68／月/);
    assert.doesNotMatch(icable, /1000M 牌面 HK\$68|1000M牌面HK\$68/);
    assert.doesNotMatch(`${cmhk}\n${hgc}\n${icable}`, /icable-ftth-1000-36m-58-flash|cmhk-ftth-1000-36m-98-1111/);
    for (const id of [
      "cmhk-ftth-2500",
      "cmhk-ftth-1000",
      "cmhk-ftth-1000-village-24m-218",
      "cmhk-ftth-1000-village-24m-378",
      "cmhk-home5g-350-48-88",
      "cmhk-home5g-500-24-178",
      "hgc-ftth-1000-public-36m",
      "hgc-ftth-2000-hos-36m",
      "hgc-ftth-1000-student",
      "hgc-village-2g-wifi7-30m",
      "icable-ftth-200-36m",
      "icable-ftth-1000-48m-58",
      "icable-ftth-1000-mytv-36m-118",
      "icable-ftth-2000-public-24m",
    ]) {
      assert.match(`${cmhk}\n${hgc}\n${icable}`, new RegExp(`/plans/${id}`), id);
    }
    assert.deepEqual(
      [...SINGLE_BRAND_GUIDE_SLUGS],
      ["hkbn-broadband-plans", "netvigator-broadband-plans", "cmhk-broadband-plans", "hgc-broadband-plans", "icable-broadband-plans"],
    );
    const index = readFileSync(join(here, "../routes/guides.tsx"), "utf8");
    assert.match(index, /SINGLE_BRAND_GUIDE_SLUGS\.map/);
    assert.doesNotMatch(index, /smartone-broadband-plans|three-broadband-plans/);
  });
});
