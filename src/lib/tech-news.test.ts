import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import {
  TECH_NEWS_ARTICLES,
  TECH_NEWS_CATEGORIES,
  TECH_NEWS_SEO,
  EDITOR_TAKE_DISCLAIMER,
  articlesInCategory,
  getTechNewsArticle,
  getTechNewsCategory,
  isListedTechNews,
  newsListingCover,
} from "./tech-news.ts";
import { SITEMAP_PAGES, renderRobotsTxt } from "./seo.ts";
import { newsShareText, newsWhatsAppHref, shareOrCopyNews } from "./news-share.ts";
import { HOME_NEWS_TEASERS } from "./home-news-teaser.ts";

const here = dirname(fileURLToPath(import.meta.url));

function sourceBetween(source: string, start: string, end: string) {
  const from = source.indexOf(start);
  const to = source.indexOf(end, from + start.length);
  assert.ok(from >= 0 && to > from, `missing slice ${start} … ${end}`);
  return source.slice(from, to);
}

describe("tech news channel", () => {
  it("keeps four desks, a GTA 6 gaming story, and no invented cheapest-price claims", () => {
    assert.equal(TECH_NEWS_CATEGORIES.length, 4);
    assert.deepEqual(
      TECH_NEWS_CATEGORIES.map((item) => item.image),
      [
        "/images/news-telecom.jpg",
        "/images/news-phones.jpg",
        "/images/news-gadgets.jpg",
        "/images/news-gaming.jpg",
      ],
    );
    assert.equal(TECH_NEWS_ARTICLES.length, 32);
    assert.ok(getTechNewsArticle("smartone-outage-10gb-nov27"));
    assert.ok(getTechNewsArticle("hkt-3g-shutdown-2027-feb25"));
    assert.ok(getTechNewsArticle("sim-prepaid-limit-3-criminalise-nov18"));
    assert.ok(getTechNewsArticle("blast-premier-rivals-hk-2026-netvigator-csl"));
    assert.ok(getTechNewsArticle("honor-magic9-pro-max-hk-launch"));
    assert.ok(getTechNewsArticle("hkt-fcc-consent-decree-us-exit"));
    assert.ok(getTechNewsArticle("hkt-ai-exchange-loop-oct28"));
    assert.ok(getTechNewsArticle("hkbn-5g-mobile-plus-oct22"));
    assert.ok(getTechNewsArticle("3business-ai-marketplace-oct21"));
    assert.ok(getTechNewsArticle("cmhk-u6ghz-mongkok-oct17"));
    assert.ok(getTechNewsArticle("smartone-ceo-resign-oct14"));
    assert.ok(getTechNewsArticle("sim-realname-offence-draft"));
    assert.ok(getTechNewsArticle("smartone-iphone-duo-prereg-oct15"));
    assert.ok(getTechNewsArticle("sosim-esim-hk"));
    assert.ok(getTechNewsArticle("hkt-ai-data-waiver-oct7"));
    assert.ok(getTechNewsArticle("cmhk-mid-autumn-2026"));
    assert.ok(getTechNewsArticle("sony-hello-kitty-xperia-hk"));
    assert.ok(getTechNewsArticle("apple-education-sep24-hk"));
    assert.ok(getTechNewsArticle("switch-sports-resort-oct22"));
    assert.ok(getTechNewsArticle("assemble-nintendo-switch-wanchai"));
    assert.ok(getTechNewsArticle("how-we-cover"));
    assert.ok(getTechNewsArticle("read-offer-news"));
    assert.ok(getTechNewsArticle("gta-6-november-2026"));
    assert.ok(getTechNewsArticle("iphone-18-handset-plan"));
    assert.ok(getTechNewsArticle("smartone-3g-close-2026"));
    assert.ok(getTechNewsArticle("iphone-18-pro-hk"));
    assert.ok(getTechNewsArticle("iphone-duo-hk"));
    assert.ok(getTechNewsArticle("apple-watch-12-hk"));
    assert.ok(getTechNewsArticle("airpods-5-hk"));
    assert.ok(getTechNewsArticle("switch-2-hk-3700"));
    assert.ok(getTechNewsArticle("minecraft-dungeons-2-sep29"));
    assert.equal(getTechNewsArticle("gta-6-november-2026")?.image, "/images/news-gta-6.jpg");
    assert.equal(getTechNewsArticle("gta-6-november-2026")?.imageCredit, "Rockstar Games");
    assert.ok(getTechNewsCategory("telecom"));
    assert.match(TECH_NEWS_SEO.title, /^齊Quote｜/);
    assert.match(TECH_NEWS_SEO.description, /以電訊商確認為準/);
    const blob = JSON.stringify(TECH_NEWS_ARTICLES);
    assert.doesNotMatch(blob, /最抵|最低|最平/);
    const byDesk = { telecom: 0, phones: 0, gadgets: 0, gaming: 0 };
    for (const article of TECH_NEWS_ARTICLES) {
      assert.match(article.description, /以電訊商確認為準|以電訊商及官方確認為準|以官方及平台商店確認為準|以官方公布為準|以 SmarTone 及通訊辦公布為準|以商店確認為準/);
      assert.match(article.published, /^2026-09-(18|21|24|28)$|^2026-10-(0[1258]|15|19|22|26|29)$|^2026-11-(0[125]|12|23|26|30)$|^2026-12-03$/);
      assert.ok(article.editorNote.length > 80, article.slug);
      if (article.category in byDesk) byDesk[article.category] += 1;
    }
    assert.ok(byDesk.telecom >= 2 && byDesk.phones >= 2 && byDesk.gadgets >= 2 && byDesk.gaming >= 2);
  });

  it("is linked from chrome, sitemap and robots", () => {
    const header = readFileSync(join(here, "../components/site-header.tsx"), "utf8");
    const footer = readFileSync(join(here, "../components/site-footer.tsx"), "utf8");
    const index = readFileSync(join(here, "../routes/tech-news.tsx"), "utf8");
    const slugPage = readFileSync(join(here, "../routes/tech-news_.$slug.tsx"), "utf8");
    const feed = readFileSync(join(here, "../components/news-feed.tsx"), "utf8");
    assert.match(header, /to: "\/tech-news"/);
    assert.match(footer, /to="\/tech-news"/);
    assert.match(index, /NewsDeskChips/);
    assert.match(index, /NewsStoryList/);
    assert.doesNotMatch(index, /photo-strip/);
    assert.doesNotMatch(index, /入專區/);
    assert.match(slugPage, /useI18n, usePageTitle/);
    assert.match(slugPage, /齊Quote編輯觀點/);
    assert.match(slugPage, /EDITOR_TAKE_DISCLAIMER/);
    assert.match(slugPage, /NewsShareBar/);
    assert.equal(EDITOR_TAKE_DISCLAIMER, "純粹編輯個人觀點，一律與本網站無關。");
    assert.equal(HOME_NEWS_TEASERS.length, 3);
    for (const item of HOME_NEWS_TEASERS) {
      const article = getTechNewsArticle(item.slug);
      assert.ok(article, item.slug);
      assert.equal(article.category, "telecom");
      assert.equal(item.desk, "電訊");
    }
    assert.match(feed, /NewsFeaturedStory/);
    assert.match(feed, /NewsCompactRows/);
    assert.doesNotMatch(feed, /line-clamp-2/);
    assert.doesNotMatch(feed, /color-intake|#ea580c/);
    assert.ok(SITEMAP_PAGES.some((page) => page.path === "/tech-news"));
    for (const slug of [
      "telecom",
      "phones",
      "gadgets",
      "gaming",
      "how-we-cover",
      "read-offer-news",
      "gta-6-november-2026",
      "iphone-18-handset-plan",
      "smartone-3g-close-2026",
      "iphone-18-pro-hk",
      "iphone-duo-hk",
      "apple-watch-12-hk",
      "airpods-5-hk",
      "switch-2-hk-3700",
      "switch-sports-resort-oct22",
      "apple-education-sep24-hk",
      "sony-hello-kitty-xperia-hk",
      "minecraft-dungeons-2-sep29",
      "cmhk-mid-autumn-2026",
      "smartone-ceo-resign-oct14",
      "sim-realname-offence-draft",
      "smartone-iphone-duo-prereg-oct15",
      "sosim-esim-hk",
      "hkt-ai-data-waiver-oct7",
      "assemble-nintendo-switch-wanchai",
      "hkbn-5g-mobile-plus-oct22",
      "3business-ai-marketplace-oct21",
      "cmhk-u6ghz-mongkok-oct17",
      "hkt-ai-exchange-loop-oct28",
      "blast-premier-rivals-hk-2026-netvigator-csl",
      "honor-magic9-pro-max-hk-launch",
      "hkt-fcc-consent-decree-us-exit",
      "honor-x9e-pro-hk-launch-dec2026",
      "smartone-outage-10gb-nov27",
      "hkt-3g-shutdown-2027-feb25",
      "sim-prepaid-limit-3-criminalise-nov18",
    ]) {
      assert.ok(
        SITEMAP_PAGES.some((page) => page.path === `/tech-news/${slug}`),
        slug,
      );
    }
    assert.match(renderRobotsTxt(), /Allow: \/tech-news/);
    assert.match(renderRobotsTxt(), /Disallow: \/tech-news\/desk/);
  });

  it("shares a story URL over WhatsApp or the clipboard", async () => {
    const title = "SmarTone 3G 10 月 9 日停";
    const url = "https://www.chaiquote.hk/tech-news/smartone-3g-close-2026";
    assert.equal(newsShareText(title, url), `${title}\n${url}`);
    assert.match(newsWhatsAppHref(title, url), /^https:\/\/wa\.me\/\?text=/);
    const copied: string[] = [];
    assert.equal(
      await shareOrCopyNews(title, url, {
        writeText: async (text) => {
          copied.push(text);
        },
      }),
      "copied",
    );
    assert.deepEqual(copied, [`${title}\n${url}`]);
    const shared: ShareData[] = [];
    assert.equal(
      await shareOrCopyNews(title, url, {
        canShare: () => true,
        share: async (data) => {
          shared.push(data);
        },
        writeText: async () => {
          throw new Error("should not copy");
        },
      }),
      "shared",
    );
    assert.equal(shared[0]?.url, url);
  });

  it("lists Scheme A as one featured story plus compact title rows", () => {
    const index = readFileSync(join(here, "../routes/tech-news.tsx"), "utf8");
    const slugPage = readFileSync(join(here, "../routes/tech-news_.$slug.tsx"), "utf8");
    const feed = readFileSync(join(here, "../components/news-feed.tsx"), "utf8");
    const featured = sourceBetween(feed, "function NewsFeaturedStory", "function NewsCompactRows");
    const compact = sourceBetween(feed, "function NewsCompactRows", "export function NewsStoryList");

    assert.equal(TECH_NEWS_ARTICLES[0]?.slug, "honor-x9e-pro-hk-launch-dec2026");
    assert.match(index, /isListedTechNews/);
    assert.equal(isListedTechNews({ slug: "gta-6-november-2026" }), false);
    assert.equal(isListedTechNews({ slug: "blast-premier-rivals-hk-2026-netvigator-csl" }), true);
    assert.equal(getTechNewsArticle("gta-6-november-2026")?.slug, "gta-6-november-2026");
    assert.equal(
      articlesInCategory("gaming").some((item) => item.slug === "gta-6-november-2026"),
      false,
    );
    assert.equal(getTechNewsArticle("apple-education-sep24-hk")?.h1.includes("今日止"), false);
    assert.match(getTechNewsArticle("apple-education-sep24-hk")?.h1 ?? "", /2026年9月24日/);
    assert.equal(
      newsListingCover(getTechNewsArticle("sim-prepaid-limit-3-criminalise-nov18")!),
      "/images/news-sim-limit-3-nov18.jpg",
    );
    for (const slug of ["hkt-ai-data-waiver-oct7", "how-we-cover", "read-offer-news"]) {
      const article = getTechNewsArticle(slug);
      assert.ok(article, slug);
      assert.equal(article.image, undefined, slug);
      assert.equal(newsListingCover(article), null, slug);
    }
    assert.equal(newsListingCover({ image: "/og.jpg" }), null);
    assert.equal(newsListingCover({ image: "https://www.chaiquote.hk/og.jpg" }), null);
    assert.equal(newsListingCover({ image: "/images/news-telecom.jpg" }), "/images/news-telecom.jpg");
    assert.equal(newsListingCover({ image: "  " }), null);

    assert.match(featured, /newsListingCover\(article\)/);
    assert.match(featured, /copy\.excerpt/);
    assert.match(featured, /<img/);
    assert.doesNotMatch(featured, /category\.image|desk\.image|cat\.image/);
    assert.doesNotMatch(compact, /excerpt/);
    assert.doesNotMatch(compact, /<img/);
    assert.doesNotMatch(compact, /newsListingCover|category\.image|desk\.image/);
    assert.match(feed, /const \[featured, \.\.\.rest\] = articles/);
    assert.doesNotMatch(feed, /grid-cols-2|tn-grid|tn-card__ph/);

    assert.match(index, /電訊同科技新聞/);
    assert.match(index, /香港電訊、出機、科技同電玩。呢度唔係即時價表，月費以電訊商確認為準。/);
    assert.match(index, /電訊新聞/);
    assert.match(index, /TECH_NEWS_SEO/);
    assert.match(slugPage, /<NewsStoryList articles=\{items\} \/>/);
    assert.doesNotMatch(index, /color-intake|#ea580c/);
    assert.doesNotMatch(slugPage, /color-intake|#ea580c/);
  });

  it("ships a full WebP and a 400w WebP for every news JPEG cover", () => {
    const dir = join(here, "../../public/images");
    const jpegs = readdirSync(dir).filter((name) => /^news-.*\.jpe?g$/i.test(name));
    assert.ok(jpegs.length >= 16, `expected news covers, found ${jpegs.length}`);
    for (const name of jpegs) {
      const webp = name.replace(/\.jpe?g$/i, ".webp");
      const phone = name.replace(/\.jpe?g$/i, "-400.webp");
      assert.equal(existsSync(join(dir, webp)), true, webp);
      assert.equal(existsSync(join(dir, phone)), true, phone);
    }
  });
});
