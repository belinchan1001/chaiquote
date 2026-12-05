import { mkdir, writeFile } from "node:fs/promises";
import { chromium } from "playwright";

const base = process.env.PREVIEW_ORIGIN ?? "http://127.0.0.1:8080";
const outDir = new URL("../preview-artifacts/t633u/", import.meta.url);
await mkdir(outDir, { recursive: true });
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1 });
await page.addInitScript(() => localStorage.setItem("chaiquote-tour-done", "1"));

async function openPlans(path) {
  await page.goto(`${base}${path}`, { waitUntil: "networkidle" });
  await page.waitForSelector("[data-plan-card]");
  await page.evaluate(() => window.scrollTo(0, 0));
}

async function openSheet() {
  await page.locator("[data-open-filters]").click();
  await page.locator("[data-filter-sheet] [role='dialog']").waitFor();
}

function sheetFacts() {
  return page.evaluate(() => {
    const sheet = document.querySelector("[data-filter-sheet] [role='dialog']");
    const fab = document.querySelector(".guide-fab");
    const confirm = [...document.querySelectorAll("[data-filter-sheet] button")].find((node) => /^(睇 |Show |無符合|No matching)/.test((node.textContent || "").trim()));
    const footer = confirm?.parentElement;
    const expiry = [...document.querySelectorAll("[data-filter-sheet] button")].filter((node) => /Within 1 mo|2–3 months|4–6 months|6\+ mos|1個月內|2–3個月|4–6個月|半年以上/.test(node.textContent || ""));
    const gaming = [...document.querySelectorAll("[data-filter-sheet] button")].find((node) => /電競神線|Gaming line/.test(node.textContent || ""));
    const sheetRect = sheet?.getBoundingClientRect();
    const confirmRect = confirm?.getBoundingClientRect();
    const fabRect = fab?.getBoundingClientRect();
    const overlap = Boolean(
      confirmRect && fabRect && fabRect.bottom > confirmRect.top && fabRect.top < confirmRect.bottom && fabRect.right > confirmRect.left && fabRect.left < confirmRect.right,
    );
    return {
      title: document.querySelector("#filter-sheet-title")?.textContent?.trim() ?? "",
      text: (sheet?.innerText || "").replace(/\s+/g, " ").slice(0, 700),
      height: sheetRect ? Math.round(sheetRect.height) : null,
      top: sheetRect ? Math.round(sheetRect.top) : null,
      sheetZ: sheet ? getComputedStyle(sheet.parentElement).zIndex : null,
      backdropZ: getComputedStyle(document.querySelector("[data-filter-sheet] > div")).zIndex,
      fabZ: fab ? getComputedStyle(fab).zIndex : null,
      bodyOverflow: document.body.style.overflow,
      confirm: (confirm?.textContent || "").trim(),
      footerTop: footer ? Math.round(footer.getBoundingClientRect().top) : null,
      expiry: expiry.map((node) => {
        const rect = node.getBoundingClientRect();
        return { text: (node.textContent || "").trim(), top: Math.round(rect.top), bottom: Math.round(rect.bottom), height: Math.round(rect.height) };
      }),
      overlap,
      gamingClass: gaming?.className ?? "",
      hasSort: /點排|月費由低至高/.test(sheet?.innerText || ""),
      hasAddressHint: /輸入兩個字|Suggestions appear/.test(sheet?.innerText || ""),
      hasAi: /測試版|Beta/.test(sheet?.innerText || ""),
    };
  });
}

await openPlans("/plans?cat=broadband");
await page.waitForFunction(() => document.querySelector("[data-plan-card] [aria-live='off'] span"));
const flash = await page.evaluate(() => {
  const card = document.querySelector("[data-plan-card]");
  const style = card ? getComputedStyle(card) : null;
  return {
    name: (card?.querySelector("h3")?.innerText || "").replace(/\s+/g, " ").trim(),
    shine: card?.classList.contains("plan-card-shine") ?? false,
    foil: Boolean(card?.querySelector(".foil")),
    border: style?.borderTopWidth ?? null,
    clock: Boolean(card?.querySelector("[aria-live='off']")),
  };
});
await page.screenshot({ path: new URL("mobile-390-broadband-flash.png", outDir).pathname });
await openSheet();
const zh = await sheetFacts();
await page.screenshot({ path: new URL("mobile-390-broadband-filter-zh.png", outDir).pathname });
await page.keyboard.press("Escape");
await page.waitForFunction(() => !document.querySelector("[data-filter-sheet] [role='dialog']"));
const afterEsc = await page.evaluate(() => document.body.style.overflow);

await openSheet();
const box = await page.locator("[data-filter-sheet] > div").first().boundingBox();
if (box) await page.mouse.click(box.x + 20, box.y + 20);
await page.waitForFunction(() => !document.querySelector("[data-filter-sheet] [role='dialog']"));
const afterBackdrop = await page.evaluate(() => document.body.style.overflow);

await openPlans("/plans?cat=mobile");
await openSheet();
const mobile = await sheetFacts();
await page.screenshot({ path: new URL("mobile-390-mobile-filter-zh.png", outDir).pathname });
await page.keyboard.press("Escape");

await openPlans("/plans?cat=broadband&lang=en");
await page.locator("[data-open-filters]").click();
  await page.locator("[data-filter-sheet] [role='dialog']").waitFor();
const en = await sheetFacts();
await page.screenshot({ path: new URL("mobile-390-broadband-filter-en.png", outDir).pathname });
await page.keyboard.press("Escape");
await page.waitForFunction(() => !document.querySelector("[data-filter-sheet] [role='dialog']"));
await page.goto(`${base}/plans?cat=broadband&lang=en&exclude=hkbn`, { waitUntil: "networkidle" });
await page.waitForFunction(() => /fibre|Fiber|broadband/i.test(document.querySelector("[data-plan-card] h3")?.innerText || ""));
await page.evaluate(() => window.scrollTo(0, 0));
const h1 = await page.locator("h1").innerText();
const plain = await page.evaluate(() => {
  const card = document.querySelector("[data-plan-card]");
  return {
    name: (card?.querySelector("h3")?.innerText || "").replace(/\s+/g, " ").trim(),
    shine: card?.classList.contains("plan-card-shine") ?? false,
    foil: Boolean(card?.querySelector(".foil")),
    clock: Boolean(card?.querySelector("[aria-live='off']")),
  };
});
await page.screenshot({ path: new URL("mobile-390-broadband-en-toolbar.png", outDir).pathname });
const toolbar = await page.evaluate(() => {
  const button = [...document.querySelectorAll("button")].find((node) => /Filters/.test(node.textContent || ""));
  const style = button ? getComputedStyle(button) : null;
  return { label: (button?.textContent || "").trim(), color: style?.color ?? "", background: style?.backgroundColor ?? "", h1: document.querySelector("h1")?.innerText ?? "" };
});

await page.setViewportSize({ width: 1440, height: 900 });
await openPlans("/plans?cat=broadband");
await openSheet();
const desktop = await sheetFacts();
await page.screenshot({ path: new URL("desktop-1440-broadband-filter.png", outDir).pathname });

const report = { zh, afterEsc, afterBackdrop, mobile, en, h1, toolbar, plain, flash, desktop };
await writeFile(new URL("measurements.json", outDir), JSON.stringify(report, null, 2));
await writeFile(
  new URL("measurements.md", outDir),
  [
    "# t633u measurements",
    "",
    "Chinese fibre sheet, 390×844",
    "",
    `- Title: ${zh.title}`,
    `- Sheet height: ${zh.height}px, top Y: ${zh.top}`,
    `- Backdrop z-index: ${zh.backdropZ}`,
    `- Sheet layer z-index: ${zh.sheetZ}`,
    `- WhatsApp z-index: ${zh.fabZ}`,
    `- Body overflow while open: ${zh.bodyOverflow}`,
    `- Confirm: ${zh.confirm}`,
    `- Confirm covered by WhatsApp: ${zh.overlap}`,
    `- Sort dropdown inside sheet: ${zh.hasSort}`,
    `- Address hint inside sheet: ${zh.hasAddressHint}`,
    `- AI banner inside sheet: ${zh.hasAi}`,
    `- After Esc, body overflow: "${afterEsc}"`,
    `- After backdrop click, body overflow: "${afterBackdrop}"`,
    "",
    "Chinese mobile sheet",
    "",
    `- Title: ${mobile.title}`,
    `- Confirm: ${mobile.confirm}`,
    `- Confirm covered: ${mobile.overlap}`,
    "",
    "English fibre",
    "",
    `- Sheet title: ${en.title}`,
    `- Footer top Y: ${en.footerTop}`,
    `- Expiry chips: ${JSON.stringify(en.expiry)}`,
    `- Expiry fully above footer: ${(en.expiry || []).every((chip) => chip.bottom <= en.footerTop)}`,
    `- First flash card: ${JSON.stringify(flash)}`,
    `- First card after Hide HKBN: ${JSON.stringify(plain)}`,
    `- H1 after close: ${toolbar.h1}`,
    `- Toolbar: ${toolbar.label} background ${toolbar.background}`,
    "",
    "Desktop 1440",
    "",
    `- Sheet height: ${desktop.height}px, top Y: ${desktop.top}`,
    `- Confirm: ${desktop.confirm}`,
    "",
  ].join("\n"),
);
await browser.close();
console.log(JSON.stringify(report, null, 2));
