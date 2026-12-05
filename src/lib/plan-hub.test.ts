import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { MESSAGES } from "./messages.ts";
import {
  PLANS_BROADBAND_FAQ,
  PLANS_BROADBAND_QUOTE_NOTE,
  plansBroadbandHero,
  plansBroadbandLead,
  plansBroadbandLeadParts,
  PLANS_LISTING_COPY_DATE,
  SITE,
} from "./site.ts";
import { categoryJsonLd } from "./seo.ts";
import { formatFee, getPlan } from "./plans.ts";
import { filterPlans } from "./plan-filter.ts";
import {
  BUSINESS_SUMMARY_IDS,
  FIBRE_SUMMARY_IDS,
  HOME5G_SUMMARY_IDS,
  MOBILE_SUMMARY_IDS,
  categoryEntryPlan,
  hubSummaryBullets,
} from "./plan-hub.ts";

const here = dirname(fileURLToPath(import.meta.url));

function fill(template: string, vars: Record<string, string | number>) {
  return template.replace(/\{(\w+)\}/g, (_, key: string) => String(vars[key] ?? `{${key}}`));
}

function assertBulletsCover(text: string) {
  const bullets = hubSummaryBullets(text);
  assert.ok(bullets.length >= 4, text.slice(0, 48));
  let residue = text;
  for (const item of bullets) {
    assert.equal(text.includes(item), true, item);
    residue = residue.replace(item, "");
  }
  assert.equal(residue.replace(/[。；.\s]/g, ""), "");
}

describe("plan category hub", () => {
  it("derives the hero entry fee from the existing catalogue helpers", () => {
    assert.equal(categoryEntryPlan("broadband")?.id, "icable-ftth-1000-36m-58-flash");
    assert.equal(categoryEntryPlan("broadband")?.monthlyFee, 58);
    assert.equal(categoryEntryPlan("broadband", "public")?.monthlyFee, 58);
    assert.equal(categoryEntryPlan("broadband", "village")?.id, "cmhk-ftth-1000-village-24m-218");
    assert.equal(categoryEntryPlan("broadband", "village")?.monthlyFee, 218);
    assert.equal(categoryEntryPlan("home5g")?.id, "cmhk-home5g-350-48-88");
    assert.equal(categoryEntryPlan("home5g")?.monthlyFee, 88);
    assert.equal(categoryEntryPlan("mobile")?.monthlyFee, 38);
    assert.equal(categoryEntryPlan("business")?.id, "hgc-biz-100-24m-128");
    assert.equal(categoryEntryPlan("business")?.monthlyFee, 128);
  });

  it("keeps broadband, 5G home, mobile, and business facts as crawlable bullets", () => {
    const fibre58 = getPlan(FIBRE_SUMMARY_IDS[0]);
    const fibre75 = getPlan(FIBRE_SUMMARY_IDS[1]);
    const fibre98 = getPlan(FIBRE_SUMMARY_IDS[2]);
    const fibre218 = getPlan(FIBRE_SUMMARY_IDS[3]);
    assert.ok(fibre58 && fibre75 && fibre98 && fibre218);
    const fibre = fill(MESSAGES.zh.broadbandHubSummary, {
      date: SITE.updated,
      name: SITE.name,
      n: filterPlans({ cat: "broadband" }).length,
      fee58: formatFee(fibre58.monthlyFee),
      months58: fibre58.contractMonths,
      fee75: formatFee(fibre75.monthlyFee),
      months75: fibre75.contractMonths,
      fee98: formatFee(fibre98.monthlyFee),
      months98: fibre98.contractMonths,
      fee218: formatFee(fibre218.monthlyFee),
    });
    assertBulletsCover(fibre);
    assert.match(fibre, /唔好用私樓價估。$/);
    assert.doesNotMatch(fibre, /月費、覆蓋、安裝以電訊商確認為準/);
    assert.doesNotMatch(fibre, /無收取電訊商佣金或廣告費/);
    assert.match(fibre, /須 2026-09-22 至 2026-12-15 成功登記/);
    assert.doesNotMatch(fibre, /成功預約安裝|2026-11-30/);
    assert.match(MESSAGES.en.broadbandHubSummary, /must register successfully from 2026-09-22 to 2026-12-15/);
    assert.doesNotMatch(MESSAGES.en.broadbandHubSummary, /booked successfully|2026-11-30/);

    const home88 = getPlan(HOME5G_SUMMARY_IDS[0]);
    const home98 = getPlan(HOME5G_SUMMARY_IDS[1]);
    const home108 = getPlan(HOME5G_SUMMARY_IDS[2]);
    assert.ok(home88 && home98 && home108);
    assert.equal(filterPlans({ cat: "home5g" }).length, 25);
    assert.equal(home88.monthlyFee, 88);
    assert.equal(home98.monthlyFee, 98);
    assert.equal(home108.monthlyFee, 108);
    assert.equal(home108.freeMonths, 1);
    const home = fill(MESSAGES.zh.home5gHubSummary, {
      date: SITE.updated,
      name: SITE.name,
      n: 16,
      plan88: home88.name,
      fee88: formatFee(home88.monthlyFee),
      months88: home88.contractMonths,
      plan98: home98.name,
      fee98: formatFee(home98.monthlyFee),
      months98: home98.contractMonths,
      plan108: home108.name,
      fee108: formatFee(home108.monthlyFee),
      months108: home108.contractMonths,
      free108: home108.freeMonths,
    });
    assertBulletsCover(home);
    assert.match(home, /免拉線入屋/);
    assert.match(home, /月費同覆蓋以電訊商確認為準。$/);
    assert.doesNotMatch(home, /無收取電訊商佣金或廣告費/);

    const low = getPlan(MOBILE_SUMMARY_IDS[0]);
    const five = getPlan(MOBILE_SUMMARY_IDS[1]);
    assert.ok(low && five);
    assert.equal(filterPlans({ cat: "mobile" }).length, 84);
    assert.equal(low.monthlyFee, 38);
    assert.equal(five.monthlyFee, 78);
    assert.match(low.name, /低用量/);
    assert.match(five.network, /^5G/);
    const mobile = fill(MESSAGES.zh.mobileHubSummary, {
      date: SITE.updated,
      name: SITE.name,
      n: 84,
      lowName: low.name,
      lowFee: formatFee(low.monthlyFee),
      lowMonths: low.contractMonths,
      fiveName: five.name,
      fiveFee: formatFee(five.monthlyFee),
      fiveMonths: five.contractMonths,
    });
    assertBulletsCover(mobile);
    assert.match(mobile, /唔代表 5G 月費/);
    assert.match(mobile, /月費以電訊商確認為準。$/);
    assert.doesNotMatch(mobile, /無收取電訊商佣金或廣告費/);

    const biz1000 = getPlan(BUSINESS_SUMMARY_IDS[0]);
    const biz1000b = getPlan(BUSINESS_SUMMARY_IDS[1]);
    const biz10000 = getPlan(BUSINESS_SUMMARY_IDS[2]);
    assert.ok(biz1000 && biz1000b && biz10000);
    assert.equal(filterPlans({ cat: "business" }).length, 11);
    assert.equal(biz1000.monthlyFee, 248);
    assert.equal(biz1000b.monthlyFee, 268);
    assert.equal(biz10000.monthlyFee, 798);
    assert.equal(biz10000.speedMbps, 10000);
    const business = fill(MESSAGES.zh.businessHubSummary, {
      date: SITE.updated,
      name: SITE.name,
      n: 6,
      provider1000: "香港寬頻",
      name1000: biz1000.name,
      fee1000: formatFee(biz1000.monthlyFee),
      months1000: biz1000.contractMonths,
      provider1000b: "網上行",
      name1000b: biz1000b.name,
      fee1000b: formatFee(biz1000b.monthlyFee),
      months1000b: biz1000b.contractMonths,
      fee10000: formatFee(biz10000.monthlyFee),
      months10000: biz10000.contractMonths,
    });
    assertBulletsCover(business);
    assert.match(business, /HK\$248/);
    assert.match(business, /HK\$798/);
    assert.match(business, /月費、安裝同舖址覆蓋僅供參考，以電訊商確認為準。$/);
    assert.doesNotMatch(business, /無收取電訊商佣金或廣告費/);

    assertBulletsCover(fill(MESSAGES.en.broadbandHubSummary, {
      date: SITE.updated,
      name: SITE.name,
      n: 73,
      fee58: formatFee(fibre58.monthlyFee),
      months58: fibre58.contractMonths,
      fee75: formatFee(fibre75.monthlyFee),
      months75: fibre75.contractMonths,
      fee98: formatFee(fibre98.monthlyFee),
      months98: fibre98.contractMonths,
      fee218: formatFee(fibre218.monthlyFee),
    }));
    for (const key of ["home5gHubSummary", "mobileHubSummary", "businessHubSummary", "planQuoteCta", "feeSummaryTitle", "hubFactsTitle"] as const) {
      assert.equal(typeof MESSAGES.en[key], "string");
      assert.ok(MESSAGES.zh[key].length > 0);
    }
    assert.equal(MESSAGES.zh.planQuoteCta, "索取報價");
    assert.equal(MESSAGES.zh.feeSummaryTitle, "參考月費摘要");
    assert.equal(MESSAGES.zh.hubFactsTitle, "分類說明");
    assert.equal(MESSAGES.en.planQuoteCta, "Request a quote");
    assert.equal(MESSAGES.en.feeSummaryTitle, "Reference fee summary");
    assert.equal(MESSAGES.en.hubFactsTitle, "About this list");
    assert.notEqual(MESSAGES.zh.planQuoteCta, "planQuoteCta");
    assert.notEqual(MESSAGES.zh.feeSummaryTitle, "feeSummaryTitle");
    assert.notEqual(MESSAGES.zh.hubFactsTitle, "hubFactsTitle");
  });

  it("puts search and compact filters above plan cards, and keeps quotes on each card", () => {
    const plans = readFileSync(join(here, "../routes/plans.tsx"), "utf8");
    const card = readFileSync(join(here, "../components/plan-card.tsx"), "utf8");
    const root = readFileSync(join(here, "../routes/__root.tsx"), "utf8");
    const widget = readFileSync(join(here, "../components/whatsapp-widget.tsx"), "utf8");
    const home = readFileSync(join(here, "../routes/index.tsx"), "utf8");
    const at = (needle: string) => {
      const index = plans.indexOf(needle);
      assert.ok(index >= 0, needle);
      return index;
    };
    assert.ok(at("categoryEntryPlan") < at('id="plans-estate"'));
    assert.ok(at('t("fromFee"') < at('id="plans-estate"'));
    assert.ok(at('id="plans-estate"') < at("data-scenario-chips"));
    assert.ok(at("data-scenario-chips") < at('t("planType")'));
    assert.ok(at('t("planType")') < at("<AiFilterEntry"));
    assert.ok(at("<AiFilterEntry") < at("data-plan-more"));
    assert.ok(at("data-plan-more") < at('t("moreFilters")'));
    assert.ok(at('t("moreFilters")') < at('t("intakeCurrentBb")'));
    assert.ok(at('t("intakeCurrentBb")') < at("<IntakeFields"));
    assert.ok(at("<IntakeFields") < at('t("foundPlans"'));
    assert.ok(at('t("foundPlans"') < at("<PlanCard"));
    assert.ok(at("<PlanCard") < at('t("feeSummaryTitle")'));
    assert.ok(at('t("feeSummaryTitle")') < at("hubSummaryBullets(hubText)"));
    assert.match(plans, /<details/);
    assert.match(plans, /<ul className="mt-2 list-disc/);
    assert.match(plans, /t\("home5gHubSummary"/);
    assert.match(plans, /t\("mobileHubSummary"/);
    assert.match(plans, /t\("businessHubSummary"/);
    assert.doesNotMatch(plans, /planQuoteCta|<QuoteLink/);
    assert.doesNotMatch(plans, /leading-relaxed text-muted">\s*\{t\("broadbandHubSummary"/);
    assert.match(card, /<article[\s\S]*plan\.quotePick && "plan-card-shine"/);
    assert.match(card, /<QuoteLink plan=\{plan\}/);
    assert.match(card, /WhatsApp 問呢個計劃/);
    assert.doesNotMatch(card, /feeSummaryTitle|hubSummaryBullets|planQuoteCta/);
    assert.match(root, /<DeferredWhatsApp \/>/);
    assert.match(widget, /fixed right-4/);
    assert.match(widget, /bg-whatsapp/);
    assert.doesNotMatch(home, /planQuoteCta/);
  });

  it("shows one citeable broadband H1 and keeps the plan-card quote path", () => {
    const plans = readFileSync(join(here, "../routes/plans.tsx"), "utf8");
    const card = readFileSync(join(here, "../components/plan-card.tsx"), "utf8");
    const home = readFileSync(join(here, "../routes/index.tsx"), "utf8");
    assert.equal((plans.match(/<h1/g) ?? []).length, 1);
    assert.match(plans, /plansBroadbandHero\(locale, updated\)/);
    assert.match(plans, /broadbandHero \? broadbandHero\.h1 : categoryLabel\(search\.cat\)/);
    assert.match(plans, /<AiFilterEntry/);
    assert.match(card, /<QuoteLink plan=\{plan\}/);
    assert.doesNotMatch(plans, /<QuoteLink/);
    assert.match(card, /WhatsApp 問呢個計劃/);
    assert.doesNotMatch(plans, /WhatsApp 問呢個計劃/);
    assert.match(home, /t\("heroTitle1"\)/);
    assert.doesNotMatch(home, /plansBroadbandHero|PLANS_BROADBAND_H1/);

    const zh = plansBroadbandHero("zh");
    const en = plansBroadbandHero("en");
    assert.equal(zh.h1, "香港光纖寬頻報價比較");
    assert.equal(zh.lead, plansBroadbandLead("zh"));
    assert.match(
      zh.lead,
      /^齊Quote 係獨立寬頻比較站。光纖參考月費按樓類：公居屋約 HK\$58–98、私樓約 HK\$88–109、村屋有指定地址優惠 HK\$218／月（中國移動香港村屋 1000M、24 個月，豁免安裝費原價 HK\$680），唔等於所有村屋都係呢個價；同系列正價為 HK\$378。（資料更新 \d{4}-\d{2}-\d{2}）；唔係全港劃一價，以電訊商確認為準。$/,
    );
    assert.equal(zh.lead.includes(PLANS_LISTING_COPY_DATE.broadband), true);
    assert.doesNotMatch(`${zh.h1}${zh.lead}`, /最平|最抵|最低|全港最平/);
    assert.equal(en.h1, "Compare Hong Kong fibre broadband quotes");
    assert.match(en.lead, /HK\$58–98/);
    assert.match(en.lead, /HK\$88–109/);
    assert.match(en.lead, /HK\$218/);
    assert.match(en.lead, /specified-address promo of HK\$218\/month/);
    assert.match(en.lead, /list price in the same series is HK\$378/);
    assert.match(en.lead, new RegExp(`updated ${PLANS_LISTING_COPY_DATE.broadband}`));
    assert.doesNotMatch(zh.lead, /村屋由 HK\$218 起/);
    assert.doesNotMatch(`${en.h1}${en.lead}`, /cheapest|lowest|best-value|best price/i);
  });

  it("keeps the locked broadband lead in one A1 tray and moves the catalogue from-fee with it", () => {
    const plans = readFileSync(join(here, "../routes/plans.tsx"), "utf8");
    const css = readFileSync(join(here, "../styles.css"), "utf8");
    const home = readFileSync(join(here, "../routes/index.tsx"), "utf8");
    const at = (needle: string) => {
      const index = plans.indexOf(needle);
      assert.ok(index >= 0, needle);
      return index;
    };

    assert.ok(at("broadbandHero.h1") < at('id="plans-estate"'));
    assert.ok(at('id="plans-estate"') < at("<PlanCard"));
    assert.ok(at("<PlanCard") < at('className="lead-band"'));
    assert.ok(at('className="lower-matter"') < at('t("feeSummaryTitle")'));
    const band = plans.slice(at('className="lead-band"'), at('className="lower-matter"'));
    assert.match(band, /className="lead-copy"><PlansLeadCopy lead=\{broadbandHero\.lead\} \/>/);
    assert.match(band, /className="from-fee"[\s\S]*\{catalogueFromFee\}/);
    assert.equal(plans.match(/broadbandHero\.lead/g)?.length, 1);
    assert.doesNotMatch(
      plans.slice(at("broadbandHero.h1"), at('id="plans-estate"')),
      /broadbandHero\.lead/,
    );
    assert.doesNotMatch(band, /display:\s*none|hidden|truncate|line-clamp|<details/);

    const copy = plans.slice(
      plans.indexOf("function PlansLeadCopy"),
      plans.indexOf("function PlansPage"),
    );
    assert.match(
      copy,
      /return \[parts\.before, <span key="date" className="nowrap">\{parts\.date\}<\/span>, parts\.after\];/,
    );

    assert.match(css, /\.plans-layout > \.lead-band \{\s*order: 5;/);
    assert.match(css, /\.plans-layout > \.plan-results \{\s*order: 4;/);
    assert.match(css, /\.plans-layout > \.lower-matter \{\s*order: 6;/);
    assert.match(
      css,
      /@media \(min-width: 640px\) \{\s*\.plans-layout > \.lead-band \{\s*order: 3;/,
    );
    assert.match(
      css,
      /\.lead-band \{[\s\S]*background: var\(--color-surface\);[\s\S]*border: 1px solid var\(--color-border\);[\s\S]*border-radius: var\(--radius-md, 12px\);/,
    );
    assert.match(
      css,
      /\.lead-band \.lead-copy \{[\s\S]*font-size: 0\.8125rem;[\s\S]*line-height: 1\.8;/,
    );
    assert.match(css, /\.lead-band \.nowrap \{\s*white-space: nowrap;/);
    assert.match(
      css,
      /\.lead-band \.from-fee \{[\s\S]*border-top: 1px solid var\(--color-border\);/,
    );
    const leadCss = css.slice(
      css.indexOf(".lead-band {"),
      css.indexOf("@media (max-width: 639.98px)"),
    );
    assert.doesNotMatch(leadCss, /box-shadow|border-left|display:\s*none/);
    assert.doesNotMatch(home, /lead-band|plansBroadbandLeadParts/);

    for (const locale of ["zh", "en"] as const) {
      const lead = plansBroadbandLead(locale);
      const parts = plansBroadbandLeadParts(lead);
      assert.equal(parts.before + parts.date + parts.after, lead);
      assert.match(parts.date, /^\d{4}-\d{2}-\d{2}$/);
      assert.equal(parts.date, PLANS_LISTING_COPY_DATE.broadband);
    }
    assert.match(band, /\{PLANS_BROADBAND_QUOTE_NOTE\}/);
    const noteAt = plans.indexOf("{PLANS_BROADBAND_QUOTE_NOTE}");
    const leadAt = plans.indexOf("lead={broadbandHero.lead}");
    assert.ok(leadAt >= 0 && noteAt > leadAt);
    assert.equal(
      PLANS_BROADBAND_QUOTE_NOTE,
      "家居寬頻報價要有地址同申請資格，先可以對到適用計劃。",
    );
    assert.equal(PLANS_BROADBAND_QUOTE_NOTE.includes(plansBroadbandLead("zh").slice(0, 12)), false);
    assert.doesNotMatch(PLANS_BROADBAND_QUOTE_NOTE, /最平|最抵|最佳|最真實|低至/);
    const zh = plansBroadbandLead("zh", "2026-11-21");
    const zhParts = plansBroadbandLeadParts(zh);
    assert.equal(zhParts.before.endsWith("（資料更新 "), true);
    assert.equal(zhParts.after.startsWith("）"), true);
    assert.equal(
      zh,
      "齊Quote 係獨立寬頻比較站。光纖參考月費按樓類：公居屋約 HK$58–98、私樓約 HK$88–109、村屋有指定地址優惠 HK$218／月（中國移動香港村屋 1000M、24 個月，豁免安裝費原價 HK$680），唔等於所有村屋都係呢個價；同系列正價為 HK$378。（資料更新 2026-11-21）；唔係全港劃一價，以電訊商確認為準。",
    );
    const en = plansBroadbandLead("en", "2026-11-21");
    const enParts = plansBroadbandLeadParts(en);
    assert.equal(enParts.before.endsWith("(updated "), true);
    assert.equal(enParts.after.startsWith(")"), true);
    assert.equal(enParts.before + enParts.date + enParts.after, en);
  });

  it("adds the broadband FAQ after the plan list and keeps FAQPage word-for-word", () => {
    const plans = readFileSync(join(here, "../routes/plans.tsx"), "utf8");
    const faqAt = plans.indexOf('id="faq"');
    const listAt = plans.indexOf('id="plan-list"');
    assert.ok(listAt >= 0 && faqAt > listAt);
    assert.match(plans, /PLANS_BROADBAND_FAQ\.map/);
    assert.equal(PLANS_BROADBAND_FAQ.length, 1);
    assert.equal(PLANS_BROADBAND_FAQ[0]?.q, "家居寬頻報價點攞？");
    assert.equal(
      PLANS_BROADBAND_FAQ[0]?.a,
      "報價要有地址同申請資格，先可以對到適用計劃。你可喺呢頁輸入屋苑或地址，對照站內參考月費。",
    );
    const broadband = categoryJsonLd("broadband") as {
      "@graph": { "@type": string; mainEntity?: { name: string; acceptedAnswer: { text: string } }[] }[];
    };
    const faq = broadband["@graph"].find((node) => node["@type"] === "FAQPage");
    assert.equal(faq?.mainEntity?.[0]?.name, PLANS_BROADBAND_FAQ[0]?.q);
    assert.equal(faq?.mainEntity?.[0]?.acceptedAnswer.text, PLANS_BROADBAND_FAQ[0]?.a);
    const mobile = categoryJsonLd("mobile") as { "@graph": { "@type": string }[] };
    assert.equal(mobile["@graph"].some((node) => node["@type"] === "FAQPage"), false);
  });
});
