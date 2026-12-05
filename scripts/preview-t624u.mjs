import { mkdir, writeFile } from "node:fs/promises";
import { chromium } from "playwright";

const base = process.env.PREVIEW_ORIGIN ?? "http://127.0.0.1:8080";
const outDir = new URL("../preview-artifacts/t624u/", import.meta.url);

await mkdir(outDir, { recursive: true });
const browser = await chromium.launch();

async function shoot(width, height, file) {
  const page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: 2 });
  await page.addInitScript(() => localStorage.setItem("chaiquote-tour-done", "1"));
  await page.goto(`${base}/plans?cat=mobile`, { waitUntil: "networkidle" });
  await page.waitForSelector("[data-plan-card]");
  const found = await page.evaluate(() => {
    const cards = [...document.querySelectorAll("[data-plan-card]")];
    const three = cards.find((card) => (card.innerText || "").includes("3香港"));
    if (!three) return { found: false };
    three.scrollIntoView({ block: "center" });
    const style = getComputedStyle(three);
    const neighbor = cards.find((card) => card !== three && !(card.innerText || "").includes("3香港"));
    return {
      found: true,
      name: (three.innerText || "").split("\n").slice(0, 6).join(" | "),
      borderTopColor: style.borderTopColor,
      borderLeftColor: style.borderLeftColor,
      borderTopWidth: style.borderTopWidth,
      borderLeftWidth: style.borderLeftWidth,
      background: style.backgroundColor,
      neighbor: neighbor ? (neighbor.innerText || "").split("\n").find((line) => line.includes("HK$") || line.length > 1) : null,
      neighborLeft: neighbor ? getComputedStyle(neighbor).borderLeftColor : null,
    };
  });
  await page.screenshot({ path: new URL(file, outDir).pathname, fullPage: false });
  await page.close();
  return found;
}

const mobile = await shoot(390, 844, "mobile-390-3hk-border.png");
const desktop = await shoot(1440, 900, "desktop-1440-3hk-border.png");
const report = {
  accent: "#7050D0",
  outline: "#D4C8F8",
  token: "CARRIER_EDGE.three in src/components/plan-card.tsx",
  mobile,
  desktop,
};
await writeFile(new URL("measurements.json", outDir), JSON.stringify(report, null, 2));
await browser.close();
console.log(JSON.stringify(report, null, 2));
