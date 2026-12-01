import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { ESTATES } from "./estates.ts";
import { newIntakeCards, orderNewIntakeOffers } from "./new-intake-page.ts";
import { NEW_INTAKE } from "./estate-new-intake-names.ts";
import { MESSAGES } from "./messages.ts";
import { SITEMAP_PAGES } from "./seo.ts";

const OPENING =
  "呢頁幫你對近年入伙或者即將入伙嘅屋苑，有冇指定新入伙優惠。指定新入伙計劃只適用於電訊商名單內嘅新入伙屋苑，其他普通屋苑唔可以用呢啲指定計劃。";
const FAQ_HEADING = "指定新入伙屋苑優惠常見問題";
const FAQ = [
  {
    q: "點解有啲屋苑有價，有啲冇？",
    a: "指定新入伙計劃只適用於電訊商名單內嘅新入伙屋苑。其他普通屋苑唔可以用呢啲指定計劃，只用同一樓類嘅一般計劃，亦唔會借用其他屋苑嘅月費。",
  },
  {
    q: "未入伙可唔可以預約安裝？",
    a: "未入伙可以預約安裝。指定新入伙優惠係為新入伙屋苑而設，月費通常會平過同一樓類嘅一般計劃；優惠好多時有限期，入伙之後可能會調整到普通屋苑嘅一般計劃。好多計劃都有一段可預先約定嘅生效期，建議配合裝修預先安裝，入伙之後先開通。可唔可以預約、幾時裝到、生效期同覆蓋，以電訊商確認為準。",
  },
  {
    q: "公屋價可唔可以用喺私樓？",
    a: "唔可以。公屋價唔可以用喺私樓，居屋價亦唔可以用喺公屋或者私樓。每張卡都標明樓類，入去只會見到該樓類適用嘅計劃。",
  },
] as const;

const here = dirname(fileURLToPath(import.meta.url));

describe("new intake preview title", () => {
  it("leads a traditional public card with the public intake plan only when fee and term tie", () => {
    const hos = {
      id: "hgc-ftth-2000-hos-36m",
      name: "新居屋／簡約公屋 2000M（36 個月＋Wi-Fi 7）",
      monthlyFee: 75,
      contractMonths: 36,
    };
    const pub = {
      id: "hkbn-ftth-2x1000-36m-75-intake",
      name: "2×1000M 新入伙特選（36 個月）",
      monthlyFee: 75,
      contractMonths: 36,
    };
    const tied = orderNewIntakeOffers([hos, pub], true);
    assert.equal(tied[0]?.id, pub.id);
    assert.equal(tied[1]?.id, hos.id);
    assert.equal(tied[0]?.monthlyFee, 75);
    assert.equal(tied[0]?.contractMonths, 36);
    const hosCard = orderNewIntakeOffers([hos, pub], false);
    assert.equal(hosCard[0]?.id, hos.id);
    assert.equal(hosCard[1]?.id, pub.id);
    const dearer = { ...pub, monthlyFee: 99 };
    const keepCheaper = orderNewIntakeOffers([hos, dearer], true);
    assert.equal(keepCheaper[0]?.id, hos.id);
    assert.equal(keepCheaper[0]?.monthlyFee, 75);
  });
});

describe("new intake landing", () => {
  it("prices each estate from its own named offers and does not borrow another housing type", () => {
    const cards = newIntakeCards();
    const munTin = cards.find((card) => card.name === "滿田邨");
    const chunTung = cards.find((card) => card.name === "雋東邨");
    const privateCard = cards.find((card) => card.name === "朗日峰");
    assert.equal(cards.length, NEW_INTAKE.length);
    assert.ok(munTin);
    assert.equal(munTin.housing, "public");
    assert.equal(munTin.offers[0]?.monthlyFee, 75);
    assert.equal(
      munTin.offers.some((offer) => offer.id === "hkbn-ftth-2x1000-36m-75-intake"),
      true,
    );
    assert.equal(
      munTin.offers.some((offer) => offer.id === "netvigator-ftth-1000-36m-78-intake"),
      false,
    );
    assert.equal(chunTung?.housing, "public");
    assert.equal(
      chunTung?.offers.some((offer) => offer.monthlyFee === 75),
      true,
    );
    for (const card of [munTin, chunTung, cards.find((item) => item.name === "鳳凰嶺邨")]) {
      assert.ok(card);
      assert.equal(
        card.offers.some((offer) => offer.name.includes("新居屋／簡約公屋")),
        false,
      );
      assert.equal(card.offers[0]?.id, "hkbn-ftth-2x1000-36m-75-intake");
    }
    const hosTitle = "新居屋／簡約公屋 2000M（36 個月＋Wi-Fi 7）";
    const publicTitle = "2×1000M 新入伙特選（36 個月）";
    for (const name of ["漁映樓", "鴻鵠臺", "樂嶺都匯", "樂嶺樓"]) {
      const card = cards.find((item) => item.name === name);
      assert.ok(card, name);
      assert.equal(card.housing, "public", name);
      assert.equal(card.simplePublic, false, name);
      assert.equal(card.offers[0]?.name, publicTitle, name);
      assert.equal(card.offers[0]?.monthlyFee, 75, name);
      assert.equal(card.offers[0]?.contractMonths, 36, name);
      assert.equal(
        card.offers.some((offer) => offer.name === hosTitle),
        true,
        name,
      );
    }
    for (const name of ["盛緻苑", "世運道簡約公屋", "恆光街項目", "青福里項目", "欣寶路項目"]) {
      const card = cards.find((item) => item.name === name);
      assert.ok(card, name);
      assert.equal(card.offers[0]?.name, hosTitle, name);
      assert.equal(card.offers[0]?.monthlyFee, 75, name);
    }
    assert.equal(
      cards.some((card) => card.name === "海璇" || card.name === "晉環"),
      false,
    );
    const pisces = cards.find((card) => card.name === "路德會雙魚薈");
    assert.ok(pisces);
    assert.equal(pisces.transitional, true);
    assert.equal(pisces.housing, undefined);
    assert.equal(pisces.offers.length, 0);
    assert.ok(privateCard);
    assert.equal(privateCard.housing, ESTATES.find((estate) => estate.name === "朗日峰")?.housing);
    assert.equal(privateCard.offers.length, 0);
    assert.equal(
      privateCard.offers.some((offer) => offer.name.includes("樓類通用")),
      false,
    );
    assert.ok(cards.some((card) => card.simplePublic && card.housing === "public"));
    assert.ok(SITEMAP_PAGES.some((page) => page.path === "/new-intake"));
    const page = readFileSync(join(here, "../routes/new-intake.tsx"), "utf8");
    assert.match(page, /newIntakeCards\(\)/);
    assert.doesNotMatch(page, /最平|最低|平面圖|未有指定/);
    const messages = readFileSync(join(here, "messages.ts"), "utf8");
    assert.match(messages, /newIntakeNoOffer: "可以比較\{housing\}計劃。"/);
    assert.match(messages, /newIntakeOfferOnly: "有指定優惠"/);
    assert.match(messages, /newIntakeGenericPrice: "樓類通用價"/);
    assert.match(messages, /newIntakeMoreAreas: "更多地區"/);
    assert.match(page, /newIntakeOfferOnly/);
    assert.doesNotMatch(page, /newIntakeGenericPrice/);
    assert.doesNotMatch(page, /樓類通用價/);
    assert.match(page, /offerOnly && card\.offers\.length === 0/);
    assert.doesNotMatch(messages, /未有指定新入伙/);
    const header = readFileSync(join(here, "../components/site-header.tsx"), "utf8");
    assert.match(header, /to: "\/new-intake"/);
  });

  it("uses the approved opening and FAQ copy for the visible page and JSON-LD", () => {
    assert.equal(MESSAGES.zh.newIntakeLead, OPENING);
    assert.equal(MESSAGES.zh.newIntakeFaq1q, FAQ[0].q);
    assert.equal(MESSAGES.zh.newIntakeFaq1a, FAQ[0].a);
    assert.equal(MESSAGES.zh.newIntakeFaq2q, FAQ[1].q);
    assert.equal(MESSAGES.zh.newIntakeFaq2a, FAQ[1].a);
    assert.equal(MESSAGES.zh.newIntakeFaq3q, FAQ[2].q);
    assert.equal(MESSAGES.zh.newIntakeFaq3a, FAQ[2].a);
    assert.equal(MESSAGES.zh.newIntakeTitle, "新入伙屋苑寬頻");
    assert.equal(MESSAGES.zh.crumbHome, "首頁");
    assert.equal(MESSAGES.zh.navEstates, "屋苑索引");
    assert.equal(MESSAGES.zh.navNewIntake, "新入伙");
    for (const text of [OPENING, FAQ_HEADING, ...FAQ.flatMap((item) => [item.q, item.a])]) {
      assert.equal(text.includes("的"), false, text);
      assert.equal(text.includes("混用"), false, text);
      assert.equal(text.includes("邸"), false, text);
      assert.equal(text.includes("邭"), false, text);
      assert.equal(text.includes("\uFFFC"), false, text);
      assert.equal(/180|365|半年至一年/.test(text), false, text);
    }

    const page = readFileSync(join(here, "../routes/new-intake.tsx"), "utf8");
    assert.match(page, /const HEADING = "新入伙屋苑寬頻：有冇指定優惠？"/);
    assert.match(page, /const TITLE = "新入伙屋苑寬頻｜齊Quote"/);
    assert.match(page, /"@type": "ItemList"/);
    assert.ok(page.includes(OPENING));
    assert.match(page, /new-estate-intake-broadband-timeline/);
    assert.ok(page.indexOf(OPENING) < page.indexOf("new-estate-intake-broadband-timeline"));
    for (const item of FAQ) {
      assert.ok(page.includes(item.q));
      assert.ok(page.includes(item.a));
    }
    assert.match(page, /name: TITLE/);
    assert.match(page, /description: DESCRIPTION/);
    assert.match(page, /\{ title: TITLE \}/);
    assert.match(page, /\{ name: "description", content: DESCRIPTION \}/);
    assert.match(page, /\{ property: "og:title", content: TITLE \}/);
    assert.match(page, /\{ property: "og:description", content: DESCRIPTION \}/);
    assert.match(page, /\{ name: "twitter:title", content: TITLE \}/);
    assert.match(page, /\{ name: "twitter:description", content: DESCRIPTION \}/);
    assert.match(page, /name: item\.q/);
    assert.match(page, /text: item\.a/);
    assert.match(page, /locale === "en" \? t\(item\.aKey\) : item\.a/);
    assert.match(page, /locale === "en" \? t\("newIntakeLead"\) : DESCRIPTION/);
    assert.ok(page.includes(FAQ_HEADING));
    assert.doesNotMatch(page, /faqTitle/);
    assert.match(page, /text-intake/);
    assert.match(page, /bg-intake/);
    assert.doesNotMatch(page, /混用/);
    const crumbs = page.slice(
      page.indexOf('"@type": "BreadcrumbList"'),
      page.indexOf('"@type": "FAQPage"'),
    );
    assert.match(crumbs, /name: "首頁"/);
    assert.match(crumbs, /name: "屋苑索引"/);
    assert.match(crumbs, /name: "新入伙"/);
    assert.doesNotMatch(crumbs, /TITLE|｜齊Quote/);
    assert.doesNotMatch(page, /的/);
    const restore = readFileSync(
      join(here, "../../scripts/restore-truncated-catalogues.mjs"),
      "utf8",
    );
    assert.match(restore, /b86773afe803c90cd34ea95d6c0720ed92c74bd3\/src\/lib\/messages\.ts/);
    assert.doesNotMatch(page, /display:\s*none|line-clamp|truncate/);
    const listAt = page.indexOf("<ul");
    const faqAt = page.indexOf(FAQ_HEADING);
    assert.ok(faqAt > 0 && listAt > faqAt);
    assert.equal(page.indexOf(FAQ_HEADING, listAt), -1);
  });
});
