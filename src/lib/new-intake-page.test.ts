import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { ESTATES } from "./estates.ts";
import { getPlan } from "./plans.ts";
import {
  intakeListDescription,
  isPrivateNoProjectPrice,
  newIntakeCards,
  PRIVATE_NO_PROJECT_PRICE_ZH,
  publicIntakeAlsoLine,
  publicIntakeFace,
  publicIntakeLeadLine,
  PUBLIC_HGC_FACE,
  PUBLIC_HKBN_FACE,
} from "./new-intake-page.ts";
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

  it("names both tied plans on a traditional public card and keeps the catalogue name", () => {
    const face = publicIntakeFace([hos, pub, { ...pub, id: "other", monthlyFee: 99 }]);
    assert.ok(face);
    assert.equal(face.leadName, PUBLIC_HGC_FACE);
    assert.equal(face.leadNameEn, "2000M new-move-in offer (36 months + Wi-Fi 7)");
    assert.equal(face.alsoName, PUBLIC_HKBN_FACE);
    assert.equal(face.alsoNameEn, "HKBN 2×1000M new-move-in offer (36 months)");
    assert.equal(face.monthlyFee, 75);
    assert.equal(face.contractMonths, 36);
    assert.equal(face.moreCount, 1);
    assert.equal(
      publicIntakeLeadLine(face, "zh"),
      "指定新入伙優惠 HK$75／月 · 2000M 新入伙特選（36 個月＋Wi-Fi 7）",
    );
    assert.equal(
      publicIntakeLeadLine(face, "en"),
      "Named move-in offer HK$75/mo · 2000M new-move-in offer (36 months + Wi-Fi 7)",
    );
    assert.equal(
      publicIntakeAlsoLine(face, "zh"),
      "另有香港寬頻 2×1000M 新入伙特選（36 個月），另有 1 個指定優惠",
    );
    assert.equal(
      publicIntakeAlsoLine(face, "en"),
      "HKBN 2×1000M new-move-in offer (36 months), plus 1 more named offer",
    );
    assert.equal(
      publicIntakeAlsoLine({ ...face, moreCount: 0 }, "zh"),
      "另有香港寬頻 2×1000M 新入伙特選（36 個月）",
    );
    assert.doesNotMatch(
      `${face.leadName}\n${publicIntakeAlsoLine(face, "zh")}`,
      /新居屋|月起|低至/,
    );
    assert.equal(publicIntakeFace([hos, { ...pub, monthlyFee: 99 }]), undefined);
    assert.equal(getPlan("hgc-ftth-2000-hos-36m")?.name, hos.name);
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
    const publicNames = ["漁映樓", "鴻鵠臺", "樂嶺都匯", "樂嶺樓"];
    for (const name of publicNames) {
      const card = cards.find((item) => item.name === name);
      assert.ok(card, name);
      assert.equal(card.housing, "public", name);
      assert.equal(card.simplePublic, false, name);
      assert.ok(card.publicFace, name);
      assert.equal(card.publicFace.monthlyFee, 75, name);
      assert.equal(card.publicFace.contractMonths, 36, name);
      assert.equal(card.publicFace.moreCount, 3, name);
      assert.equal(
        publicIntakeLeadLine(card.publicFace, "zh"),
        "指定新入伙優惠 HK$75／月 · 2000M 新入伙特選（36 個月＋Wi-Fi 7）",
        name,
      );
      assert.equal(
        publicIntakeLeadLine(card.publicFace, "en"),
        "Named move-in offer HK$75/mo · 2000M new-move-in offer (36 months + Wi-Fi 7)",
        name,
      );
      assert.equal(
        publicIntakeAlsoLine(card.publicFace, "zh"),
        "另有香港寬頻 2×1000M 新入伙特選（36 個月），另有 3 個指定優惠",
        name,
      );
      assert.equal(
        publicIntakeAlsoLine(card.publicFace, "en"),
        "HKBN 2×1000M new-move-in offer (36 months), plus 3 more named offers",
        name,
      );
      assert.equal(
        intakeListDescription(card),
        "2000M 新入伙特選（36 個月＋Wi-Fi 7） HK$75／月；香港寬頻 2×1000M 新入伙特選（36 個月） HK$75／月；另有 3 個指定優惠",
        name,
      );
      assert.equal(
        card.offers.some(
          (offer) => offer.id === "hgc-ftth-2000-hos-36m" && offer.name === hosTitle,
        ),
        true,
        name,
      );
      assert.doesNotMatch(intakeListDescription(card) ?? "", /新居屋|月起|低至/);
    }
    assert.deepEqual(
      cards
        .filter((card) => card.publicFace)
        .map((card) => card.name)
        .sort(),
      [...publicNames].sort(),
    );
    for (const name of ["兆湖苑", "麗玥苑", "裕豐苑", "聚然", "樂啟軒"] as const) {
      const card = cards.find((item) => item.name === name);
      assert.ok(card, name);
      assert.equal(card.housing, "hos", name);
      assert.equal(card.offers.length, 0, name);
      assert.equal(card.publicFace, undefined, name);
      assert.doesNotMatch(intakeListDescription(card) ?? "", /月起|低至|HK\$0|HK\$63/);
    }
    const cloudview = cards.find((card) => card.name === "雲向");
    assert.ok(cloudview);
    assert.equal(cloudview.housing, "private");
    assert.equal(cloudview.offers.length, 0);
    assert.equal(isPrivateNoProjectPrice(cloudview), true);
    assert.doesNotMatch(PRIVATE_NO_PROJECT_PRICE_ZH, /月起|低至/);
    for (const name of ["盛緻苑", "世運道簡約公屋", "恆光街項目", "青福里項目", "欣寶路項目"]) {
      const card = cards.find((item) => item.name === name);
      assert.ok(card, name);
      assert.equal(card.publicFace, undefined, name);
      assert.equal(card.offers[0]?.name, hosTitle, name);
      assert.equal(card.offers[0]?.monthlyFee, 75, name);
      assert.equal(intakeListDescription(card), `${hosTitle} HK$75／月`, name);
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
    assert.match(page, /card\.publicFace/);
    assert.match(page, /intakeListDescription\(card\)/);
    assert.match(page, /publicIntakeAlsoLine\(face, localeKey\)/);
    assert.doesNotMatch(page, /新居屋／簡約公屋/);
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
    assert.match(
      page,
      /const TITLE =\n  "2026–2027 新入伙屋苑寬頻優惠｜公屋、居屋、私樓及簡約公屋覆蓋查詢｜齊Quote";/,
    );
    assert.match(page, /簡約公屋／過渡屋/);
    assert.match(page, /card\.simplePublic \|\| card\.transitional/);
    assert.match(page, /PRIVATE_NO_PROJECT_PRICE_ZH/);
    assert.match(page, /name: item\.q/);
    assert.match(page, /text: item\.a/);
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

  it("labels every private card with no project price, and retags transitional housing", () => {
    const cards = newIntakeCards();
    const privateCards = cards.filter((card) => isPrivateNoProjectPrice(card));
    assert.equal(cards.length, 151);
    assert.equal(cards.filter((card) => card.offers.length > 0).length, 44);
    assert.equal(privateCards.length, 85);
    const intakePage = readFileSync(join(here, "../routes/new-intake.tsx"), "utf8");
    assert.match(intakePage, /本頁列 151 個新入伙屋苑，其中 44 個有指定新入伙計劃。/);
    assert.equal(
      PRIVATE_NO_PROJECT_PRICE_ZH,
      "私樓 1000M 參考 HK$88–109／月。可預查機房開通及延遲生效期",
    );
    for (const card of privateCards) {
      assert.equal(card.offers.length, 0, card.name);
      assert.equal(card.transitional, false, card.name);
    }
    for (const name of ["善樓", "樂善村", "悅安居", "光廈", "邑庭居", "路德會雙魚薈", "路德會七星薈", "新田部屋", "博愛昇平村"]) {
      const card = cards.find((item) => item.name === name);
      assert.ok(card, name);
      assert.equal(card.transitional, true, name);
      assert.equal(card.housing, undefined, name);
      assert.equal(isPrivateNoProjectPrice(card), false, name);
    }
    for (const name of ["富蝶邨", "業旺邨", "顯發邨"]) {
      const card = cards.find((item) => item.name === name);
      assert.ok(card, name);
      assert.equal(card.housing, "public", name);
      assert.equal(card.transitional, false, name);
    }
    const hos = cards.find((card) => card.name === "朗然");
    assert.equal(hos?.housing, "hos");
    assert.equal(hos?.transitional, false);
  });
});
