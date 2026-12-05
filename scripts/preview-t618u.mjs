import { mkdir, writeFile } from "node:fs/promises";
import { chromium } from "playwright";

const base = process.env.PREVIEW_ORIGIN ?? "http://127.0.0.1:8080";
const outDir = new URL("../preview-artifacts/t618u/", import.meta.url);

const LEGAL = "以上月費及優惠為市場參考資料，實際價格、覆蓋、合約期及安裝安排，一律以電訊商確認為準";
const FOOTER_BITS = ["常見問題", "參考月費摘要", "分類說明", "指定屋苑寬頻"];

await mkdir(outDir, { recursive: true });

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 });
await page.addInitScript(() => {
  localStorage.setItem("chaiquote-tour-done", "1");
  localStorage.setItem("chaiquote-compare", "[]");
});

async function settle(path) {
  await page.goto(`${base}${path}`, { waitUntil: "networkidle" });
  await page.waitForSelector("[data-plan-card]");
  await page.evaluate(() => window.scrollTo(0, 0));
}

function measure() {
  return page.evaluate(() => {
    const header = document.querySelector("header");
    const card = document.querySelector("[data-plan-card]");
    const button = card?.querySelector('a[href*="whatsapp.com"], a[href*="wa.me"]');
    const notice = document.querySelector("[data-control-notice]");
    const cardRect = card?.getBoundingClientRect();
    const buttonRect = button?.getBoundingClientRect();
    const headerRect = header?.getBoundingClientRect();
    const noticeRect = notice?.getBoundingClientRect();
    const details = card?.querySelector("details");
    const chips = card?.querySelector("ul");
    const headerText = header?.innerText ?? "";
    const headerHtml = header?.innerHTML ?? "";
    const name = "齊Quote AI (測試版)";
    return {
      scrollY: window.scrollY,
      viewport: { width: window.innerWidth, height: window.innerHeight },
      headerHeight: headerRect ? Math.round(headerRect.height) : null,
      noticeBottom: noticeRect ? Math.round(noticeRect.bottom) : null,
      cardTop: cardRect ? Math.round(cardRect.top) : null,
      feeText: card?.innerText?.match(/HK\$[0-9.]+/)?.[0] ?? null,
      whatsappBottom: buttonRect ? Math.round(buttonRect.bottom) : null,
      whatsappText: button?.textContent?.trim() ?? null,
      buttonInsideFirstScreen: buttonRect ? buttonRect.bottom < window.innerHeight && buttonRect.top > 0 : false,
      feeInsideFirstScreen: cardRect ? cardRect.top < window.innerHeight && cardRect.top > 0 : false,
      detailsOpen: Boolean(details?.open),
      accordionInDom: Boolean(details?.querySelector("p")?.textContent?.includes("以上月費及優惠為市場參考資料")),
      chipList: chips?.tagName ?? null,
      chipItems: chips ? [...chips.children].every((node) => node.tagName === "LI") : false,
      chipCount: chips?.children.length ?? 0,
      headerNameCount: headerHtml.split(name).length - 1,
      headerVisibleNameCount: headerText.split(name).length - 1,
    };
  });
}

async function gapCheck() {
  return page.evaluate((legal) => {
    const notice = document.querySelector("[data-control-notice]");
    const card = document.querySelector("[data-plan-card]");
    let text = "";
    if (notice && card) {
      const range = document.createRange();
      range.setStartAfter(notice);
      range.setEndBefore(card);
      text = range.toString().replace(/\s+/g, " ").trim();
    }
    return {
      betweenText: text.slice(0, 280),
      fullSentenceBetween: text.includes(legal),
    };
  }, LEGAL);
}

await settle("/plans?cat=broadband");
const broadband = await measure();
const broadbandGap = await gapCheck();
await page.screenshot({ path: new URL("mobile-broadband-first.png", outDir).pathname, fullPage: false });

const seo = await page.evaluate((bits) => {
  const html = document.documentElement.outerHTML;
  const card = document.querySelector("[data-plan-card]");
  const details = card?.querySelector("details");
  const jsonLd = [...document.querySelectorAll('script[type="application/ld+json"]')].map((node) => node.textContent ?? "");
  return {
    accordionCollapsed: details ? details.open === false : null,
    accordionHtmlHasLegal: Boolean(details && !details.open && details.innerHTML.includes("以上月費及優惠為市場參考資料")),
    accordionHtmlHasStaffOrCoverage: Boolean(details && details.innerHTML.includes("非官方客服") || details?.innerHTML.includes("官方客服")),
    chipsAreList: card?.querySelector("ul > li") != null,
    footerBits: Object.fromEntries(bits.map((bit) => [bit, html.includes(bit)])),
    jsonLdHasFaq: jsonLd.some((blob) => blob.includes("FAQPage") && blob.includes("家居寬頻報價點攞？")),
    jsonLdHasItemList: jsonLd.some((blob) => blob.includes("ItemList")),
  };
}, FOOTER_BITS);

await settle("/plans?cat=mobile");
const mobile = await measure();
const mobileGap = await gapCheck();

await page.goto(`${base}/plans?cat=broadband`, { waitUntil: "networkidle" });
await page.locator("[data-plan-card] button[aria-pressed]").first().waitFor();
await page.waitForTimeout(600);
await page.evaluate(() => document.querySelector("[data-plan-card] button[aria-pressed]")?.click());
await page.waitForFunction(() => document.querySelector("[data-plan-card] button[aria-pressed='true']"));
await page.waitForFunction(() => (document.querySelector(".compare-dock")?.innerText || "").includes("1／3"));
await page.evaluate(() => document.querySelector("[data-plan-card] summary")?.click());
await page.waitForFunction(() => document.querySelector("[data-plan-card] details")?.open === true);
await page.evaluate(() => {
  const details = document.querySelector("[data-plan-card] details");
  const node = [...(details?.querySelectorAll("p") ?? [])].find((el) =>
    el.innerText.includes("以上月費及優惠為市場參考資料"),
  );
  (node ?? details)?.scrollIntoView({ block: "center" });
});
await page.waitForFunction(() => {
  const details = document.querySelector("[data-plan-card] details");
  const legal = details?.innerText?.includes("以上月費及優惠為市場參考資料");
  const open = Boolean(details?.open);
  const node = [...(details?.querySelectorAll("p") ?? [])].find((el) => el.innerText.includes("以上月費及優惠為市場參考資料"));
  const rect = node?.getBoundingClientRect();
  return open && legal && rect && rect.top < window.innerHeight && rect.bottom > 0;
});
const compared = await page.evaluate(() => {
  const bar = document.querySelector(".compare-dock");
  const fab = document.querySelector(".guide-fab");
  const barRect = bar?.getBoundingClientRect();
  const fabRect = fab?.getBoundingClientRect();
  return {
    compareText: bar?.innerText?.replace(/\s+/g, " ").trim() ?? "",
    barTop: barRect ? Math.round(barRect.top) : null,
    fabBottom: fabRect ? Math.round(fabRect.bottom) : null,
    fabTop: fabRect ? Math.round(fabRect.top) : null,
    overlap: Boolean(
      barRect &&
        fabRect &&
        fabRect.bottom > barRect.top &&
        fabRect.top < barRect.bottom &&
        fabRect.right > barRect.left,
    ),
  };
});
await page.screenshot({ path: new URL("mobile-broadband-detail-compare.png", outDir).pathname, fullPage: false });

await page.setViewportSize({ width: 390, height: 844 });
await settle("/go/public");
const publicLanding = await measure();
const publicGap = await gapCheck();
await page.screenshot({ path: new URL("mobile-go-public-first.png", outDir).pathname, fullPage: false });

await page.setViewportSize({ width: 1440, height: 900 });
await settle("/plans?cat=broadband");
const desktop = await page.evaluate(() => {
  const cards = [...document.querySelectorAll("#plan-list [data-plan-card]")].slice(0, 3);
  const buttons = cards.map((card) => card.querySelector('a[href*="whatsapp.com"], a[href*="wa.me"]')?.getBoundingClientRect().top ?? null);
  const cols = getComputedStyle(document.querySelector("#plan-list")).gridTemplateColumns;
  return {
    columns: cols,
    buttonTops: buttons.map((value) => (value == null ? null : Math.round(value))),
    aligned: buttons.every((value) => value != null && Math.abs(value - buttons[0]) < 2),
  };
});
await page.locator("#plan-list").scrollIntoViewIfNeeded();
await page.evaluate(() => document.querySelector("#plan-list")?.scrollIntoView({ block: "start" }));
const desktopAligned = await page.evaluate(() => {
  const cards = [...document.querySelectorAll("#plan-list [data-plan-card]")].slice(0, 3);
  const buttons = cards.map((card) => {
    const node = card.querySelector('a[href*="whatsapp.com"], a[href*="wa.me"]');
    return node ? Math.round(node.getBoundingClientRect().top) : null;
  });
  return {
    buttonTopsInView: buttons,
    alignedInView: buttons.every((value) => value != null && Math.abs(value - buttons[0]) < 2),
  };
});
Object.assign(desktop, desktopAligned);
await page.screenshot({ path: new URL("desktop-broadband-grid.png", outDir).pathname, fullPage: false });

const report = {
  legalSentence: LEGAL,
  measuredAt: new Date().toISOString(),
  viewport390x844: {
    path: "/plans?cat=broadband",
    ...broadband,
    firstScreen: broadband.buttonInsideFirstScreen && broadband.cardTop != null && broadband.cardTop < 844,
    controlStackPx: broadband.noticeBottom,
    fullSentenceBetweenNoticeAndCard: broadbandGap.fullSentenceBetween,
  },
  mobile390x844: {
    ...mobile,
    fullSentenceBetweenNoticeAndCard: mobileGap.fullSentenceBetween,
  },
  seo,
  compared,
  goPublic: {
    ...publicLanding,
    fullSentenceBetweenNoticeAndCard: publicGap.fullSentenceBetween,
  },
  desktop1440x900: desktop,
};

await writeFile(new URL("measurements.json", outDir), JSON.stringify(report, null, 2));
await writeFile(
  new URL("measurements.md", outDir),
  [
    "# t618u / t619u local preview measurements",
    "",
    `Origin: ${base}`,
    `Measured: ${report.measuredAt}`,
    "",
    "## /plans?cat=broadband at 390×844, not scrolled",
    "",
    `- Header height: ${broadband.headerHeight}px`,
    `- Control stack bottom (notice): ${broadband.noticeBottom}px`,
    `- First plan card top Y: ${broadband.cardTop}`,
    `- First WhatsApp button bottom Y: ${broadband.whatsappBottom}`,
    `- Fee visible: ${broadband.feeText}`,
    `- Button inside first screen: ${broadband.buttonInsideFirstScreen}`,
    `- Header DOM copies of 「齊Quote AI (測試版)」: ${broadband.headerNameCount}`,
    `- Full reference sentence between notice and first card: ${broadbandGap.fullSentenceBetween}`,
    "",
    "## /plans?cat=mobile at 390×844",
    "",
    `- Card top: ${mobile.cardTop}`,
    `- WhatsApp bottom: ${mobile.whatsappBottom}`,
    `- Full reference sentence between notice and first card: ${mobileGap.fullSentenceBetween}`,
    "",
    "## SEO / GEO",
    "",
    `- Accordion collapsed but legal sentence in initial HTML: ${seo.accordionHtmlHasLegal}`,
    `- Perk chips are ul > li: ${seo.chipsAreList} (${broadband.chipCount} items)`,
    `- Footer sections: ${JSON.stringify(seo.footerBits)}`,
    `- JSON-LD FAQPage + ItemList: ${seo.jsonLdHasFaq} / ${seo.jsonLdHasItemList}`,
    "",
    "## Compare bar",
    "",
    `- ${compared.compareText}`,
    `- FAB overlaps bar: ${compared.overlap}`,
    "",
    "## /go/public at 390×844",
    "",
    `- Card top: ${publicLanding.cardTop}`,
    `- WhatsApp bottom: ${publicLanding.whatsappBottom}`,
    `- Inside first screen: ${publicLanding.buttonInsideFirstScreen}`,
    `- Full reference sentence between notice and first card: ${publicGap.fullSentenceBetween}`,
    "",
    "## Desktop 1440×900",
    "",
    `- Grid columns: ${desktop.columns}`,
    `- WhatsApp tops: ${desktop.buttonTops.join(", ")}`,
    `- Aligned: ${desktop.aligned}`,
    "",
  ].join("\n"),
);

await browser.close();
console.log(JSON.stringify(report, null, 2));
