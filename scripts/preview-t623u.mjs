import { mkdir, writeFile } from "node:fs/promises";
import { chromium } from "playwright";

const base = process.env.PREVIEW_ORIGIN ?? "http://127.0.0.1:8080";
const outDir = new URL("../preview-artifacts/t623u/", import.meta.url);
const PLACEHOLDER = "輸入屋苑、大廈或街道查覆蓋…";
const LEGAL = "以上月費及優惠為市場參考資料，實際價格、覆蓋、合約期及安裝安排，一律以電訊商確認為準";
const LONG_PERK = "首次辦理寬頻搬遷服務";

await mkdir(outDir, { recursive: true });
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 });
await page.addInitScript(() => {
  localStorage.setItem("chaiquote-tour-done", "1");
  localStorage.setItem("chaiquote-compare", "[]");
});

async function openPlans(path) {
  await page.goto(`${base}${path}`, { waitUntil: "networkidle" });
  await page.waitForSelector("[data-plan-card]");
  await page.evaluate(() => window.scrollTo(0, 0));
}

await openPlans("/plans?cat=broadband");
const mobile = await page.evaluate((placeholder) => {
  const input = document.querySelector("#plans-estate");
  const card = document.querySelector("[data-plan-card]");
  const chips = [...(card?.querySelectorAll("ul.mb-2 li") ?? [])].map((li) => li.textContent.trim());
  const details = card?.querySelector("details");
  return {
    placeholder: input?.getAttribute("placeholder") ?? "",
    placeholderMatches: input?.getAttribute("placeholder") === placeholder,
    chipLengths: chips.map((text) => text.length),
    longOuterChip: chips.some((text) => text.length > 27),
    accordionCollapsed: details ? details.open === false : null,
    accordionHasLegal: Boolean(details && !details.open && details.innerHTML.includes("以上月費及優惠為市場參考資料")),
  };
}, PLACEHOLDER);
await page.screenshot({ path: new URL("mobile-broadband-placeholder.png", outDir).pathname, fullPage: false });

const summaryBox = await page.locator("[data-plan-card] summary").first().boundingBox();
if (!summaryBox) throw new Error("missing details summary");
await page.mouse.click(summaryBox.x + 48, summaryBox.y + summaryBox.height / 2);
await page.waitForFunction(() => document.querySelector("[data-plan-card] details")?.open === true);
await page.evaluate((legal) => {
  const node = [...document.querySelectorAll("[data-plan-card] details p, [data-plan-card] details li")].find((el) =>
    (el.textContent || "").includes(legal.slice(0, 8)) || (el.textContent || "").length > 27,
  );
  node?.scrollIntoView({ block: "center" });
}, LEGAL);
await page.screenshot({ path: new URL("mobile-broadband-details-long-perk.png", outDir).pathname, fullPage: false });

await page.setViewportSize({ width: 1440, height: 900 });
await openPlans("/plans?cat=broadband");
const cmhk = await page.evaluate((needle) => {
  const cards = [...document.querySelectorAll("[data-plan-card]")];
  const card = cards.find((node) => (node.innerText || "").includes("HK$88") && (node.innerText || "").includes("中國移動"));
  if (!card) return { found: false };
  card.scrollIntoView({ block: "center" });
  const chips = [...card.querySelectorAll("ul.mb-2 li")].map((li) => li.textContent.trim());
  const details = card.querySelector("details");
  return {
    found: true,
    chips,
    longOuterChip: chips.some((text) => text.length > 27 || text.includes(needle)),
    accordionHasLongPerk: Boolean(details && details.innerHTML.includes(needle)),
    accordionCollapsed: details ? details.open === false : null,
  };
}, LONG_PERK);
await page.screenshot({ path: new URL("desktop-broadband-cmhk88.png", outDir).pathname, fullPage: false });

const report = {
  measuredAt: new Date().toISOString(),
  placeholder: PLACEHOLDER,
  mobile,
  cmhk,
};
await writeFile(new URL("measurements.json", outDir), JSON.stringify(report, null, 2));
await browser.close();
console.log(JSON.stringify(report, null, 2));
