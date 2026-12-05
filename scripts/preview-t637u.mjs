import { mkdir, writeFile } from "node:fs/promises";
import { chromium } from "playwright";

const base = process.env.PREVIEW_ORIGIN ?? "http://127.0.0.1:8080";
const outDir = "/workspace/plans-ui-refactor-2026-12-05/t637u";
await mkdir(outDir, { recursive: true });
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1 });
await page.addInitScript(() => localStorage.setItem("chaiquote-tour-done", "1"));

async function shot(name) {
  await page.screenshot({ path: `${outDir}/${name}` });
}

await page.goto(`${base}/`, { waitUntil: "networkidle" });
await page.locator("[data-service='broadband']").click();
await page.waitForFunction(() => document.querySelector("[role=dialog]")?.innerText.includes("光纖寬頻"));
const homeFibre = await page.evaluate(() => {
  const dialog = document.querySelector("[data-filter-sheet] [role='dialog']");
  const header = dialog?.querySelector("#filter-sheet-title")?.parentElement?.parentElement;
  const gaming = [...dialog.querySelectorAll("button")].find((node) => /電競神線/.test(node.textContent || ""));
  const footer = [...dialog.querySelectorAll("button")].find((node) => /睇轉台優惠|重設/.test(node.textContent || ""));
  const confirm = [...dialog.querySelectorAll("button")].find((node) => /睇轉台優惠/.test(node.textContent || ""));
  return {
    title: document.querySelector("#filter-sheet-title")?.textContent?.trim(),
    headerBorder: header ? getComputedStyle(header).borderBottomWidth : null,
    drag: Boolean(dialog?.querySelector(".md\\:hidden, .h-1.w-10")),
    text: (dialog?.innerText || "").replace(/\s+/g, " ").slice(0, 500),
    gamingClass: gaming?.className ?? "",
    confirm: (confirm?.textContent || "").trim(),
    footerTop: footer ? Math.round(footer.getBoundingClientRect().top) : null,
    hasHkt: /網上行 \(HKT\)|中國移動 \(CMHK\)/.test(dialog?.innerText || ""),
    bareHgcTarget: /HGC(?! 環電)/.test(dialog?.innerText || ""),
  };
});
await shot("home-390-broadband-filter-zh.png");
await page.keyboard.press("Escape");
await page.locator("[data-service='mobile']").click();
await page.waitForFunction(() => document.querySelector("[role=dialog]")?.innerText.includes("手機月費"));
await shot("home-390-mobile-or-home5g-filter-zh.png");
await page.keyboard.press("Escape");

await page.locator("[data-service='broadband']").click();
await page.waitForFunction(() => document.querySelector("[role=dialog]")?.innerText.includes("光纖寬頻"));
await page.locator("[data-chip='current-hkbn']").click();
await page.getByRole("button", { name: "睇轉台優惠", exact: true }).click();
await page.waitForURL(/\/plans/);
const jumped = page.url();

await page.setViewportSize({ width: 1440, height: 900 });
await page.goto(`${base}/plans?cat=broadband`, { waitUntil: "networkidle" });
await page.locator("[data-open-filters]").click();
await page.waitForFunction(() => document.querySelector("[role=dialog]")?.innerText.includes("篩選條件"));
const plansDesktop = await page.evaluate(() => {
  const text = document.querySelector("[data-filter-sheet]")?.innerText || "";
  return { hasSearch: /搜計劃/.test(text), duplicateOptional: /選填\s+選填|Optional\s+Optional/.test(text.replace(/\s+/g, " ")) };
});
await shot("plans-1440-broadband-filter.png");

await page.setViewportSize({ width: 390, height: 844 });
await page.goto(`${base}/plans?cat=broadband&lang=en&exclude=hkbn`, { waitUntil: "networkidle" });
await page.waitForFunction(() => /fibre|home phone/i.test(document.querySelector("[data-plan-card] h3")?.innerText || ""));
await page.evaluate(() => window.scrollTo(0, 0));
const plansEn = await page.evaluate(() => {
  const chips = [...document.querySelectorAll("[data-scenario-chips] a")].map((node) => {
    const rect = node.getBoundingClientRect();
    return { text: (node.textContent || "").trim(), top: Math.round(rect.top) };
  });
  const card = document.querySelector("[data-plan-card]");
  return {
    chips,
    tops: [...new Set(chips.map((chip) => chip.top))],
    name: (card?.querySelector("h3")?.innerText || "").replace(/\s+/g, " ").trim(),
    shine: card?.classList.contains("plan-card-shine") ?? false,
  };
});
await shot("plans-390-broadband-en-hide-hkbn.png");

const report = { homeFibre, jumped, plansDesktop, plansEn };
await writeFile(`${outDir}/measurements.json`, JSON.stringify(report, null, 2));
await writeFile(
  `${outDir}/measurements.md`,
  [
    "# t637u",
    "",
    `- Homepage fibre title: ${homeFibre.title}`,
    `- Header border: ${homeFibre.headerBorder}`,
    `- CTA: ${homeFibre.confirm}`,
    `- Mixed HKT label: ${homeFibre.hasHkt}`,
    `- Jump URL: ${jumped}`,
    `- Plans desktop leftover search: ${plansDesktop.hasSearch}`,
    `- English chip tops: ${plansEn.tops.join(", ")}`,
    `- English chips: ${plansEn.chips.map((chip) => chip.text).join(" | ")}`,
    `- First card after Hide HKBN: ${plansEn.name} shine=${plansEn.shine}`,
    "",
  ].join("\n"),
);
await browser.close();
console.log(JSON.stringify(report, null, 2));
