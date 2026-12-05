import { mkdir, writeFile } from "node:fs/promises";
import { chromium } from "playwright";

const base = process.env.PREVIEW_ORIGIN ?? "http://127.0.0.1:8080";
const outDir = new URL("../preview-artifacts/t629u/", import.meta.url);
await mkdir(outDir, { recursive: true });
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1 });
await page.addInitScript(() => localStorage.setItem("chaiquote-tour-done", "1"));

async function openPath(path) {
  await page.goto(`${base}${path}`, { waitUntil: "networkidle" });
  await page.waitForSelector("[data-plan-card]");
  await page.evaluate(() => window.scrollTo(0, 0));
}

async function waitForBroadbandCopy(english) {
  await page.waitForFunction((isEnglish) => {
    const clock = document.querySelector("[aria-live='off']");
    const title = document.querySelector("[data-plan-card] h3")?.innerText || "";
    if (!clock || clock.querySelectorAll("span").length < 4) return false;
    return isEnglish ? /flash offer/i.test(title) : /限時快閃/.test(title);
  }, english);
}

function headerFacts() {
  return page.evaluate(() => {
    const h1 = document.querySelector("h1");
    const input = document.querySelector("#plans-estate");
    const chips = [...document.querySelectorAll("[data-scenario-chips] a, [data-scenario-chips] [aria-current]")];
    const chipNodes = [...document.querySelectorAll("[data-scenario-chips] a")];
    const village = chipNodes.find((node) => /Village|村屋/.test(node.textContent || ""));
    const button = document.querySelector("[data-plan-card] a[href*='whatsapp.com'], [data-plan-card] a[href*='wa.me']");
    const cs = input ? getComputedStyle(input) : null;
    let placeholderFits = null;
    if (input && cs) {
      const canvas = document.createElement("canvas");
      const ctx = canvas.getContext("2d");
      ctx.font = `${cs.fontWeight} ${getComputedStyle(input, "::placeholder").fontSize || cs.fontSize} ${cs.fontFamily}`;
      const width = ctx.measureText(input.placeholder).width;
      const available = input.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
      placeholderFits = { text: input.placeholder, textWidth: Math.round(width), available: Math.round(available), fits: width <= available + 1 };
    }
    const vr = village?.getBoundingClientRect();
    const hr = h1?.getBoundingClientRect();
    return {
      h1: (h1?.innerText || "").replace(/\s+/g, " ").trim(),
      h1Height: hr ? Math.round(hr.height) : null,
      h1Bottom: hr ? Math.round(hr.bottom) : null,
      h1Clipped: h1 ? h1.scrollWidth > h1.clientWidth + 1 : null,
      placeholderFits,
      village: village ? (village.textContent || "").trim() : null,
      villageRight: vr ? Math.round(vr.right) : null,
      villageFullyVisible: vr ? vr.left >= 0 && vr.right <= 390 && vr.top >= 0 && vr.bottom <= 844 : null,
      chipBottoms: chipNodes.slice(0, 8).map((node) => ({
        text: (node.textContent || "").trim(),
        bottom: Math.round(node.getBoundingClientRect().bottom),
      })),
      whatsappBottom: button ? Math.round(button.getBoundingClientRect().bottom) : null,
      cardTop: Math.round(document.querySelector("[data-plan-card]")?.getBoundingClientRect().top ?? 0),
    };
  });
}

await openPath("/plans?cat=broadband&lang=en");
await waitForBroadbandCopy(true);
const en = await headerFacts();
await page.screenshot({ path: new URL("mobile-390-broadband-en.png", outDir).pathname });

await openPath("/plans?cat=broadband");
await waitForBroadbandCopy(false);
const zh = await headerFacts();
await page.screenshot({ path: new URL("mobile-390-broadband-zh.png", outDir).pathname });

await openPath("/plans?cat=mobile");
await page.evaluate(() => window.scrollTo(0, 0));
const mobile = await page.evaluate(() => {
  return [...document.querySelectorAll("[data-plan-card]")].map((card) => ({
    name: (card.querySelector("h3")?.innerText || "").replace(/\s+/g, " ").trim(),
    fee: (card.innerText.match(/HK\$\s*\d+(?:\.\d+)?/) || [""])[0],
    hasStaleDate: card.innerText.includes("2026/09/30") || card.innerText.includes("2026-09-30"),
    chips: [...card.querySelectorAll("ul.mb-2 > li")].map((li) => li.textContent.trim()),
  }));
});
for (const [file, name] of [
  ["mobile-390-cmhk-21m-38.png", "21Mbps 3+3GB"],
  ["mobile-390-cmhk-42m-38.png", "42Mbps 3GB"],
]) {
  const card = page.locator("[data-plan-card]").filter({ hasText: name }).first();
  await card.scrollIntoViewIfNeeded();
  await page.screenshot({ path: new URL(file, outDir).pathname });
}

const report = { measuredAt: new Date().toISOString(), en, zh, mobile };
await writeFile(new URL("measurements.json", outDir), JSON.stringify(report, null, 2));
await writeFile(
  new URL("measurements.md", outDir),
  [
    "# t629u measurements",
    "",
    "390×844 English `/plans?cat=broadband&lang=en`",
    "",
    `- H1: ${en.h1}`,
    `- H1 height / bottom: ${en.h1Height} / ${en.h1Bottom}`,
    `- H1 clipped: ${en.h1Clipped}`,
    `- Placeholder fits: ${JSON.stringify(en.placeholderFits)}`,
    `- Village chip: ${en.village} right=${en.villageRight} visible=${en.villageFullyVisible}`,
    "",
    "390×844 Chinese `/plans?cat=broadband`",
    "",
    `- H1: ${zh.h1}`,
    `- H1 height: ${zh.h1Height}`,
    `- WhatsApp bottom Y: ${zh.whatsappBottom}`,
    `- First card top: ${zh.cardTop}`,
    `- Village chip visible: ${zh.villageFullyVisible}`,
    "",
    "CMHK HK$38 on `/plans?cat=mobile`",
    "",
    ...mobile.map((card) => `- ${card.name}: stale date ${card.hasStaleDate}; chips ${card.chips.join(" | ") || "(none)"}`),
    "",
  ].join("\n"),
);
await browser.close();
console.log(JSON.stringify(report, null, 2));
