import { mkdir, writeFile } from "node:fs/promises";
import { chromium } from "playwright";

const base = process.env.PREVIEW_ORIGIN ?? "http://127.0.0.1:8080";
const outDir = new URL("../preview-artifacts/t628u/", import.meta.url);
const LEGAL = "以上月費及優惠為市場參考資料，實際價格、覆蓋、合約期及安裝安排，一律以電訊商確認為準";
const ROUTER = "免費送 36 個月 Wi-Fi 7 TP-Link Archer BE220 路由器";

await mkdir(outDir, { recursive: true });
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1 });
await page.addInitScript(() => {
  localStorage.setItem("chaiquote-tour-done", "1");
  localStorage.setItem("chaiquote-compare", "[]");
});

async function openPath(path, width, height) {
  await page.setViewportSize({ width, height });
  await page.goto(`${base}${path}`, { waitUntil: "networkidle" });
  await page.waitForSelector("[data-plan-card]");
  await page.waitForFunction(() => {
    const bar = document.querySelector("[data-plan-card] [aria-live='off']");
    return Boolean(bar && bar.querySelectorAll("span").length >= 4);
  });
  await page.evaluate(() => window.scrollTo(0, 0));
}

function readCard() {
  return page.evaluate(({ legal, router }) => {
    const card = document.querySelector("[data-plan-card]");
    const bar = card?.querySelector("[aria-live='off']")?.parentElement;
    const clock = card?.querySelector("[aria-live='off']");
    const button = card?.querySelector('a[href*="whatsapp.com"], a[href*="wa.me"]');
    const details = card?.querySelector("details");
    const chips = [...(card?.querySelectorAll("ul.mb-2 > li") ?? [])].map((li) => li.textContent.trim());
    const cells = [...(clock?.children ?? [])].map((node) => {
      const rect = node.getBoundingClientRect();
      return { text: node.textContent.replace(/\s+/g, " ").trim(), top: Math.round(rect.top) };
    });
    const shine = document.querySelector("article.plan-card-shine");
    const foil = shine?.querySelector(".foil");
    const shineStyle = shine ? getComputedStyle(shine) : null;
    const foilStyle = foil ? getComputedStyle(foil) : null;
    const barRect = bar?.getBoundingClientRect();
    const clockRect = clock?.getBoundingClientRect();
    const tops = cells.map((cell) => cell.top);
    return {
      barHeight: barRect ? Math.round(barRect.height) : null,
      barTop: barRect ? Math.round(barRect.top) : null,
      clockText: (clock?.innerText || "").replace(/\s+/g, " ").trim(),
      deadline: (bar?.innerText || "").split("\n")[0]?.trim() ?? "",
      clockWraps: tops.length ? Math.max(...tops) - Math.min(...tops) > 4 : null,
      whatsappBottom: button ? Math.round(button.getBoundingClientRect().bottom) : null,
      chips,
      accordionOpen: details ? details.open : null,
      accordionInDom: Boolean(details && details.innerHTML.includes(legal)),
      routerSentenceInDom: Boolean(details && details.innerHTML.includes(router)),
      badgeText: details?.innerText.includes("超限定快閃優惠") || details?.innerText.includes("齊Quote 推介") || false,
      shineBorder: shineStyle?.borderTopWidth ?? null,
      shineImage: shineStyle?.backgroundImage?.includes("conic-gradient") ?? false,
      foilOpacity: foilStyle ? Number(foilStyle.opacity) : 0,
      cardTop: card ? Math.round(card.getBoundingClientRect().top) : null,
    };
  }, { legal: LEGAL, router: ROUTER });
}

await openPath("/plans?cat=broadband", 390, 844);
const zh = await readCard();
await page.screenshot({ path: new URL("mobile-390-broadband-zh.png", outDir).pathname });

await openPath("/plans?cat=broadband&lang=en", 390, 844);
const en = await readCard();
await page.screenshot({ path: new URL("mobile-390-broadband-en.png", outDir).pathname });

await openPath("/plans?cat=broadband", 390, 844);
const summary = await page.locator("[data-plan-card] summary").first().boundingBox();
if (summary) await page.mouse.click(summary.x + 24, summary.y + summary.height / 2);
await page.waitForFunction(() => document.querySelector("[data-plan-card] details")?.open === true);
await page.evaluate(() => document.querySelector("[data-plan-card] details")?.scrollIntoView({ block: "start" }));
const opened = await page.evaluate((router) => {
  const details = document.querySelector("[data-plan-card] details");
  const text = details?.innerText || "";
  return {
    open: details?.open === true,
    hasFlashBadge: text.includes("超限定快閃優惠"),
    hasPickBadge: text.includes("齊Quote 推介"),
    hasLatestBadge: text.includes("最新優惠"),
    hasRouterSentence: text.includes(router),
    accordionInDom: Boolean(details && details.innerHTML.includes(router)),
  };
}, ROUTER);
await page.screenshot({ path: new URL("mobile-390-broadband-details.png", outDir).pathname });

await openPath("/plans?cat=broadband", 1440, 900);
await page.evaluate(() => document.querySelector("#plan-list")?.scrollIntoView({ block: "start" }));
const desktop = await page.evaluate(() => {
  const cards = [...document.querySelectorAll("#plan-list [data-plan-card]")].slice(0, 3);
  const buttons = cards.map((card) => {
    const node = card.querySelector('a[href*="whatsapp.com"], a[href*="wa.me"]');
    return node ? Math.round(node.getBoundingClientRect().top) : null;
  });
  const heights = cards.map((card) => Math.round(card.getBoundingClientRect().height));
  const shine = cards.filter((card) => card.classList.contains("plan-card-shine"));
  const first = shine[0];
  const style = first ? getComputedStyle(first) : null;
  const foil = first?.querySelector(".foil");
  return {
    buttonTops: buttons,
    aligned: buttons.every((value) => value != null && Math.abs(value - buttons[0]) < 3),
    heights,
    shineCount: shine.length,
    border: style?.borderTopWidth ?? null,
    conic: style?.backgroundImage?.includes("conic-gradient") ?? false,
    foilOpacity: foil ? Number(getComputedStyle(foil).opacity) : 0,
  };
});
await page.screenshot({ path: new URL("desktop-1440-broadband.png", outDir).pathname });

const report = { measuredAt: new Date().toISOString(), zh, en, opened, desktop };
await writeFile(new URL("measurements.json", outDir), JSON.stringify(report, null, 2));
await writeFile(
  new URL("measurements.md", outDir),
  [
    "# t628u measurements",
    "",
    "390×844 Chinese `/plans?cat=broadband`",
    "",
    `- Bar height: ${zh.barHeight}px`,
    `- Clock: ${zh.clockText}`,
    `- Clock wraps: ${zh.clockWraps}`,
    `- Deadline line: ${zh.deadline}`,
    `- Chips: ${(zh.chips || []).join(" | ")}`,
    `- WhatsApp bottom Y: ${zh.whatsappBottom}`,
    `- First card top: ${zh.cardTop}`,
    `- Shine border / conic / foil opacity: ${zh.shineBorder} / ${zh.shineImage} / ${zh.foilOpacity}`,
    `- Accordion in DOM while collapsed: ${zh.accordionInDom}`,
    `- Router sentence in initial DOM: ${zh.routerSentenceInDom}`,
    "",
    "390×844 English",
    "",
    `- Bar height: ${en.barHeight}px`,
    `- Clock: ${en.clockText}`,
    `- Clock wraps: ${en.clockWraps}`,
    `- Deadline line: ${en.deadline}`,
    `- WhatsApp bottom Y: ${en.whatsappBottom}`,
    "",
    "Details expanded",
    "",
    `- Open: ${opened.open}`,
    `- Old flash badge: ${opened.hasFlashBadge}`,
    `- Old pick badge: ${opened.hasPickBadge}`,
    `- Old latest badge: ${opened.hasLatestBadge}`,
    `- Full router sentence: ${opened.hasRouterSentence}`,
    "",
    "1440 desktop",
    "",
    `- Button tops: ${(desktop.buttonTops || []).join(", ")} aligned=${desktop.aligned}`,
    `- Card heights: ${(desktop.heights || []).join(", ")}`,
    `- Shine cards in first row: ${desktop.shineCount}`,
    `- Border / conic / foil: ${desktop.border} / ${desktop.conic} / ${desktop.foilOpacity}`,
    "",
  ].join("\n"),
);
await browser.close();
console.log(JSON.stringify(report, null, 2));
