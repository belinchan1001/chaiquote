import { mkdir, writeFile } from "node:fs/promises";
import { chromium } from "playwright";

const base = process.env.PREVIEW_ORIGIN ?? "http://127.0.0.1:8080";
const outDir = new URL("../preview-artifacts/t626u/", import.meta.url);
const LEGAL = "以上月費及優惠為市場參考資料，實際價格、覆蓋、合約期及安裝安排，一律以電訊商確認為準";

await mkdir(outDir, { recursive: true });
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 });
await page.addInitScript(() => {
  localStorage.setItem("chaiquote-tour-done", "1");
  localStorage.setItem("chaiquote-compare", "[]");
});

async function openPath(path, width, height) {
  await page.setViewportSize({ width, height });
  await page.goto(`${base}${path}`, { waitUntil: "networkidle" });
  await page.waitForSelector("[data-plan-card]");
  await page.evaluate(() => window.scrollTo(0, 0));
}

function measure() {
  return page.evaluate((legal) => {
    const notice = document.querySelector("[data-control-notice]");
    const card = document.querySelector("[data-plan-card]");
    const price = card?.querySelector('[class*="text-[28px]"]');
    const button = card?.querySelector('a[href*="whatsapp.com"], a[href*="wa.me"]');
    const details = card?.querySelector("details");
    const chips = [...(card?.querySelectorAll("ul.mb-2 > li") ?? [])].map((li) => li.textContent.trim());
    const input = document.querySelector("#plans-estate");
    const selected = document.querySelector('[data-scenario-chips] [aria-current="page"]');
    const rect = (node) => (node ? Math.round(node.getBoundingClientRect().bottom) : null);
    const top = (node) => (node ? Math.round(node.getBoundingClientRect().top) : null);
    return {
      noticeBottom: rect(notice),
      cardTop: top(card),
      priceTop: top(price),
      priceBottom: rect(price),
      whatsappBottom: rect(button),
      placeholder: input?.getAttribute("placeholder") ?? "",
      selectedChipColor: selected ? getComputedStyle(selected).backgroundColor : null,
      leftBorder: card ? getComputedStyle(card).borderLeftWidth : null,
      cardBorderColor: card ? getComputedStyle(card).borderTopColor : null,
      cardBackground: card ? getComputedStyle(card).backgroundColor : null,
      chipLengths: chips.map((text) => ({ text, n: text.length })),
      longOuterChip: chips.some((text) => text.length > 24),
      accordionOpen: details ? details.open : null,
      accordionInDom: Boolean(details && details.innerHTML.includes(legal)),
      detailsSummary: details?.querySelector("summary")?.textContent?.replace(/\s+/g, " ").trim() ?? "",
    };
  }, LEGAL);
}

await openPath("/plans?cat=broadband", 1440, 900);
await page.evaluate(() => {
  const card = [...document.querySelectorAll("[data-plan-card]")].find((node) => (node.innerText || "").includes("HK$88") && (node.innerText || "").includes("中國移動"));
  (card ?? document.querySelector("#plan-list"))?.scrollIntoView({ block: "center" });
});
const desktop = await page.evaluate(() => {
  const cards = [...document.querySelectorAll("#plan-list [data-plan-card]")].slice(0, 3);
  const buttons = cards.map((card) => {
    const node = card.querySelector('a[href*="whatsapp.com"], a[href*="wa.me"]');
    return node ? Math.round(node.getBoundingClientRect().top) : null;
  });
  const cmhk = [...document.querySelectorAll("[data-plan-card]")].find((node) => (node.innerText || "").includes("HK$88") && (node.innerText || "").includes("中國移動"));
  const chips = [...(cmhk?.querySelectorAll("ul.mb-2 > li") ?? [])].map((li) => li.textContent.trim());
  return {
    buttonTops: buttons,
    aligned: buttons.every((value) => value != null && Math.abs(value - buttons[0]) < 3),
    cmhkChips: chips,
    cmhkLongChip: chips.some((text) => text.length > 24),
    leftBars: [...document.querySelectorAll("[data-plan-card]")].slice(0, 6).map((card) => getComputedStyle(card).borderLeftWidth),
  };
});
await page.screenshot({ path: new URL("desktop-1440-broadband.png", outDir).pathname, fullPage: false });

await openPath("/plans?cat=broadband", 390, 844);
const mobile = await measure();
await page.screenshot({ path: new URL("mobile-390-broadband-first.png", outDir).pathname, fullPage: false });

await page.waitForTimeout(500);
await page.evaluate(() => document.querySelector("[data-plan-card] button[aria-pressed]")?.click());
await page.waitForFunction(() => document.querySelector("[data-plan-card] button[aria-pressed='true']"));
await page.waitForFunction(() => (document.querySelector(".compare-dock")?.innerText || "").includes("1／3"));
const summary = await page.locator("[data-plan-card] summary").first().boundingBox();
if (summary) await page.mouse.click(summary.x + 40, summary.y + summary.height / 2);
await page.waitForFunction(() => document.querySelector("[data-plan-card] details")?.open === true);
await page.locator('[aria-label="更多"]').first().click();
await page.locator('[role="menu"]').waitFor();
const interact = await page.evaluate(() => {
  const bar = document.querySelector(".compare-dock");
  const fab = document.querySelector(".guide-fab");
  const menu = document.querySelector('[role="menu"]');
  const barRect = bar?.getBoundingClientRect();
  const fabRect = fab?.getBoundingClientRect();
  return {
    menuOpen: Boolean(menu),
    detailsOpen: document.querySelector("[data-plan-card] details")?.open === true,
    compareText: (bar?.innerText || "").replace(/\s+/g, " ").trim(),
    overlap: Boolean(barRect && fabRect && fabRect.bottom > barRect.top && fabRect.top < barRect.bottom && fabRect.right > barRect.left),
  };
});
await page.screenshot({ path: new URL("mobile-390-broadband-interact.png", outDir).pathname, fullPage: false });

await openPath("/go/public", 390, 844);
const goPublic = await measure();
await page.screenshot({ path: new URL("mobile-390-go-public-first.png", outDir).pathname, fullPage: false });

const report = { measuredAt: new Date().toISOString(), mobile, desktop, interact, goPublic };
await writeFile(new URL("measurements.json", outDir), JSON.stringify(report, null, 2));
await writeFile(
  new URL("measurements.md", outDir),
  [
    "# t626u measurements",
    "",
    "390×844 /plans?cat=broadband",
    "",
    `- Control stack bottom: ${mobile.noticeBottom}`,
    `- First card top: ${mobile.cardTop}`,
    `- Price top/bottom: ${mobile.priceTop} / ${mobile.priceBottom}`,
    `- WhatsApp bottom: ${mobile.whatsappBottom}`,
    `- Placeholder: ${mobile.placeholder}`,
    `- Selected chip: ${mobile.selectedChipColor}`,
    `- Left border width: ${mobile.leftBorder}`,
    `- Accordion in DOM while collapsed: ${mobile.accordionInDom} (open=${mobile.accordionOpen})`,
    `- Summary: ${mobile.detailsSummary}`,
    `- Long outer chip: ${mobile.longOuterChip}`,
    "",
    "1440 desktop",
    "",
    `- Button tops: ${(desktop.buttonTops || []).join(", ")} aligned=${desktop.aligned}`,
    `- CMHK chips: ${(desktop.cmhkChips || []).join(" | ")} long=${desktop.cmhkLongChip}`,
    `- Left border widths: ${(desktop.leftBars || []).join(", ")}`,
    "",
    "390 interact",
    "",
    `- Menu open: ${interact.menuOpen}`,
    `- Details open: ${interact.detailsOpen}`,
    `- Compare: ${interact.compareText}`,
    `- FAB overlaps bar: ${interact.overlap}`,
    "",
    "390 /go/public",
    "",
    `- Control stack bottom: ${goPublic.noticeBottom}`,
    `- First card top: ${goPublic.cardTop}`,
    `- WhatsApp bottom: ${goPublic.whatsappBottom}`,
    `- Accordion in DOM: ${goPublic.accordionInDom}`,
    "",
  ].join("\n"),
);
await browser.close();
console.log(JSON.stringify(report, null, 2));
