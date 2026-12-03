import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { localAddressHits } from "./address-search.ts";
import { ESTATES, parentEstate, searchEstates } from "./estates.ts";
import { INDEXABLE_ESTATE_PAGES, isIndexableEstatePage } from "./estate-pages.ts";
import { SITEMAP_PAGES } from "./seo.ts";
import {
  ESTATE_INDEX_FAQ_EN,
  ESTATE_INDEX_FAQ_ZH,
  ESTATE_SHOWCASES,
  GEO_CAVEAT_EN,
  GEO_CAVEAT_ZH,
  GEO_CONCLUSION_EN,
  GEO_CONCLUSION_ZH,
  WA_FALLBACK_ZH,
  estateIndexDistricts,
  geoEstateRows,
  housingBandRows,
  isHiddenPublicBlock,
  presentSuggestionHits,
  referenceBand,
  suggestionSubtitle,
} from "./estate-index.ts";

const BANNED = /最平|最抵|低至|2026-10-27|3730|無收佣金|零佣金|無向電訊商收取佣金|HK\$0(?!\d)|HK\$63(?!\d)/;

describe("estate index page", () => {
  it("lists 12 to 16 real directory estates in each showcase", () => {
    assert.equal(ESTATE_SHOWCASES.length, 4);
    assert.deepEqual(
      ESTATE_SHOWCASES.map((group) => group.titleZh),
      ["新入伙焦點", "熱搜私人屋苑", "大型公屋／居屋", "村屋光纖熱點"],
    );
    for (const group of ESTATE_SHOWCASES) {
      assert.ok(group.estates.length >= 12 && group.estates.length <= 16, group.titleZh);
      const names = new Set<string>();
      for (const item of group.estates) {
        assert.equal(names.has(item.name), false, item.name);
        names.add(item.name);
        assert.equal(ESTATES.some((estate) => estate.name === item.name), true, item.name);
        assert.equal(item.estate.name, item.name);
        const band = referenceBand(item.estate, "zh") ?? "";
        assert.doesNotMatch(`${item.name} ${band} ${item.href}`, BANNED);
        if (group.id === "village") {
          assert.equal(item.estate.housing, "village");
          assert.match(item.href, /^\/plans\?/);
        } else {
          assert.equal(item.kind, "estate");
          assert.match(item.href, /^\/estates\/[a-z0-9-]+$/);
          assert.equal(isIndexableEstatePage(item.page!), true, item.name);
        }
      }
    }
    assert.deepEqual(
      ESTATE_SHOWCASES[0]!.estates.map((item) => item.name),
      [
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
      ],
    );
    assert.deepEqual(
      ESTATE_SHOWCASES[1]!.estates.map((item) => item.name),
      [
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
      ],
    );
    assert.deepEqual(
      ESTATE_SHOWCASES[2]!.estates.map((item) => item.name),
      [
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
      ],
    );
    assert.deepEqual(
      ESTATE_SHOWCASES[3]!.estates.map((item) => item.name),
      [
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
      ],
    );
  });

  it("puts every sitemap estate URL in the initial district anchors", () => {
    const sitemap = SITEMAP_PAGES.filter((page) => page.path.startsWith("/estates/")).map((page) => page.path);
    assert.equal(sitemap.length, INDEXABLE_ESTATE_PAGES.length);
    assert.equal(sitemap.length, 138);
    const groups = estateIndexDistricts("all");
    const dedicated = groups.flatMap((group) => group.dedicated);
    const hrefs = dedicated.map((page) => `/estates/${page.slug}`);
    assert.equal(hrefs.length, sitemap.length);
    assert.deepEqual(new Set(hrefs), new Set(sitemap));
    const html = hrefs.map((path) => `<a href="${path}">`).join("");
    for (const path of sitemap) assert.equal(html.includes(`href="${path}"`), true, path);
    const page = readFileSync(join(dirname(fileURLToPath(import.meta.url)), "../routes/estates.tsx"), "utf8");
    assert.equal(page.includes("href={`/estates/${page.slug}`}"), true);
    assert.match(page, /<DedicatedEstateAnchors[\s\S]*pages=\{group\.dedicated\}/);
    assert.doesNotMatch(page, /useEffect\([\s\S]*DedicatedEstateAnchors/);
    assert.equal(page.includes('useState<EstateIndexChip>("all")'), true);
    assert.equal(page.includes('useState("")'), true);
    const hidden = ESTATES.filter(isHiddenPublicBlock);
    assert.ok(hidden.length > 1000);
    const listed = new Set(groups.flatMap((group) => [...group.dedicated, ...group.ordinary].map((page) => page.estate.name)));
    for (const estate of hidden) assert.equal(listed.has(estate.name), false, estate.name);
    for (const page of INDEXABLE_ESTATE_PAGES) assert.equal(isHiddenPublicBlock(page.estate), false, page.estate.name);
    assert.equal(ESTATES.length > 3700, true);
    assert.notEqual(ESTATES.length, 3730);
  });

  it("keeps a hidden public block in search and shows its parent", () => {
    const block = searchEstates("康東樓")[0];
    assert.equal(block?.name, "康東樓");
    assert.equal(parentEstate("康東樓")?.name, "東頭邨");
    assert.equal(isHiddenPublicBlock(block!), true);
    const shown = presentSuggestionHits(localAddressHits("康東樓"));
    assert.equal(shown[0]?.name, "東頭邨");
    assert.match(suggestionSubtitle(shown[0]!, "zh"), /黃大仙 · 公屋 · 公居屋 1000M 約 HK\$58–\$98/);
    assert.doesNotMatch(suggestionSubtitle(shown[0]!, "zh"), BANNED);
  });

  it("cites only the public reference bands in FAQ, tables and suggestions", () => {
    const blob = [
      WA_FALLBACK_ZH,
      GEO_CONCLUSION_ZH,
      GEO_CONCLUSION_EN,
      GEO_CAVEAT_ZH,
      GEO_CAVEAT_EN,
      ...ESTATE_INDEX_FAQ_ZH.flatMap((item) => [item.q, item.a]),
      ...ESTATE_INDEX_FAQ_EN.flatMap((item) => [item.q, item.a]),
      ...housingBandRows("zh").flatMap((row) => [row.housing, row.band, row.note]),
      ...housingBandRows("en").flatMap((row) => [row.housing, row.band, row.note]),
      ...geoEstateRows("zh").flatMap((row) => [row.name, row.band, row.guideHref, row.brandHref]),
      ...geoEstateRows("en").flatMap((row) => [row.band, row.guideLabel, row.brandLabel]),
      ...ESTATES.slice(0, 40).map((estate) => referenceBand(estate, "zh") ?? ""),
    ].join("\n");
    assert.doesNotMatch(blob, BANNED);
    assert.match(blob, /公居屋 1000M 約 HK\$58–\$98/);
    assert.match(blob, /指定新入伙牌面 HK\$75／月/);
    assert.match(blob, /私樓 1000M 約 HK\$88–\$109/);
    assert.match(blob, /村屋指定地址優惠牌面 HK\$218／月/);
    assert.doesNotMatch(blob, /HK\$75 起|HK\$218 起|from HK\$|starts from/);
    assert.equal(WA_FALLBACK_ZH, "搵唔到你座單幢樓、唐樓或村屋門牌？WhatsApp 6309 9966 報地址免費查覆蓋");
    assert.equal(ESTATE_INDEX_FAQ_ZH.length, 4);
    assert.equal(ESTATE_INDEX_FAQ_EN.length, 4);
    for (let i = 0; i < 4; i += 1) {
      assert.match(ESTATE_INDEX_FAQ_ZH[i]!.a, /HK\$58–\$98|HK\$75|HK\$88–\$109|HK\$218|樓/);
      assert.match(ESTATE_INDEX_FAQ_EN[i]!.a, /HK\$58–\$98|HK\$75|HK\$88–\$109|HK\$218|樓/);
    }
    const brands = new Set(geoEstateRows("zh").map((row) => row.brandHref));
    assert.equal(brands.size, 5);
    assert.ok(geoEstateRows("zh").some((row) => row.guideHref.startsWith("/guides/")));
  });
});
