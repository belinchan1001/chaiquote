import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

import { cardSpecLines, isRouterPerk, selectFaceChips } from "./face-chips.ts";
import { PLANS, hasOnSiteTest } from "./plans.ts";

const here = dirname(fileURLToPath(import.meta.url));

describe("3HK on-site test badge", () => {
  it("labels every 3HK 5G home plan and no other carrier", () => {
    const badges = readFileSync(join(here, "../components/plan-badges.tsx"), "utf8");
    assert.match(badges, /hasOnSiteTest\(plan\)/);
    assert.match(badges, /專人上門測試/);
    assert.match(badges, /On-site test/);
    assert.match(badges, /bg-\[#E7F4F1\]/);
    for (const plan of PLANS) {
      assert.equal(hasOnSiteTest(plan), plan.providerId === "three" && plan.category === "home5g", plan.id);
    }
  });
});

describe("plan card corner brand", () => {
  it("locks option ①: LogoMark + 齊Quote corner only, no foil/fee/motion changes", () => {
    const card = readFileSync(join(here, "../components/plan-card.tsx"), "utf8");
    const css = readFileSync(join(here, "../styles.css"), "utf8");

    assert.match(card, /aria-hidden="true"/);
    assert.match(card, /<article[\s\S]*"relative /);
    assert.doesNotMatch(card, /border-l-4|CARRIER_EDGE|border-l-\[#0077C8\]|border-l-\[#7050D0\]/);
    assert.match(card, /<ul className="mt-3 mb-2 flex flex-wrap gap-1\.5">/);
    assert.match(card, /<li key=\{chip\.key\}/);
    assert.match(card, /<details className="group">/);
    assert.doesNotMatch(card, /\{isOpen &&/);
    assert.match(card, /formatFee\(plan\.monthlyFee\)/);
    assert.match(card, /t\("perMonth", \{ n: plan\.contractMonths \}\)/);
    assert.match(card, /<ProviderLogo id=\{plan\.providerId\} size="sm" priority=\{imagePriority\}/);
    assert.doesNotMatch(card, /<PlanBadges/);
    assert.doesNotMatch(card, /超限定快閃優惠|👍 齊Quote|最新優惠/);
    assert.match(card, /<PlanShareButton/);
    assert.match(card, /分享呢個計劃/);
    assert.match(card, /<QuoteLink plan=\{plan\}/);
    assert.match(card, /toggleCompare\(plan\.id\)/);
    assert.match(card, /\{t\("referencePrice"\)\}/);
    assert.match(card, /<details[\s\S]*\{t\("referencePrice"\)\}[\s\S]*<\/details>/);
    assert.doesNotMatch(
      card,
      /formatFee\(plan\.monthlyFee\)[\s\S]{0,200}(plan-card-shine|className="foil"|LogoMark)/,
    );
    assert.match(card, /plan\.category === "business"/);
    assert.match(
      card,
      /CertifiedStaffNote[\s\S]*plan\.category === "business"[\s\S]*t\("businessDisclaimer"\)[\s\S]*\{t\("referencePrice"\)\}/,
    );
    assert.doesNotMatch(card, /CertifiedStaffNote[\s\S]{0,120}businessDisclaimer/);

    assert.match(card, /<article[\s\S]*plan\.quotePick && "plan-card-shine"/);
    assert.match(card, /plan\.quotePick \? <span className="foil" aria-hidden="true" \/> : null/);
    assert.match(card, /registerFoilCard/);
    assert.equal([...card.matchAll(/className="foil"/g)].length, 1);
    assert.doesNotMatch(card, /watermark|brand-foil|plan-card-watermark|foil-mark|face-watermark/i);
    assert.doesNotMatch(card, /is-foil-sweep|playFoilSweep/);

    assert.match(css, /\.plan-card-shine > \.foil\s*\{/);
    assert.match(css, /\.plan-card-shine > \*\s*\{[\s\S]*z-index:\s*1/);
    assert.match(css, /\.plan-card-shine > \.foil\s*\{[\s\S]*z-index:\s*0/);
    assert.match(css, /border:\s*3px solid transparent/);
    assert.doesNotMatch(css, /plan-card-brand|plan-card-watermark|face-watermark/);
    assert.match(
      css,
      /prefers-reduced-motion:\s*reduce[\s\S]*\.plan-card-shine > \.foil[\s\S]*opacity:\s*0\.1/,
    );
    assert.match(
      css,
      /prefers-reduced-motion:\s*reduce[\s\S]*\.plan-card-shine > \.foil[\s\S]*animation:\s*none/,
    );
    assert.match(
      css,
      /prefers-reduced-motion:\s*reduce[\s\S]*\.plan-card-shine[\s\S]*animation:\s*none/,
    );
    assert.doesNotMatch(css, /prefers-reduced-motion[\s\S]{0,400}LogoMark|plan-card-brand/);
  });

  it("adds 設為我而家用緊 under the existing quote actions", () => {
    const source = readFileSync(join(here, "../components/plan-card.tsx"), "utf8");
    assert.match(source, /設為我而家用緊[\s\S]*<details[\s\S]*\{t\("referencePrice"\)\}[\s\S]*WhatsApp 問呢個計劃/);
    assert.doesNotMatch(source, /\{isOpen &&/);
    assert.match(source, /to="\/spend"[\s\S]*search=\{\{ usePlan: plan\.id \}\}/);
    assert.match(source, /<QuoteLink plan=\{plan\}/);
    assert.doesNotMatch(source, /靜態預覽/);
    assert.match(source, /limitDisplayLines\(tx\(plan\.limits \?\? ""\)\)/);
    assert.doesNotMatch(source, /split\(\/\(\?<=。\)\/\)/);
  });

  it("keeps router and fee chips on the card face and the full sentence in details", () => {
    const checked: string[] = [];
    for (const plan of PLANS) {
      if (plan.category !== "broadband" && plan.category !== "home5g" && plan.category !== "mobile") continue;
      const lines = cardSpecLines(plan);
      const { face, more } = selectFaceChips(lines, "zh", (line) => line);
      assert.ok(face.length <= 4, plan.id);
      for (const chip of face) {
        assert.ok(chip.label.length <= 24, `${plan.id} ${chip.label}`);
        assert.notEqual(chip.rank, 5, plan.id);
      }
      const router = lines.find((line) => isRouterPerk(line));
      if (router) {
        checked.push(plan.id);
        assert.ok(
          face.some((chip) => chip.rank === 3),
          `${plan.id} missing router chip`,
        );
        const chip = face.find((item) => item.key === router.trim());
        if (chip && chip.label !== router.trim()) assert.ok(more.includes(router), plan.id);
      }
      for (const line of more) assert.ok(lines.includes(line), plan.id);
    }
    assert.ok(checked.length > 0);

    const hkbn = PLANS.find((plan) => plan.id === "hkbn-ftth-1000-36m-98-sep30");
    assert.ok(hkbn);
    const hkbnChips = selectFaceChips(cardSpecLines(hkbn), "zh", (line) => line);
    assert.ok(hkbnChips.face.some((chip) => chip.label === "送 Wi-Fi 7 路由器 (BE220)"));
    assert.ok(hkbnChips.more.some((line) => line.includes("免費送 36 個月 Wi-Fi 7 TP-Link Archer BE220 路由器")));
    assert.equal(hkbnChips.face.some((chip) => /SAFE|防毒/.test(chip.label)), false);

    const cmhk = PLANS.find((plan) => plan.providerId === "cmhk" && plan.category === "broadband" && plan.monthlyFee === 88);
    assert.ok(cmhk);
    const cmhkChips = selectFaceChips(cardSpecLines(cmhk), "zh", (line) => line);
    assert.ok(cmhkChips.face.some((chip) => chip.label === "豁免同網搬遷費"));
    assert.ok(cmhkChips.more.some((line) => line.includes("首次辦理寬頻搬遷服務")));
  });
});
