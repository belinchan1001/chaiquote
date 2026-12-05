import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import {
  compareChipLabel,
  compareFieldValue,
  isEmptyCompareValue,
  planSpecToken,
  rowHasAnyValue,
  shortProviderName,
  visibleCompareFields,
  type CompareCopy,
} from "./compare.ts";
import { filterChipText } from "./filter-chip.ts";
import { limitDisplayLines } from "./limit-lines.ts";
import { toEnglish } from "./plan-en.ts";
import { certifiedStaffNoteKey, cheapestPlan, cheapestVillageBroadbandPlan, getPlan, hasCertifiedStaff, isCmhkVillage, isHgcVillage, isHkbnVillage, isHktPlan, isNetvigatorVillage, minMonthlyFee, minVillageBroadbandFee, PLANS, planPerks, staffOfferLabel, staffOfferPlans, averageFee, cardHeadlineFee, registerByLabel, PROVIDER_MAP, type Category, type ProviderId } from "./plans.ts";
import { filterPlans } from "./plan-filter.ts";
import {
  HGC_VILLAGE_COVERAGE,
  HGC_VILLAGE_UNMATCHED,
  estateBlocksHkbnVillage,
  estateHasHgcVillageCoverage,
} from "./hgc-village-coverage.ts";

const copy: CompareCopy = {
  dash: "—",
  none: "無",
  months: (n) => `${n} 個月`,
  categoryLabel: (category: Category) =>
    ({ broadband: "光纖寬頻", mobile: "手機月費", home5g: "5G 家居寬頻", business: "商業寬頻" })[category],
  tx: (text) => text,
};

function plan(id: string) {
  const found = getPlan(id);
  assert.ok(found, `missing plan ${id}`);
  return found;
}

describe("empty compare cells", () => {
  it("treats dashes and blanks as empty, but keeps 無", () => {
    assert.equal(isEmptyCompareValue("—"), true);
    assert.equal(isEmptyCompareValue(" - "), true);
    assert.equal(isEmptyCompareValue(""), true);
    assert.equal(isEmptyCompareValue("無"), false);
    assert.equal(isEmptyCompareValue("HK$68"), false);
  });

  it("hides a row only when every selected plan is empty", () => {
    assert.equal(rowHasAnyValue(["—", "—", "—"]), false);
    assert.equal(rowHasAnyValue(["—", "本地 3000 分鐘", "—"]), true);
  });
});

describe("visible compare fields", () => {
  it("drops mobile-only dashes when comparing broadband plans", () => {
    const plans = [plan("icable-ftth-200-36m"), plan("cmhk-ftth-1000"), plan("hkbn-ftth-1000-36m-98")];
    const keys = visibleCompareFields(plans, copy).map((field) => field.key);
    assert.deepEqual(keys, ["category", "fee", "avg", "contract", "free", "speed", "install"]);
    assert.equal(keys.includes("data"), false);
    assert.equal(keys.includes("after"), false);
    assert.equal(keys.includes("voice"), false);
    assert.equal(keys.includes("roam"), false);
    assert.equal(keys.includes("port"), false);
  });

  it("keeps data, voice and roaming for mobile plans", () => {
    const plans = [plan("three-45g-10-58"), plan("cmhk-5g-ultimate-100-149")];
    const keys = visibleCompareFields(plans, copy).map((field) => field.key);
    assert.ok(keys.includes("data"));
    assert.ok(keys.includes("voice"));
    assert.ok(keys.includes("roam"));
    assert.equal(compareFieldValue(plans[0], "data", copy), "10GB");
    assert.equal(compareFieldValue(plans[1], "voice", copy), "本地通話無限");
  });

  it("keeps a mobile-only row when the set is mixed", () => {
    const plans = [plan("icable-ftth-200-36m"), plan("three-45g-10-58")];
    const keys = visibleCompareFields(plans, copy).map((field) => field.key);
    assert.ok(keys.includes("voice"));
    assert.equal(compareFieldValue(plans[0], "voice", copy), "—");
    assert.equal(compareFieldValue(plans[1], "voice", copy), "本地 3,000 分鐘");
  });
});

describe("compare chips", () => {
  it("uses a short provider + spec + fee label", () => {
    const broadband = plan("icable-ftth-200-36m");
    const mobile = plan("cmhk-5g-ultimate-100-149");
    assert.equal(shortProviderName("icable", "zh"), "有線");
    assert.equal(shortProviderName("cmhk", "en"), "CMHK");
    assert.equal(planSpecToken(broadband), "200M");
    assert.equal(planSpecToken(mobile), "100GB");
    assert.equal(compareChipLabel(broadband, "zh"), "有線 200M $68");
    assert.equal(compareChipLabel(mobile, "en"), "CMHK 100GB $149");
  });

  it("stacks chips above actions below sm so every remove control stays visible", () => {
    const bar = readFileSync(join(dirname(fileURLToPath(import.meta.url)), "../components/compare-bar.tsx"), "utf8");
    assert.match(bar, /flex-col gap-2 sm:flex-row/);
    assert.match(bar, /h-\[calc\(6rem\+env\(safe-area-inset-bottom\)\)\] sm:h-14/);
    assert.match(bar, /min-w-0 truncate/);
    assert.match(bar, /size-6 shrink-0/);
    assert.doesNotMatch(bar, /className="min-w-0 flex-1 overflow-x-auto"/);
    assert.doesNotMatch(bar, /whitespace-nowrap/);

    const here = dirname(fileURLToPath(import.meta.url));
    const widget = readFileSync(join(here, "../components/whatsapp-widget.tsx"), "utf8");
    const tip = readFileSync(join(here, "../components/pwa-install-tip.tsx"), "utf8");
    assert.match(widget, /bottom-\[calc\(6\.5rem\+env\(safe-area-inset-bottom\)\)\] sm:bottom-20/);
    assert.match(tip, /bottom-\[calc\(6\.5rem\+env\(safe-area-inset-bottom\)\)\] sm:bottom-20/);
    assert.doesNotMatch(widget, /lifted \? "bottom-20 sm:bottom-20"/);
  });
});

describe("HKBN CMHK 5G home-broadband discount plans", () => {
  it("lists the 200GB, 100GB and shared-data cards as latest offers", () => {
    const p200 = plan("hkbn-5g-200-6gba-179-36");
    const p100 = plan("hkbn-5g-100-5gba-129-36");
    const shared = plan("hkbn-5g-100-cnhk-229-24");
    assert.equal(p200.monthlyFee, 179);
    assert.equal(p200.freeMonths, 3);
    assert.equal(p200.contractMonths, 36);
    assert.equal(p200.dataGb, 200);
    assert.equal(p200.latestOffer, true);
    assert.match(p200.limits ?? "", /HK\$279/);
    assert.equal(p100.monthlyFee, 129);
    assert.equal(p100.freeMonths, 3);
    assert.match(p100.roaming ?? "", /5GB/);
    assert.equal(shared.monthlyFee, 229);
    assert.equal(shared.contractMonths, 24);
    assert.equal(shared.freeMonths, 0);
    assert.match(shared.roaming ?? "", /不包括澳門/);
    assert.match(shared.limits ?? "", /HK\$329/);
    assert.equal(shared.latestOffer, true);
    assert.equal(toEnglish(shared.name).includes("500 minutes"), true);
    for (const row of [p200, p100, shared]) {
      assert.equal(row.providerId, "hkbn");
      assert.match(row.limits ?? "", /CMHK/);
      assert.match(row.perks.join(" "), /HK\$20/);
      assert.doesNotMatch(`${row.name} ${row.limits}`, /保證|最平/);
    }
  });
});

describe("HKBN corporate staff 5G", () => {
  it("lists the employee-card 100GB and 200GB plans without hiding them", () => {
    const low = plan("hkbn-5g-staff-100-129");
    const high = plan("hkbn-5g-staff-200-179");
    assert.equal(low.monthlyFee, 129);
    assert.equal(low.dataGb, 100);
    assert.equal(low.roaming, "每月 3GB 大灣區數據");
    assert.equal(low.voice, "本地通話無限");
    assert.equal(low.contractMonths, 24);
    assert.equal(low.freeMonths, 0);
    assert.equal(low.staffOffer, undefined);
    assert.equal(low.perks[0], "企業員工優惠：任何企業員工證或卡片均可");
    assert.match(low.limits ?? "", /任何企業的員工證或員工卡均可/);
    assert.doesNotMatch(low.limits ?? "", /只限香港寬頻|須出示香港寬頻/);
    assert.match(low.limits ?? "", /CMHK/);
    assert.equal(low.perks[1], "送 HK$200 麥當勞禮券");
    assert.match(low.perks[2] ?? "", /每月回贈/);
    assert.doesNotMatch(low.perks[2] ?? "", /HK\$/);
    assert.match(low.portInPerk ?? "", /第 13 個月/);
    assert.match(low.portInPerk ?? "", /HK\$18/);
    assert.equal(high.monthlyFee, 179);
    assert.equal(high.dataGb, 200);
    assert.equal(high.roaming, "每月 4GB 大灣區數據");
    assert.equal(high.perks[2], "家居寬頻現有客戶每月回贈 HK$20");
    assert.equal(filterPlans({ cat: "mobile" }).some((row) => row.id === low.id), true);
    assert.equal(filterPlans({ cat: "mobile", gba: true }).some((row) => row.id === high.id), true);
  });
});

describe("HKBN student/youth 5G 30GB", () => {
  it("adds one $78 youth/student plan without changing hkbn-5g-30", () => {
    const youth = plan("hkbn-5g-30-78-youth");
    assert.equal(youth.providerId, "hkbn");
    assert.equal(youth.category, "mobile");
    assert.equal(youth.name, "5G 30GB 本地（含每月 3GB 中國內地及澳門）");
    assert.equal(youth.monthlyFee, 78);
    assert.equal(youth.freeMonths, 0);
    assert.equal(youth.contractMonths, 24);
    assert.equal(youth.dataGb, 30);
    assert.equal(youth.highSpeedGb, 30);
    assert.equal(youth.fupNote, "其後本地無限，限速不超過 1Mbps");
    assert.equal(youth.voice, "本地 3000 分鐘；其後 $1／分鐘");
    assert.equal(youth.roaming, "合約期內每月 3GB 中國內地及澳門");
    assert.equal(youth.network, "5G");
    assert.equal(youth.install, "不適用");
    assert.equal(youth.housing, "all");
    assert.deepEqual(youth.perks, ["學生或年青人專題，須符合資格"]);
    assert.equal(youth.bestFor, "適合符合學生或年青人資格之用戶");
    assert.equal(youth.hot, true);
    assert.equal(youth.latestOffer, true);
    assert.equal(youth.quotePick, true);
    assert.deepEqual(
      PLANS.filter((p) => p.latestOffer).map((p) => p.id),
      ["hkbn-ftth-1000-24m-199-mobile", "icable-ftth-1000-48m-58", "cmhk-ftth-1000-village-24m-218", "hkbn-ftth-1000-24m-0-flash", "hkbn-ftth-1000-24m-98-sep30", "hkbn-ftth-1000-36m-98-sep30", "hkbn-ftth-1000-36m-128-sep30", "hkbn-ftth-2500-24m-148-sep30", "hkbn-ftth-2500-36m-158-sep30", "hkbn-ftth-2500-36m-178-sep30", "cmhk-5g-limited-50-129", "cmhk-5g-limited-100-149", "cmhk-5g-limited-60-98-youth", "cmhk-5g-limited-4places-50-149", "cmhk-5g-limited-4places-50-209", "hkbn-5g-30-78-youth", "hkbn-5g-elder-15-79", "hkbn-5g-elder-30-109"],
    );
    assert.deepEqual(
      PLANS.filter((p) => p.quotePick).map((p) => p.id),
      [
        "hkbn-ftth-1000-36m-98",
        "hkbn-ftth-1000-24m-199-mobile",
        "hkbn-ftth-2500-24m-149",
        "hkbn-ftth-10000-entertainment",
        "hkbn-ftth-1000-36m-99-intake",
        "hkbn-ftth-2500-24m-149-intake",
        "hkbn-ftth-2500-36m-149-intake",
        "hkbn-ftth-2x1000-36m-75-intake",
        "hkbn-village-2000-24m",
        "hgc-ftth-2000-hos-36m",
        "hgc-ftth-1000-private-39m",
        "netvigator-ftth-1000-private-36m",
        "netvigator-ftth-1000-36m-108-wifi7",
        "netvigator-ftth-1000-public-36m-98",
        "netvigator-ftth-1000-36m-78-intake",
        "netvigator-ftth-2500-public-36m-158",
        "netvigator-ftth-2500-private-36m-176",
        "icable-ftth-1000-48m-58",
        "icable-ftth-1000-36m-58-flash",
        "cmhk-ftth-1000",
        "cmhk-ftth-1000-36m-98-1111",
        "cmhk-ftth-2500-24m-148-1111",
        "hkbn-ftth-1000-24m-0-flash",
        "hkbn-ftth-2500-36m-148-flash",
        "hkbn-ftth-1000-36m-63-flash",
        "hkbn-ftth-1000-24m-98-sep30",
        "hkbn-ftth-1000-36m-98-sep30",
        "hkbn-ftth-1000-36m-128-sep30",
        "hkbn-ftth-2500-24m-148-sep30",
        "hkbn-ftth-2500-36m-158-sep30",
        "hkbn-ftth-2500-36m-178-sep30",
        "three-home5g-unlimited-48-138-public",
        "cmhk-5g-limited-50-129",
        "cmhk-5g-limited-100-149",
        "cmhk-5g-limited-60-98-youth",
        "cmhk-5g-limited-4places-50-149",
        "cmhk-5g-limited-4places-50-209",
        "hkbn-5g-30",
        "hkbn-5g-30-78-youth",
      ],
    );
    assert.equal(youth.portInPerk, undefined);
    assert.equal(youth.prepaid, undefined);
    assert.doesNotMatch(JSON.stringify(youth), /MT5G|108/);

    const existing = plan("hkbn-5g-30");
    assert.equal(existing.monthlyFee, 88.5);
    assert.equal(existing.freeMonths, 2);
    assert.equal(existing.contractMonths, 24);
    assert.equal(existing.flashOffer, true);
    assert.equal(existing.quotePick, true);

    const hkbnMobile = PLANS.filter((p) => p.category === "mobile" && p.providerId === "hkbn");
    assert.equal(hkbnMobile.filter((p) => p.id === "hkbn-5g-30-78-youth").length, 1);
    assert.ok(hkbnMobile.length >= 10);
    assert.ok(hkbnMobile.filter((p) => !p.id.startsWith("hkbn-5g-elder") && !p.id.startsWith("hkbn-5g-staff")).every((p) => /3,?000/.test(p.voice ?? "")));

    assert.equal(toEnglish(youth.name), "5G 30GB Local (incl. monthly 3GB Mainland China & Macau)");
    assert.equal(toEnglish(youth.fupNote ?? ""), "Thereafter local unlimited, speed not exceeding 1Mbps");
    assert.equal(toEnglish(youth.voice ?? ""), "Local 3,000 minutes; $1/minute thereafter");
    assert.equal(toEnglish(youth.roaming ?? ""), "Monthly 3GB Mainland China & Macau during contract period");
    assert.equal(toEnglish(youth.perks[0]), "Student or youth exclusive, must meet eligibility");
    assert.equal(toEnglish(youth.bestFor), "Suitable for users meeting student or youth eligibility");
  });
});

describe("HKBN senior 5G HK–Mainland plans", () => {
  it("adds 60+ exclusive 15GB $79 and 30GB $109 cards on the CMHK network", () => {
    const fifteen = plan("hkbn-5g-elder-15-79");
    const thirty = plan("hkbn-5g-elder-30-109");
    for (const row of [fifteen, thirty]) {
      assert.equal(row.providerId, "hkbn");
      assert.equal(row.category, "mobile");
      assert.equal(row.freeMonths, 0);
      assert.equal(row.contractMonths, 24);
      assert.equal(row.voice, "本地通話無限；每月 100 分鐘中國內地通話");
      assert.equal(row.network, "5G（中國移動香港）");
      assert.equal(row.install, "不適用");
      assert.equal(row.housing, "all");
      assert.equal(row.portInPerk, "攜號轉台可豁免每月行政費 HK$18");
      assert.equal(row.hot, true);
      assert.equal(row.latestOffer, true);
      assert.match(row.limits ?? "", /年滿 60 歲/);
      assert.match(row.limits ?? "", /中國移動香港網絡/);
      assert.match(row.limits ?? "", /身份證/);
      assert.ok(row.perks.includes("長者專屬，須年滿 60 歲並出示身份證"));
      assert.ok(row.perks.includes("24 個月 HKBN SAFE"));
      assert.ok(row.perks.includes("12 個月 myTV SUPER 基本版（智能電視版）"));
      assert.ok(row.perks.includes("每月行政費 HK$18"));
      assert.ok(row.perks.some((perk) => perk.includes("HEM-7383T1") && perk.includes("HK$40") && perk.includes("HK$240")));
    }
    assert.equal(fifteen.name, "長者 5G 15GB 中港共享（24 個月）");
    assert.equal(fifteen.monthlyFee, 79);
    assert.equal(fifteen.dataGb, 15);
    assert.equal(fifteen.roaming, "15GB 中國內地及香港兩地共享數據");
    assert.ok(fifteen.perks.includes("原價每月 HK$99；香港寬頻現有客戶每月 HK$79"));
    assert.equal(thirty.name, "長者 5G 30GB 中港共享（24 個月）");
    assert.equal(thirty.monthlyFee, 109);
    assert.equal(thirty.dataGb, 30);
    assert.equal(thirty.roaming, "30GB 中國內地及香港兩地共享數據");
    assert.ok(thirty.perks.includes("原價每月 HK$129；香港寬頻現有客戶每月 HK$109"));
    assert.equal(toEnglish(fifteen.name), "Elderly 5G 15GB HK–Mainland shared (24 months)");
    assert.equal(toEnglish(thirty.name), "Elderly 5G 30GB HK–Mainland shared (24 months)");
  });
});

describe("電競神線 shortcut", () => {
  it("keeps only fibre plans at 2500M or faster", () => {
    const rows = filterPlans({ cat: "broadband", minSpeed: 2500, sort: "speed" });
    assert.ok(rows.length > 0);
    assert.ok(rows.every((row) => row.category === "broadband"));
    assert.ok(rows.every((row) => (row.speedMbps ?? 0) >= 2500));
    assert.equal(rows.some((row) => (row.speedMbps ?? 0) < 2500), false);
  });
});

describe("HKBN 5G 30GB + 4GB", () => {
  it("lists the HK$88.5 24-month plan with two free months, flash and quote pick", () => {
    const row = plan("hkbn-5g-30");
    assert.equal(row.providerId, "hkbn");
    assert.equal(row.category, "mobile");
    assert.equal(row.name, "5G 30GB 連串流社交任用 + 4GB 內地及澳門（24 個月）");
    assert.equal(row.monthlyFee, 88.5);
    assert.equal(row.freeMonths, 2);
    assert.equal(averageFee(row), 81.1);
    assert.equal(row.contractMonths, 24);
    assert.equal(row.dataGb, 30);
    assert.equal(row.highSpeedGb, 30);
    assert.equal(row.fupNote, "超過首 30GB 後，本地數據速度不高於 1Mbps");
    assert.equal(row.voice, "本地 3,000 分鐘；其後 HK$1／分鐘");
    assert.equal(row.roaming, "每月 4GB 中國內地及澳門數據；其後可經 SMS 增值 HK$38／2GB");
    assert.equal(row.network, "5G");
    assert.equal(row.hot, true);
    assert.equal(row.flashOffer, true);
    assert.equal(row.quotePick, true);
    assert.equal(row.portInPerk, undefined);
    assert.deepEqual(row.perks, [
      "首 24 個繳費月任用指定串流及社交數據",
      "每月 4GB 中國內地及澳門數據",
      "每月 10 分鐘中國內地及澳門通話",
      "合約期內豁免行政費",
    ]);
    assert.match(row.limits ?? "", /3香港網絡/);
    assert.match(row.limits ?? "", /第 13 及第 14 個月免月費/);
    assert.match(row.limits ?? "", /另送 15GB/);
    assert.match(row.limits ?? "", /HK\$38／2GB/);
    assert.match(row.limits ?? "", /30 日內延遲生效/);
    assert.match(row.limits ?? "", /180 日內延遲生效/);
    assert.match(row.limits ?? "", /HK\$178/);
    assert.doesNotMatch(row.limits ?? "", /MT5G/);
    assert.equal(toEnglish(row.name), "5G 30GB with unlimited streaming and social data + monthly 4GB Mainland and Macau (24 months)");
    assert.equal(toEnglish(row.fupNote ?? ""), "After the first 30GB, local speed is no higher than 1Mbps");
    assert.equal(toEnglish(row.voice ?? ""), "3,000 local minutes; HK$1 per minute thereafter");
    assert.equal(toEnglish(row.roaming ?? ""), "4GB Mainland China and Macau data per month; then HK$38 per 2GB by SMS");
    assert.equal(toEnglish(row.perks[0]), "Unlimited designated streaming and social data for the first 24 billable months");
  });
});

describe("HKBN 5G 100GB + 8GB $128", () => {
  it("keeps the $128 poster extras on the 24-month 100GB plan", () => {
    const row = plan("hkbn-5g-100");
    assert.equal(row.providerId, "hkbn");
    assert.equal(row.category, "mobile");
    assert.equal(row.name, "5G 100GB + 8GB（24 個月）");
    assert.equal(row.monthlyFee, 128);
    assert.equal(row.freeMonths, 0);
    assert.equal(row.contractMonths, 24);
    assert.equal(row.dataGb, 100);
    assert.equal(row.highSpeedGb, 100);
    assert.equal(row.fupNote, "其後不高於 1Mbps 任用");
    assert.equal(row.voice, "本地 3,000 分鐘");
    assert.equal(row.roaming, "每月 8GB 中國內地及澳門數據");
    assert.equal(row.network, "5G");
    assert.deepEqual(row.perks, [
      "8GB 中國內地及澳門數據",
      "免每月行政費 HK$28",
      "每月 50 分鐘中國內地及澳門通話",
      "SAFE 網絡安全防護及防毒軟件 6 個月免費（價值 $168）",
    ]);
    assert.equal(row.portInPerk, "攜號轉台適用");
    assert.match(row.limits ?? "", /3香港網絡/);
    assert.match(row.limits ?? "", /24 個月/);
    assert.equal(toEnglish(row.name), "5G 100GB + 8GB (24 months)");
    assert.equal(toEnglish(row.fupNote ?? ""), "Then unlimited at up to 1Mbps");
    assert.equal(toEnglish(row.roaming ?? ""), "8GB Mainland & Macao data/month");
    assert.equal(toEnglish(row.perks[1]), "HK$28 admin/month waived");
    assert.equal(toEnglish(row.perks[2]), "50 Mainland & Macao minutes/month");
    assert.equal(toEnglish(row.perks[3]), "6 months SAFE security and antivirus free (value $168)");
    assert.equal(toEnglish(row.bestFor), "For high local data plus Mainland and Macao data");
  });
});

describe("HKBN 5G 70GB CGA $158", () => {
  it("keeps the $158 poster extras on the 24-month 70GB shared plan", () => {
    const row = plan("hkbn-5g-cga-70");
    assert.equal(row.providerId, "hkbn");
    assert.equal(row.category, "mobile");
    assert.equal(row.name, "5G 70GB 中港澳共享");
    assert.equal(row.monthlyFee, 158);
    assert.equal(row.freeMonths, 0);
    assert.equal(row.contractMonths, 24);
    assert.equal(row.dataGb, 70);
    assert.equal(row.highSpeedGb, 70);
    assert.equal(row.fupNote, "其後不高於 1Mbps 任用香港本地流動數據");
    assert.equal(row.voice, "本地 3,000 分鐘");
    assert.equal(row.roaming, "香港、內地、澳門共享 70GB");
    assert.equal(row.network, "5G");
    assert.deepEqual(row.perks, [
      "香港、內地及澳門共享數據池",
      "免每月行政費 HK$28",
      "每月 200 分鐘中國內地及澳門通話",
      "SAFE 網絡安全防護及防毒軟件 6 個月免費（價值 $168）",
    ]);
    assert.equal(row.portInPerk, "攜號轉台適用");
    assert.match(row.limits ?? "", /3香港網絡/);
    assert.match(row.limits ?? "", /24 個月/);
    assert.equal(toEnglish(row.name), "5G 70GB HK–Mainland–Macao shared");
    assert.equal(toEnglish(row.fupNote ?? ""), "Then local Hong Kong data unlimited at up to 1Mbps");
    assert.equal(toEnglish(row.perks[1]), "HK$28 admin/month waived");
    assert.equal(toEnglish(row.perks[2]), "200 Mainland & Macao minutes/month");
    assert.equal(toEnglish(row.perks[3]), "6 months SAFE security and antivirus free (value $168)");
  });
});

describe("HKBN 1000M four-in-one $199", () => {
  it("keeps fibre+OTT+5G combo public with quote pick, latest offer and screenshot terms", () => {
    const row = plan("hkbn-ftth-1000-24m-199-mobile");
    assert.equal(row.providerId, "hkbn");
    assert.equal(row.category, "broadband");
    assert.equal(row.name, "1000M 四合一（Wi-Fi 7、OTT 及 5G 30GB｜24 個月）");
    assert.equal(row.monthlyFee, 199);
    assert.equal(row.freeMonths, 0);
    assert.equal(row.contractMonths, 24);
    assert.equal(row.speedMbps, 1000);
    assert.equal(row.dataGb, undefined);
    assert.equal(row.install, "豁免安裝費（原價 HK$680）");
    assert.deepEqual(row.housing, ["public", "hos", "private"]);
    assert.equal(row.voice, "本地 3,000 分鐘");
    assert.equal(row.roaming, "中國內地及澳門 4GB；通話 10 分鐘");
    assert.equal(row.prepaid, "須預繳 HK$200，服務開始計起第 1 至第 4 個月每月回贈 HK$50");
    assert.deepEqual(row.perks, [
      "送 TP-Link Archer BE220 Wi-Fi 7 路由器（價值每月 HK$39；24 個月，合約後無須歸還）",
      "三選一：Disney+ 標準計劃 24 個月、Netflix 標準計劃 24 個月或 HBO Max 標準計劃 24 個月",
      "24 個月 5G 流動通訊 30GB 本地數據，送任用 15 款熱門串流及社交數據（原價每月 HK$98）",
      "可選擇延遲服務生效日（最長 365 日）",
    ]);
    assert.equal(row.quotePick, true);
    assert.equal(row.latestOffer, true);
    assert.equal(row.newIntakeOffer, undefined);
    assert.equal(row.onlyEstates, undefined);
    assert.equal(row.hot, undefined);
    assert.match(row.limits ?? "", /自動續約/);
    assert.equal(toEnglish(row.name), "1000M four-in-one (Wi-Fi 7, OTT and 5G 30GB | 24 months)");
    assert.equal(toEnglish(row.roaming ?? ""), "4GB Mainland & Macao data; 10 call minutes");
  });
});

describe("HKBN AX23 stockout → Archer BE220 Wi-Fi 7", () => {
  it("swaps only the former AX23 / 指定 Wi-Fi 6 gifts and disambiguates the $98 name from BE230", () => {
    const wifi98 = plan("hkbn-ftth-1000-36m-98");
    assert.equal(wifi98.name, "1000M 連 Wi-Fi 7 路由器（BE220・36 個月）");
    assert.equal(wifi98.monthlyFee, 98);
    assert.equal(wifi98.contractMonths, 36);
    assert.deepEqual(wifi98.perks, [
      "送 TP-Link Archer BE220 Wi-Fi 7 路由器",
      "首 36 個月額外免費 1000M 副線",
      "可選擇延遲服務生效日（最長 365 日）",
    ]);
    assert.equal(toEnglish(wifi98.name), "1000M with Wi-Fi 7 router (BE220, 36 months)");
    assert.equal(toEnglish(wifi98.perks[0]), "Includes TP-Link Archer BE220 Wi-Fi 7 router");

    const be230 = plan("hkbn-ftth-1000-36m-108");
    assert.equal(be230.name, "1000M 連 Wi-Fi 7 路由器（36 個月）");
    assert.notEqual(wifi98.name, be230.name);
    assert.equal(be230.monthlyFee, 108);
    assert.deepEqual(be230.perks, ["送 TP-Link Archer BE230 Wi-Fi 7 路由器（36 個月）", "可選擇延遲服務生效日（最長 365 日）"]);

    const intake99 = plan("hkbn-ftth-1000-36m-99-intake");
    assert.equal(intake99.name, "1000M 新入伙特選（36 個月＋OTT）");
    assert.equal(intake99.monthlyFee, 99);
    assert.equal(intake99.perks[0], "送 TP-Link Archer BE220 Wi-Fi 7 路由器");

    const pick168 = plan("hkbn-ftth-1000-12m-168");
    assert.equal(pick168.monthlyFee, 168);
    assert.equal(
      pick168.perks[0],
      "四選一：TP-Link Archer BE220 路由器、愛奇藝黃金會員 12 個月、JOOX VIP 12 個月或 WeTV 12 個月",
    );
    assert.equal(
      toEnglish(pick168.perks[0]),
      "Pick one: TP-Link Archer BE220 router, 12 months iQIYI Gold, 12 months JOOX VIP, or 12 months WeTV",
    );

    const pick2800 = plan("hkbn-ftth-1000-12m-2800");
    assert.equal(pick2800.monthlyFee, 233);
    assert.equal(
      pick2800.perks[1],
      "四選一：Disney+ 標準版 12 個月、Netflix 標準版 12 個月、愛奇藝鑽石會員 12 個月或 TP-Link Archer BE220 路由器",
    );
    assert.equal(
      toEnglish(pick2800.perks[1]),
      "Pick one: 12 months HBO Max Standard Standard, 12 months Netflix Standard, 12 months iQIYI Diamond, or a TP-Link Archer BE220 router",
    );

    const dual = plan("hkbn-ftth-2x1000-36m-75-intake");
    assert.equal(dual.monthlyFee, 75);
    assert.equal(dual.perks[1], "送 TP-Link Archer BE220 Wi-Fi 7 路由器");
    assert.equal(dual.perks.includes("送指定 Wi-Fi 6 路由器"), false);

    const mesh = plan("hkbn-ftth-1000-36m-128");
    assert.equal(mesh.perks[0], "送 TP-Link Deco BE25 兩件裝 Wi-Fi 7 路由器（36 個月）");
    const gaming = plan("hkbn-ftth-10000-ge800");
    assert.ok(gaming.perks[0].includes("GE800"));

    const ax23 = PLANS.filter((p) => JSON.stringify(p).includes("AX23"));
    assert.deepEqual(ax23.map((p) => p.id), []);
    const leftoverWifi6 = PLANS.filter(
      (p) =>
        p.providerId === "hkbn" &&
        p.category === "broadband" &&
        (p.perks.includes("送指定 Wi-Fi 6 路由器") || p.perks.some((perk) => perk.includes("AX23"))),
    );
    assert.deepEqual(leftoverWifi6.map((p) => p.id), []);
  });
});

describe("Netvigator public 1000M $108", () => {
  it("names the included Linksys EA9350 router without changing other plans", () => {
    const plan = getPlan("netvigator-ftth-1000-public-36m-108");
    assert.ok(plan);
    assert.equal(plan.monthlyFee, 108);
    assert.equal(plan.perks[0], "包 Linksys EA9350 Wi-Fi 6 路由器");
    assert.equal(toEnglish(plan.perks[0]), "Includes a Linksys EA9350 Wi-Fi 6 router");

    const sibling = getPlan("netvigator-ftth-1000-private-36m-118");
    assert.ok(sibling);
    assert.equal(sibling.monthlyFee, 108);
    assert.equal(sibling.perks[0], "包 Linksys EA9350 Wi-Fi 6 路由器");
    assert.equal(toEnglish(sibling.perks[0]), "Includes a Linksys EA9350 Wi-Fi 6 router");

    const named = PLANS.filter((p) => p.perks.includes("包 Linksys EA9350 Wi-Fi 6 路由器"));
    assert.deepEqual(
      named.map((p) => p.id),
      [
        "netvigator-ftth-1000-public-36m-108",
        "netvigator-ftth-1000-public-36m-128",
        "netvigator-ftth-1000-private-36m-118",
        "netvigator-ftth-1000-private-36m-128",
      ],
    );
  });
});

describe("Netvigator private 1000M $108", () => {
  it("drops the fee to 108 and names the Linksys router without changing other plans", () => {
    const private118 = plan("netvigator-ftth-1000-private-36m-118");
    assert.equal(private118.id, "netvigator-ftth-1000-private-36m-118");
    assert.equal(private118.providerId, "netvigator");
    assert.equal(private118.category, "broadband");
    assert.equal(private118.name, "私人樓宇 1000M 光纖（36 個月＋路由器）");
    assert.equal(private118.monthlyFee, 108);
    assert.equal(private118.freeMonths, 0);
    assert.equal(private118.contractMonths, 36);
    assert.equal(private118.speedMbps, 1000);
    assert.equal(private118.install, "豁免安裝費");
    assert.deepEqual(private118.housing, ["private"]);
    assert.equal(private118.network, "光纖入屋");
    assert.deepEqual(private118.perks, [
      "包 Linksys EA9350 Wi-Fi 6 路由器",
      "送 Now TV 頻道",
      "豁免搬遷費",
      "可加購每月 HK$68 換購指定家電（須符合資格）",
    ]);
    assert.equal(private118.hot, undefined);
    assert.equal(private118.limits, undefined);
    assert.equal(private118.bestFor, "適合私人屋苑、需要 1000M 光纖之住戶");
    assert.equal(toEnglish(private118.perks[0]), "Includes a Linksys EA9350 Wi-Fi 6 router");

    const public108 = plan("netvigator-ftth-1000-public-36m-108");
    assert.equal(public108.monthlyFee, 108);
    assert.deepEqual(public108.housing, ["public", "hos"]);
    assert.equal(public108.perks[0], "包 Linksys EA9350 Wi-Fi 6 路由器");
    assert.equal(public108.hot, true);

    const public98 = plan("netvigator-ftth-1000-public-36m-98");
    assert.equal(public98.monthlyFee, 98);
    assert.deepEqual(public98.housing, ["public", "hos"]);
    assert.equal(public98.perks.includes("包 Linksys EA9350 Wi-Fi 6 路由器"), false);

    const public128 = plan("netvigator-ftth-1000-public-36m-128");
    assert.equal(public128.monthlyFee, 128);
    assert.equal(public128.perks[1], "包 Linksys EA9350 Wi-Fi 6 路由器");

    const public158 = plan("netvigator-ftth-2500-public-36m-158");
    assert.equal(public158.monthlyFee, 158);
    assert.equal(public158.speedMbps, 2500);
    assert.equal(public158.perks[1], "包 Wi-Fi 7 路由器");
  });
});

describe("Netvigator public/HOS fibre $98 $128 $158", () => {
  const MOVE = "搬遷費津貼 HK$1,000";
  const NOWTV = "Now TV 體驗組合或國際新聞組合（智能電視版）；可加 HK$38 升級機頂盒";
  const FTTH_LIMITS = "可選擇先安裝後啟動服務（最長 365 日）。實際覆蓋視乎個別樓宇而定。";

  it("adds three public/HOS plans without changing $108 or private/village Netvigator plans", () => {
    const plan98 = plan("netvigator-ftth-1000-public-36m-98");
    assert.equal(plan98.providerId, "netvigator");
    assert.equal(plan98.category, "broadband");
    assert.equal(plan98.name, "公居屋 1000M 光纖（36 個月）");
    assert.equal(plan98.monthlyFee, 98);
    assert.equal(plan98.freeMonths, 0);
    assert.equal(plan98.contractMonths, 36);
    assert.equal(plan98.speedMbps, 1000);
    assert.equal(plan98.install, "豁免安裝費");
    assert.deepEqual(plan98.housing, ["public", "hos"]);
    assert.equal(plan98.network, "光纖入屋");
    assert.deepEqual(plan98.perks, [MOVE, "家居固網電話", NOWTV]);
    assert.equal(plan98.limits, FTTH_LIMITS);
    assert.equal(plan98.bestFor, "適合公屋或居屋、需要 1000M 光纖之住戶");
    assert.equal(plan98.hot, undefined);
    assert.equal(toEnglish(plan98.name), "Public/HOS 1000M fibre (36 months)");

    const plan128 = plan("netvigator-ftth-1000-public-36m-128");
    assert.equal(plan128.providerId, "netvigator");
    assert.equal(plan128.category, "broadband");
    assert.equal(plan128.name, "公居屋 1000M 光纖（36 個月＋Wi-Fi 6）");
    assert.equal(plan128.monthlyFee, 128);
    assert.equal(plan128.freeMonths, 0);
    assert.equal(plan128.contractMonths, 36);
    assert.equal(plan128.speedMbps, 1000);
    assert.equal(plan128.install, "豁免安裝費");
    assert.deepEqual(plan128.housing, ["public", "hos"]);
    assert.equal(plan128.network, "光纖入屋");
    assert.deepEqual(plan128.perks, [
      "12 個月 HBO Max 標準版",
      "包 Linksys EA9350 Wi-Fi 6 路由器",
      MOVE,
      NOWTV,
    ]);
    assert.equal(plan128.limits, FTTH_LIMITS);
    assert.equal(plan128.hot, undefined);
    assert.equal(toEnglish(plan128.name), "Public/HOS 1000M fibre (36 months + Wi-Fi 6)");
    assert.equal(toEnglish(plan128.perks[0]), "12 months HBO Max Standard");
    assert.equal(toEnglish(plan128.perks[1]), "Includes a Linksys EA9350 Wi-Fi 6 router");

    const plan158 = plan("netvigator-ftth-2500-public-36m-158");
    assert.equal(plan158.providerId, "netvigator");
    assert.equal(plan158.category, "broadband");
    assert.equal(plan158.name, "公居屋 2500M 光纖（36 個月＋Wi-Fi 7）");
    assert.equal(plan158.monthlyFee, 158);
    assert.equal(plan158.freeMonths, 0);
    assert.equal(plan158.contractMonths, 36);
    assert.equal(plan158.speedMbps, 2500);
    assert.equal(plan158.install, "豁免安裝費");
    assert.deepEqual(plan158.housing, ["public", "hos"]);
    assert.equal(plan158.network, "光纖入屋");
    assert.deepEqual(plan158.perks, [
      "12 個月 HBO Max 標準版",
      "包 Wi-Fi 7 路由器",
      "家居固網電話",
      MOVE,
      NOWTV,
    ]);
    assert.equal(plan158.limits, FTTH_LIMITS);
    assert.equal(plan158.hot, undefined);
    assert.equal(toEnglish(plan158.name), "Public/HOS 2500M fibre (36 months + Wi-Fi 7)");
    assert.equal(toEnglish(plan158.perks[1]), "Includes Wi-Fi 7 router");
    assert.equal(toEnglish(plan158.perks[2]), "Home landline");

    const plan108 = plan("netvigator-ftth-1000-public-36m-108");
    assert.equal(plan108.name, "公居屋 1000M 光纖（36 個月＋路由器）");
    assert.equal(plan108.monthlyFee, 108);
    assert.equal(plan108.freeMonths, 0);
    assert.equal(plan108.contractMonths, 36);
    assert.equal(plan108.speedMbps, 1000);
    assert.equal(plan108.install, "豁免安裝費");
    assert.deepEqual(plan108.housing, ["public", "hos"]);
    assert.equal(plan108.network, "光纖入屋");
    assert.deepEqual(plan108.perks, [
      "包 Linksys EA9350 Wi-Fi 6 路由器",
      "送 Now TV 頻道",
      "豁免搬遷費",
      "可加購每月 HK$68 換購指定家電（須符合資格）",
    ]);
    assert.equal(plan108.hot, true);
    assert.equal(plan108.limits, undefined);
    assert.equal(plan108.bestFor, "適合公屋或居屋、需要 1000M 光纖之住戶");

    assert.equal(getPlan("netvigator-ftth-2500-public-36m-156"), undefined);
    assert.equal(getPlan("netvigator-ftth-2500-public-36m"), undefined);

    assert.deepEqual(
      PLANS.filter((p) => p.providerId === "netvigator" && p.category === "broadband").map((p) => p.id),
      [
        "netvigator-ftth-1000-private-36m",
        "netvigator-ftth-1000-36m-108-wifi7",
        "netvigator-ftth-1000-private-36m-198",
        "netvigator-ftth-1000-specified-24m-198",
        "netvigator-ftth-1000-private-24m",
        "netvigator-ftth-1000-exclusive-36m-186",
        "netvigator-ftth-2500-private-24m",
        "netvigator-ftth-2500-exclusive-36m-244",
        "netvigator-ftth-1000-public-36m-98",
        "netvigator-ftth-1000-36m-78-intake",
        "netvigator-ftth-1000-public-36m-108",
        "netvigator-ftth-1000-public-36m-128",
        "netvigator-ftth-2500-public-36m-158",
        "netvigator-ftth-1000-private-36m-118",
        "netvigator-ftth-1000-private-36m-128",
        "netvigator-ftth-2500-private-36m-176",
        "netvigator-ftth-1000-village-24m",
        "netvigator-ftth-1000-village-36m",
        "netvigator-ftth-2500-village-24m",
        "netvigator-ftth-2500-village-36m",
        "netvigator-ftth-10000",
      ],
    );
    assert.ok(
      PLANS.filter((p) => p.providerId === "netvigator" && p.category === "broadband").every(
        (p) => p.prepaid === "成功登記時需預繳首月月費",
      ),
    );

    const private118 = plan("netvigator-ftth-1000-private-36m-118");
    assert.equal(private118.monthlyFee, 108);
    assert.equal(private118.name, "私人樓宇 1000M 光纖（36 個月＋路由器）");
    assert.deepEqual(private118.perks, [
      "包 Linksys EA9350 Wi-Fi 6 路由器",
      "送 Now TV 頻道",
      "豁免搬遷費",
      "可加購每月 HK$68 換購指定家電（須符合資格）",
    ]);

    const private176 = plan("netvigator-ftth-2500-private-36m-176");
    assert.equal(private176.monthlyFee, 178);
    assert.equal(private176.name, "私人樓宇 2500M 光纖（36 個月＋Wi-Fi 7）");
    assert.deepEqual(private176.housing, ["private"]);
    assert.deepEqual(private176.perks, [
      "12 個月 HBO Max 標準版",
      "包 Wi-Fi 7 二合一路由器",
      "送 Now TV 頻道",
      "豁免搬遷費",
      "可加購每月 HK$68 換購指定家電（須符合資格）",
    ]);

    const village1000 = plan("netvigator-ftth-1000-village-36m");
    assert.equal(village1000.monthlyFee, 278);
    assert.equal(village1000.name, "村屋 1000M 光纖計劃（36 個月）");
    assert.equal(village1000.install, "豁免安裝費");
    assert.equal(village1000.contractMonths, 36);
    assert.deepEqual(village1000.housing, ["village"]);
    assert.ok(village1000.perks.includes("搬遷費津貼 HK$1,000"));

    const village1000m24 = plan("netvigator-ftth-1000-village-24m");
    assert.equal(village1000m24.monthlyFee, 278);
    assert.equal(village1000m24.name, "村屋 1000M 光纖計劃（24 個月）");
    assert.equal(village1000m24.install, "豁免安裝費");
    assert.equal(village1000m24.contractMonths, 24);
    assert.deepEqual(village1000m24.housing, ["village"]);
    assert.ok(village1000m24.perks.includes("搬遷費津貼 HK$1,000"));

    const village2500 = plan("netvigator-ftth-2500-village-36m");
    assert.equal(village2500.monthlyFee, 376);
    assert.equal(village2500.name, "村屋 2500M 光纖計劃（36 個月）");
    assert.equal(village2500.install, "豁免安裝費");
    assert.equal(village2500.contractMonths, 36);
    assert.deepEqual(village2500.housing, ["village"]);
    assert.ok(village2500.perks.includes("搬遷費津貼 HK$1,000"));

    const village2500m24 = plan("netvigator-ftth-2500-village-24m");
    assert.equal(village2500m24.monthlyFee, 376);
    assert.equal(village2500m24.name, "村屋 2500M 光纖計劃（24 個月）");
    assert.equal(village2500m24.install, "豁免安裝費");
    assert.equal(village2500m24.contractMonths, 24);
    assert.deepEqual(village2500m24.housing, ["village"]);
    assert.ok(village2500m24.perks.includes("搬遷費津貼 HK$1,000"));

    assert.equal(isNetvigatorVillage(village1000), true);
    assert.equal(isNetvigatorVillage(village1000m24), true);
    assert.equal(isNetvigatorVillage(village2500), true);
    assert.equal(isNetvigatorVillage(village2500m24), true);
    assert.equal(isNetvigatorVillage(plan("hkbn-village-200-27m")), false);
    assert.equal(isNetvigatorVillage(plan("hgc-village-1g-phone-24m")), false);
    assert.equal(isNetvigatorVillage(plan("netvigator-ftth-1000-private-36m")), false);

    assert.equal(isHktPlan(village1000), true);
    assert.equal(isHktPlan(plan("csl-5g-20-108-24m")), true);
    assert.equal(isHktPlan(plan("csl-home5g")), true);
    const cslHome = plan("csl-home5g");
    assert.equal(cslHome.name, "5G 家居寬頻包 Wi-Fi 7 路由器");
    assert.equal(cslHome.monthlyFee, 138);
    assert.equal(cslHome.contractMonths, 36);
    assert.equal(cslHome.freeMonths, 1);
    assert.ok(cslHome.perks.includes("豁免第一個月月費"));
    assert.ok(cslHome.perks.includes("包指定 Wi-Fi 7 路由器"));
    assert.equal(cslHome.perks.includes("送指定 Wi-Fi 7 路由器"), false);

    const cslHome6 = plan("csl-home5g-wifi6");
    assert.equal(cslHome6.name, "5G 家居寬頻包 Wi-Fi 6 路由器");
    assert.equal(cslHome6.monthlyFee, 108);
    assert.equal(cslHome6.contractMonths, 36);
    assert.equal(cslHome6.freeMonths, 1);
    assert.ok(cslHome6.perks.includes("豁免第一個月月費"));
    assert.ok(cslHome6.perks.includes("包指定 Wi-Fi 6 路由器"));
    assert.equal(cslHome6.perks.includes("送指定 Wi-Fi 6 路由器"), false);

    const cslHomePlans = PLANS.filter((p) => p.providerId === "csl" && p.category === "home5g");
    assert.equal(cslHomePlans.length, 2);
    assert.ok(cslHomePlans.every((p) => p.perks.every((perk) => !perk.includes("送") || !perk.includes("路由器"))));
    assert.ok(PLANS.filter((p) => p.category === "home5g").every((p) => p.install.includes("免拉線，隨插即用")));
    const hkbnHome = plan("hkbn-home5g");
    assert.equal(hkbnHome.monthlyFee, 168);
    assert.equal(hkbnHome.contractMonths, 30);
    assert.ok(hkbnHome.perks.includes("必須信用卡付款"));
    assert.match(hkbnHome.limits ?? "", /必須信用卡付款/);
    assert.equal(isHktPlan(plan("hkbn-ftth-1000-36m-98")), false);
    assert.equal(isHktPlan(plan("hgc-village-1g-phone-24m")), false);
    assert.ok(PLANS.filter((p) => p.providerId === "netvigator" || p.providerId === "csl").every(isHktPlan));
    assert.ok(PLANS.filter((p) => p.providerId !== "netvigator" && p.providerId !== "csl").every((p) => !isHktPlan(p)));

    assert.equal(certifiedStaffNoteKey(village1000), "hktStaffNote");
    assert.equal(certifiedStaffNoteKey(plan("csl-5g-20-108-24m")), "hktStaffNote");
    assert.equal(certifiedStaffNoteKey(plan("hkbn-ftth-1000-36m-98")), "hkbnStaffNote");
    assert.equal(certifiedStaffNoteKey(plan("hgc-village-1g-phone-24m")), null);
    assert.ok(PLANS.filter((p) => p.providerId === "hkbn").every(hasCertifiedStaff));
    assert.ok(PLANS.filter((p) => p.providerId === "hgc").every((p) => !hasCertifiedStaff(p)));

    for (const p of [plan98, plan128, plan158]) {
      assert.doesNotMatch(JSON.stringify(p), /保證|最平/);
      assert.equal(p.perks.includes("可加購每月 HK$68 換購指定家電（須符合資格）"), false);
    }
  });
});

describe("Netvigator private 1000M $128", () => {
  const MOVE = "搬遷費津貼 HK$1,000";
  const NOWTV = "Now TV 體驗組合或國際新聞組合（智能電視版）；可加 HK$38 升級機頂盒";
  const FTTH_LIMITS = "可選擇先安裝後啟動服務（最長 365 日）。實際覆蓋視乎個別樓宇而定。";

  it("adds a private-only $128 twin and leaves the public $128 card unchanged", () => {
    const private128 = plan("netvigator-ftth-1000-private-36m-128");
    assert.equal(private128.id, "netvigator-ftth-1000-private-36m-128");
    assert.equal(private128.providerId, "netvigator");
    assert.equal(private128.category, "broadband");
    assert.equal(private128.name, "私人樓宇 1000M 光纖（36 個月＋Wi-Fi 6）");
    assert.equal(private128.monthlyFee, 128);
    assert.equal(private128.freeMonths, 0);
    assert.equal(private128.contractMonths, 36);
    assert.equal(private128.speedMbps, 1000);
    assert.equal(private128.install, "豁免安裝費");
    assert.deepEqual(private128.housing, ["private"]);
    assert.equal(private128.housing.includes("public"), false);
    assert.equal(private128.housing.includes("hos"), false);
    assert.equal(private128.network, "光纖入屋");
    assert.deepEqual(private128.perks, [
      "12 個月 HBO Max 標準版",
      "包 Linksys EA9350 Wi-Fi 6 路由器",
      MOVE,
      NOWTV,
    ]);
    assert.equal(private128.limits, FTTH_LIMITS);
    assert.equal(private128.bestFor, "適合私人樓宇、需要 1000M 光纖之住戶");
    assert.doesNotMatch(private128.bestFor, /公屋|居屋/);
    assert.equal(private128.quotePick, undefined);
    assert.equal(private128.hot, undefined);
    assert.equal(private128.latestOffer, undefined);
    assert.equal(private128.perks.includes("送 Now TV 頻道"), false);
    assert.equal(private128.perks.includes("豁免搬遷費"), false);
    assert.equal(private128.perks.includes("可加購每月 HK$68 換購指定家電（須符合資格）"), false);
    assert.equal(toEnglish(private128.name), "Private 1000M fibre (36 months + Wi-Fi 6)");
    assert.equal(toEnglish(private128.perks[0]), "12 months HBO Max Standard");
    assert.equal(toEnglish(private128.perks[1]), "Includes a Linksys EA9350 Wi-Fi 6 router");

    const public128 = plan("netvigator-ftth-1000-public-36m-128");
    assert.equal(public128.name, "公居屋 1000M 光纖（36 個月＋Wi-Fi 6）");
    assert.match(public128.name, /公居屋/);
    assert.equal(public128.monthlyFee, 128);
    assert.deepEqual(public128.housing, ["public", "hos"]);
    assert.equal(public128.quotePick, undefined);
    assert.equal(public128.hot, undefined);
    assert.equal(public128.bestFor, "適合公屋或居屋、需要 1000M 光纖之住戶");
    assert.deepEqual(public128.perks, [
      "12 個月 HBO Max 標準版",
      "包 Linksys EA9350 Wi-Fi 6 路由器",
      MOVE,
      NOWTV,
    ]);
    assert.equal(toEnglish(public128.name), "Public/HOS 1000M fibre (36 months + Wi-Fi 6)");
    assert.deepEqual(private128.perks, public128.perks);
    assert.equal(private128.install, public128.install);
    assert.equal(private128.monthlyFee, public128.monthlyFee);
    assert.equal(private128.contractMonths, public128.contractMonths);

    const private118 = plan("netvigator-ftth-1000-private-36m-118");
    assert.equal(private118.name, "私人樓宇 1000M 光纖（36 個月＋路由器）");
    assert.equal(private118.monthlyFee, 108);
    assert.deepEqual(private118.housing, ["private"]);
    assert.equal(private118.quotePick, undefined);
  });
});

describe("Netvigator exclusive-private 1000M $186", () => {
  const NAME = "獨家私人樓宇 1000M 光纖＋Wi-Fi 6 路由器＋家居電話＋手提電話服務";
  const PERKS = [
    "送指定 Wi-Fi 6 路由器",
    "家居固網電話",
    "Now TV 體驗組合或國際新聞組合（智能電視版）；可加 HK$38 升級機頂盒",
    "搬遷費津貼 HK$1,000",
  ];
  const LIMITS = "可選擇先安裝後啟動服務（最長 365 日）。實際覆蓋視乎個別樓宇而定。";

  it("keeps the 24-month card and adds a 36-month twin at the same fee", () => {
    const plan24 = plan("netvigator-ftth-1000-private-24m");
    const plan36 = plan("netvigator-ftth-1000-exclusive-36m-186");

    for (const row of [plan24, plan36]) {
      assert.equal(row.providerId, "netvigator");
      assert.equal(row.category, "broadband");
      assert.equal(row.name, NAME);
      assert.equal(row.monthlyFee, 186);
      assert.equal(row.freeMonths, 0);
      assert.equal(row.speedMbps, 1000);
      assert.equal(row.install, "豁免安裝費");
      assert.deepEqual(row.housing, ["private"]);
      assert.equal(row.network, "光纖入屋");
      assert.deepEqual(row.perks, PERKS);
      assert.equal(row.limits, LIMITS);
      assert.equal(row.bestFor, "適合私人樓宇、需要 Wi-Fi 6 及家居電話之住戶");
      assert.equal(row.hot, undefined);
      assert.equal(toEnglish(row.name), "Exclusive private 1000M fibre + Wi-Fi 6 router + home phone + mobile phone service");
    }

    assert.equal(plan24.contractMonths, 24);
    assert.equal(plan36.contractMonths, 36);
    assert.equal(plan24.perks[1], "家居固網電話");
    assert.equal(plan36.perks[1], "家居固網電話");

    const cheap36 = plan("netvigator-ftth-1000-private-36m");
    assert.equal(cheap36.name, "私人樓宇 1000M 光纖（36 個月＋家居電話）");
    assert.equal(cheap36.monthlyFee, 98);
    assert.equal(cheap36.contractMonths, 36);
    assert.equal(cheap36.hot, true);
    assert.deepEqual(cheap36.perks, [
      "家居固網電話",
      PERKS[2],
      PERKS[3],
      "可加 HK$10 選配 Linksys EA9350 Wi-Fi 6 路由器",
    ]);

    const upgrade36 = plan("netvigator-ftth-1000-private-36m-198");
    assert.equal(upgrade36.name, "指定私人樓宇1000M光纖優惠");
    assert.equal(upgrade36.monthlyFee, 198);
    assert.equal(upgrade36.contractMonths, 36);
  });
});

describe("Netvigator designated-private 1000M $198", () => {
  const NAME = "指定私人樓宇1000M光纖優惠";
  const PERKS = [
    "Now TV 體驗組合或國際新聞組合（智能電視版）；可加 HK$38 升級機頂盒",
    "搬遷費津貼 HK$1,000",
    "新客戶可加每月 HK$98 升級 2500M",
  ];
  const LIMITS = "可選擇先安裝後啟動服務（最長 365 日）。實際覆蓋視乎個別樓宇而定。";

  it("keeps the 36-month card and adds a 24-month twin at the same fee", () => {
    const plan36 = plan("netvigator-ftth-1000-private-36m-198");
    const plan24 = plan("netvigator-ftth-1000-specified-24m-198");

    for (const row of [plan24, plan36]) {
      assert.equal(row.providerId, "netvigator");
      assert.equal(row.category, "broadband");
      assert.equal(row.name, NAME);
      assert.equal(row.monthlyFee, 198);
      assert.equal(row.freeMonths, 0);
      assert.equal(row.speedMbps, 1000);
      assert.equal(row.install, "豁免安裝費");
      assert.deepEqual(row.housing, ["private"]);
      assert.equal(row.network, "光纖入屋");
      assert.deepEqual(row.perks, PERKS);
      assert.equal(row.limits, LIMITS);
      assert.equal(row.bestFor, "適合私人樓宇、可升級 2500M 之住戶");
      assert.equal(row.hot, undefined);
      assert.equal(toEnglish(row.name), "Designated private-building 1000M fibre offer");
    }

    assert.equal(plan24.contractMonths, 24);
    assert.equal(plan36.contractMonths, 36);
    assert.equal(plan36.id, "netvigator-ftth-1000-private-36m-198");
    assert.equal(plan24.id, "netvigator-ftth-1000-specified-24m-198");
    assert.notEqual(plan24.id, "netvigator-ftth-1000-private-24m");
    assert.notEqual(plan36.id, "netvigator-ftth-1000-exclusive-36m-186");

    const exclusive24 = plan("netvigator-ftth-1000-private-24m");
    assert.equal(exclusive24.monthlyFee, 186);
    assert.equal(exclusive24.contractMonths, 24);
    assert.equal(exclusive24.name, "獨家私人樓宇 1000M 光纖＋Wi-Fi 6 路由器＋家居電話＋手提電話服務");

    const exclusive36 = plan("netvigator-ftth-1000-exclusive-36m-186");
    assert.equal(exclusive36.monthlyFee, 186);
    assert.equal(exclusive36.contractMonths, 36);

    const private118 = plan("netvigator-ftth-1000-private-36m-118");
    assert.equal(private118.monthlyFee, 108);
    assert.equal(private118.name, "私人樓宇 1000M 光纖（36 個月＋路由器）");
  });
});

describe("Netvigator exclusive-private 2500M $244", () => {
  const NAME = "獨家私人樓宇 2500M 光纖＋Wi-Fi 7 路由器＋家居電話＋手提電話服務";
  const PERKS = [
    "送指定 Wi-Fi 7 路由器",
    "家居固網電話",
    "Now TV 體驗組合或國際新聞組合（智能電視版）；可加 HK$38 升級機頂盒",
    "搬遷費津貼 HK$1,000",
  ];
  const LIMITS = "可選擇先安裝後啟動服務（最長 365 日）。實際覆蓋視乎個別樓宇而定。僅適用於指定獨家私人樓宇。";

  it("keeps the 24-month card and adds a 36-month twin at the same fee", () => {
    const plan24 = plan("netvigator-ftth-2500-private-24m");
    const plan36 = plan("netvigator-ftth-2500-exclusive-36m-244");

    for (const row of [plan24, plan36]) {
      assert.equal(row.providerId, "netvigator");
      assert.equal(row.category, "broadband");
      assert.equal(row.name, NAME);
      assert.equal(row.monthlyFee, 244);
      assert.equal(row.freeMonths, 0);
      assert.equal(row.speedMbps, 2500);
      assert.equal(row.install, "豁免安裝費");
      assert.deepEqual(row.housing, ["private"]);
      assert.equal(row.network, "光纖入屋");
      assert.deepEqual(row.perks, PERKS);
      assert.equal(row.limits, LIMITS);
      assert.equal(row.bestFor, "適合指定獨家私人樓宇、需要 2500M 光纖及家居電話之住戶");
      assert.equal(row.hot, undefined);
      assert.equal(
        toEnglish(row.name),
        "Exclusive private 2500M fibre + Wi-Fi 7 router + home phone + mobile phone service",
      );
    }

    assert.equal(plan24.contractMonths, 24);
    assert.equal(plan36.contractMonths, 36);
    assert.equal(plan24.perks[1], "家居固網電話");
    assert.equal(plan36.perks[1], "家居固網電話");
    assert.equal(plan24.id, "netvigator-ftth-2500-private-24m");
    assert.equal(plan36.id, "netvigator-ftth-2500-exclusive-36m-244");

    assert.equal(getPlan("netvigator-ftth-2500-private-36m"), undefined);
    assert.notEqual(plan36.id, "netvigator-ftth-2500-private-36m-176");

    const disney36 = plan("netvigator-ftth-2500-private-36m-176");
    assert.equal(disney36.monthlyFee, 178);
    assert.equal(disney36.name, "私人樓宇 2500M 光纖（36 個月＋Wi-Fi 7）");
    assert.equal(disney36.contractMonths, 36);
    assert.deepEqual(disney36.perks, [
      "12 個月 HBO Max 標準版",
      "包 Wi-Fi 7 二合一路由器",
      "送 Now TV 頻道",
      "豁免搬遷費",
      "可加購每月 HK$68 換購指定家電（須符合資格）",
    ]);
  });
});

describe("HKBN 2.5Gbps / 5Gbps 24-month GigaFast cards", () => {
  it("lists the four screenshot plans and keeps loan vs gift routers distinct", () => {
    const loan = plan("hkbn-ftth-2500-24m-169-eb610v");
    assert.equal(loan.monthlyFee, 169);
    assert.equal(loan.contractMonths, 24);
    assert.equal(loan.speedMbps, 2500);
    assert.equal(loan.install, "豁免安裝費（原價 HK$680）");
    assert.equal(loan.prepaid, "須預繳 HK$200，服務開始計起第 1 至第 4 個月每月回贈 HK$50");
    assert.ok(loan.perks.includes("借用 TP-Link Aginet EB610v 路由器（24 個月，合約後須歸還）"));
    assert.equal(loan.quotePick, undefined);

    const mesh = plan("hkbn-ftth-2500-24m-189-be25");
    assert.equal(mesh.monthlyFee, 189);
    assert.equal(mesh.speedMbps, 2500);
    assert.ok(mesh.perks.includes("送 TP-Link Deco BE25 兩件裝 Wi-Fi 7 路由器（24 個月，合約後無須歸還）"));

    const phone = plan("hkbn-ftth-5000-24m-349-phone");
    assert.equal(phone.monthlyFee, 349);
    assert.equal(phone.speedMbps, 5000);
    assert.equal(phone.prepaid, "須預繳 HK$200，服務開始計起第 1 至第 4 個月每月回贈 HK$50");
    assert.ok(phone.perks.includes("SAFE 網絡安全防護及防毒軟件 6 個月"));
    assert.equal(phone.perks.some((item) => item.includes("路由器")), false);

    const ge550 = plan("hkbn-ftth-5000-24m-399-ge550");
    assert.equal(ge550.monthlyFee, 399);
    assert.equal(ge550.speedMbps, 5000);
    assert.ok(ge550.perks.includes("送 TP-Link Archer GE550 Wi-Fi 7 路由器（24 個月，合約後無須歸還）"));

    assert.equal(plan("hkbn-ftth-2500-24m-149").monthlyFee, 149);
    assert.equal(plan("hkbn-ftth-5000").monthlyFee, 249);
    assert.equal(plan("hkbn-ftth-5000").unpublished, true);
    assert.equal(filterPlans({ cat: "broadband" }).some((row) => row.id === "hkbn-ftth-5000"), false);
    assert.equal(toEnglish(loan.perks[0]), "Loan TP-Link Aginet EB610v router (24 months, return after contract)");
    assert.equal(
      toEnglish(mesh.perks[0]),
      "Includes TP-Link Deco BE25 two-pack Wi-Fi 7 router (24 months, keep after contract)",
    );
  });
});

describe("HKBN 2.5Gbps 12-month $218", () => {
  it("charges first-time HK$680 install without changing other plans", () => {
    const row = plan("hkbn-ftth-2500-12m-218");
    assert.equal(row.providerId, "hkbn");
    assert.equal(row.category, "broadband");
    assert.equal(row.name, "2.5Gbps 高速上網連 Wi-Fi 7（12 個月）");
    assert.equal(row.monthlyFee, 218);
    assert.equal(row.freeMonths, 0);
    assert.equal(row.contractMonths, 12);
    assert.equal(row.speedMbps, 2500);
    assert.equal(row.install, "首次需繳付 HK$680 安裝費");
    assert.deepEqual(row.housing, ["public", "hos", "private"]);
    assert.equal(row.network, "光纖入屋");
    assert.deepEqual(row.perks, [
      "送指定 TP-Link Archer BE230 Wi-Fi 7 路由器（12 個月）",
      "SAFE 網絡安全防護及防毒軟件 6 個月",
      "可選擇延遲服務生效日（最長 365 日）",
    ]);
    assert.equal(
      row.limits,
      "本計劃為自動續約。可選擇延遲服務生效日（最長 365 日）。適用於指定公屋、居屋及私人住宅。不適用於村屋。",
    );
    assert.equal(row.bestFor, "適合需要 2500M 光纖及 Wi-Fi 7 路由器之住戶");
    const installEn = toEnglish(row.install);
    assert.equal(installEn, "First payment: HK$680 installation fee");
    assert.doesNotMatch(installEn, /waived|豁免/i);
    assert.equal(toEnglish("豁免安裝費（原價 HK$680）"), "Installation waived (was HK$680)");

    const waived = PLANS.filter((p) => p.install === "豁免安裝費（原價 HK$680）");
    assert.ok(waived.length >= 1);
    assert.equal(waived.some((p) => p.id === "hkbn-ftth-2500-12m-218"), false);
    assert.equal(
      PLANS.filter((p) => p.install === "首次需繳付 HK$680 安裝費").map((p) => p.id).join(),
      "hkbn-ftth-2500-12m-218",
    );
    assert.equal(
      PLANS.filter((p) => p.category === "broadband" && p.id !== "hkbn-ftth-2500-12m-218").every(
        (p) => p.install !== "首次需繳付 HK$680 安裝費",
      ),
      true,
    );
  });
});

describe("HKBN home fibre SAFE", () => {
  it("adds 6 months SAFE to every HKBN home fibre plan once", () => {
    const fibre = PLANS.filter((row) => row.providerId === "hkbn" && row.category === "broadband");
    assert.ok(fibre.length >= 10);
    for (const row of fibre) {
      const hits = planPerks(row).filter((perk) => /SAFE/i.test(perk));
      assert.equal(hits.length, 1, row.id);
      assert.match(hits[0], /SAFE 網絡安全防護及防毒軟件/);
    }
    const other = PLANS.filter((row) => row.providerId === "hkbn" && row.category !== "broadband");
    assert.equal(other.some((row) => planPerks(row).some((perk) => perk === "SAFE 網絡安全防護及防毒軟件 6 個月" && !row.perks.includes(perk))), false);
  });
});

describe("HGC village broadband install waiver", () => {
  const WAIVED_IDS = [
    "hgc-village-1g-phone-24m",
    "hgc-village-1g-router-30m",
    "hgc-village-2g-24m",
    "hgc-village-2g-tv-30m",
    "hgc-village-2g-wifi6-30m",
    "hgc-village-2g-wifi7-30m",
  ] as const;
  const HGC_VILLAGE_LIMITS =
    "僅適用於指定村屋地址。馬灣或若干指定村落未必享有額外特別優惠，詳情請向當值銷售員查詢。不適用於公屋、居屋及私人樓宇。實際覆蓋須核對門牌。";

  it("waives install on six HGC village plans without sweeping any other install", () => {
    const expected = [
      {
        id: "hgc-village-1g-phone-24m",
        name: "村屋 1G 連電話（24 個月）",
        monthlyFee: 319,
        contractMonths: 24,
        speedMbps: 1000,
        perks: [
          "家居／寬頻電話服務",
          "24 個月 100 分鐘 hgc on air Wi-Fi",
          "1GB 電郵儲存量",
          "豁免搬遷費",
        ],
        bestFor: "適合村屋、需要 1G 光纖及電話之住戶",
      },
      {
        id: "hgc-village-1g-router-30m",
        name: "村屋 1G 連路由器＋電話（30 個月）",
        monthlyFee: 329,
        contractMonths: 30,
        speedMbps: 1000,
        perks: [
          "送 TP-Link EX141 路由器",
          "家居／寬頻電話服務",
          "30 個月 100 分鐘 hgc on air Wi-Fi",
          "1GB 電郵儲存量",
          "豁免搬遷費",
        ],
        bestFor: "適合村屋、需要路由器之住戶",
      },
      {
        id: "hgc-village-2g-24m",
        name: "村屋 2G 純寬頻（24 個月）",
        monthlyFee: 329,
        contractMonths: 24,
        speedMbps: 2000,
        perks: ["24 個月 100 分鐘 hgc on air Wi-Fi", "1GB 電郵儲存量", "豁免搬遷費"],
        bestFor: "適合村屋、需要 2G 光纖之住戶",
      },
      {
        id: "hgc-village-2g-tv-30m",
        name: "村屋 2G 連電視娛樂（30 個月）",
        monthlyFee: 329,
        contractMonths: 30,
        speedMbps: 2000,
        perks: [
          "送 24 個月 myTV SUPER 組合（基本、TVB 外購節目、精選基本、跨屏幕同時睇）",
          "30 個月 100 分鐘 hgc on air Wi-Fi",
          "1GB 電郵儲存量",
          "豁免搬遷費",
        ],
        bestFor: "適合村屋、需要影視娛樂之住戶",
      },
      {
        id: "hgc-village-2g-wifi6-30m",
        name: "村屋 2G 連 Wi-Fi 6＋電話（30 個月）",
        monthlyFee: 349,
        contractMonths: 30,
        speedMbps: 2000,
        perks: [
          "送 TP-Link Wi-Fi 6 路由器",
          "家居／寬頻電話服務",
          "30 個月 100 分鐘 hgc on air Wi-Fi",
          "1GB 電郵儲存量",
          "豁免搬遷費",
        ],
        bestFor: "適合村屋、需要 Wi-Fi 6 之住戶",
      },
      {
        id: "hgc-village-2g-wifi7-30m",
        name: "村屋 2G 連 Wi-Fi 7＋電話（30 個月）",
        monthlyFee: 359,
        contractMonths: 30,
        speedMbps: 2000,
        perks: [
          "送 TP-Link Wi-Fi 7 旗艦路由器",
          "家居／寬頻電話服務",
          "30 個月 100 分鐘 hgc on air Wi-Fi",
          "1GB 電郵儲存量",
          "豁免搬遷費",
        ],
        bestFor: "適合村屋、需要 Wi-Fi 7 之住戶",
      },
    ];

    assert.equal(toEnglish("豁免安裝費"), "Installation waived");

    for (const spec of expected) {
      const row = plan(spec.id);
      assert.equal(row.providerId, "hgc");
      assert.equal(row.category, "broadband");
      assert.equal(row.name, spec.name);
      assert.equal(row.monthlyFee, spec.monthlyFee);
      assert.equal(row.freeMonths, 0);
      assert.equal(row.contractMonths, spec.contractMonths);
      assert.equal(row.speedMbps, spec.speedMbps);
      assert.equal(row.install, "豁免安裝費");
      assert.equal(toEnglish(row.install), "Installation waived");
      assert.deepEqual(row.housing, ["village"]);
      assert.equal(row.network, "光纖入屋");
      assert.equal(row.prepaid, "須預繳 HK$300");
      assert.deepEqual(row.perks, spec.perks);
      assert.equal(row.limits, HGC_VILLAGE_LIMITS);
      assert.match(row.limits ?? "", /實際覆蓋須核對門牌/);
      assert.doesNotMatch(row.limits ?? "", /實際覆蓋須另行核對/);
      assert.equal(row.bestFor, spec.bestFor);
    }

    assert.deepEqual(
      PLANS.filter((p) => p.install === "須另行核對").map((p) => p.id),
      [],
    );
    assert.deepEqual(
      PLANS.filter((p) => WAIVED_IDS.includes(p.id as (typeof WAIVED_IDS)[number])).map((p) => p.id),
      [...WAIVED_IDS],
    );

    const limitsWithConfirm = PLANS.filter((p) => p.limits?.includes("實際覆蓋須另行核對"));
    assert.ok(limitsWithConfirm.length >= 1);
    assert.ok(limitsWithConfirm.every((p) => p.providerId === "hkbn"));
    assert.ok(limitsWithConfirm.every((p) => !WAIVED_IDS.includes(p.id as (typeof WAIVED_IDS)[number])));

    const student = plan("hgc-ftth-1000-student");
    assert.equal(student.install, "安裝費 HK$180");
    assert.equal(student.monthlyFee, 149);
    assert.equal(student.name, "留學生 1000M（12 個月）");

    const otherHgc = PLANS.filter((p) => p.providerId === "hgc" && !WAIVED_IDS.includes(p.id as (typeof WAIVED_IDS)[number]));
    assert.ok(otherHgc.length >= 1);
    assert.ok(otherHgc.every((p) => p.install !== "須另行核對"));

    const hkbnVillage = plan("hkbn-village-200-27m");
    assert.equal(hkbnVillage.install, "豁免安裝費（原價 HK$680）");
    assert.match(hkbnVillage.limits ?? "", /實際覆蓋須另行核對/);
    assert.match(hkbnVillage.limits ?? "", /HGC 已有光纖覆蓋嘅村屋不適用/);
    assert.match(toEnglish(hkbnVillage.limits ?? ""), /Not for villages with HGC fibre coverage/);

    const village2500Upgrade = plan("hkbn-village-2500-upgrade");
    assert.equal(village2500Upgrade.monthlyFee, 378);
    assert.equal(village2500Upgrade.freeMonths, 3);
    assert.equal(village2500Upgrade.contractMonths, 27);
    assert.equal(averageFee(village2500Upgrade), 336);
    assert.ok(village2500Upgrade.perks.some((perk) => perk.includes("必須加購路由器")));
    assert.ok(village2500Upgrade.perks.some((perk) => perk.includes("每月 HK$46")));
    assert.ok(village2500Upgrade.perks.some((perk) => perk.includes("只繳 24 個月")));
    assert.ok(village2500Upgrade.perks.some((perk) => perk.includes("HK$1,104")));
    assert.ok(village2500Upgrade.perks.some((perk) => perk.includes("TP-Link BE230")));
    assert.ok(!village2500Upgrade.perks.some((perk) => perk.startsWith("送 TP-Link BE230")));

    const netvigatorVillage = plan("netvigator-ftth-1000-village-36m");
    assert.equal(netvigatorVillage.install, "豁免安裝費");
    assert.match(netvigatorVillage.limits ?? "", /實際覆蓋須核對門牌/);
    assert.equal(
      toEnglish(HGC_VILLAGE_LIMITS),
      "Selected village-house addresses only. Ma Wan or certain villages may not have extra promotions; ask the on-duty sales adviser. Not for public housing, HOS or private buildings. Coverage must be checked against the exact address.",
    );
  });
});

describe("HGC village coverage lock", () => {
  function hgcVillagePlans(estate?: string) {
    return filterPlans({ cat: "broadband", housing: "village", estate }).filter((row) => isHgcVillage(row));
  }

  it("lists 212 May 2026 coverage villages and matches every row in the catalogue", () => {
    assert.equal(HGC_VILLAGE_COVERAGE.length, 212);
    assert.equal(new Set(HGC_VILLAGE_COVERAGE.map((row) => row.id)).size, 212);
    assert.equal(HGC_VILLAGE_UNMATCHED.length, 0);
    assert.ok(
      PLANS.filter((row) => isHgcVillage(row)).every((row) => !row.onlyEstates?.length),
    );
  });

  it("keeps HGC on the generic village list and on listed villages only", () => {
    assert.equal(hgcVillagePlans(undefined).length, 6);
    assert.equal(estateHasHgcVillageCoverage(undefined), true);

    const listed = [
      "吉慶圍",
      "錦田吉慶圍",
      "大生圍",
      "八鄉上村",
      "上村",
      "楊屋村嘉樂園",
      "八鄉河背",
      "馬灣涌",
      "沙頭角瓦窰頭",
      "上村 - 祠堂村",
    ];
    for (const name of listed) {
      assert.equal(estateHasHgcVillageCoverage(name), true, name);
      assert.equal(hgcVillagePlans(name).length, 6, name);
    }

    const outside = ["屏山楊屋村", "楊屋村", "元朗南邊圍", "河背村", "瓦窰頭", "天耀邨"];
    for (const name of outside) {
      assert.equal(estateHasHgcVillageCoverage(name), false, name);
      assert.equal(hgcVillagePlans(name).length, 0, name);
    }

    const pingShan = filterPlans({ cat: "broadband", housing: "village", estate: "屏山楊屋村" });
    assert.equal(pingShan.some((row) => isHgcVillage(row)), false);
    assert.ok(pingShan.some((row) => row.providerId === "hkbn"));
    assert.ok(pingShan.some((row) => isNetvigatorVillage(row)));
  });

  it("hides every HKBN village plan on HGC-covered villages and keeps them elsewhere", () => {
    const hkbnVillageCount = PLANS.filter((row) => isHkbnVillage(row)).length;
    assert.equal(hkbnVillageCount, 7);
    assert.equal(estateBlocksHkbnVillage(undefined), false);
    assert.equal(estateBlocksHkbnVillage(""), false);

    const generic = filterPlans({ cat: "broadband", housing: "village" });
    assert.equal(generic.filter((row) => isHkbnVillage(row)).length, hkbnVillageCount);

    const listed = ["吉慶圍", "錦田吉慶圍", "大生圍", "八鄉上村", "馬灣涌", "上村 - 祠堂村"];
    for (const name of listed) {
      assert.equal(estateBlocksHkbnVillage(name), true, name);
      const rows = filterPlans({ cat: "broadband", housing: "village", estate: name });
      assert.equal(rows.some((row) => isHkbnVillage(row)), false, name);
      assert.equal(rows.filter((row) => isHgcVillage(row)).length, 6, name);
      assert.ok(rows.some((row) => isNetvigatorVillage(row)), name);
    }

    const outside = ["屏山楊屋村", "楊屋村", "元朗南邊圍", "天耀邨"];
    for (const name of outside) {
      assert.equal(estateBlocksHkbnVillage(name), false, name);
    }
    const pingShan = filterPlans({ cat: "broadband", housing: "village", estate: "屏山楊屋村" });
    assert.equal(pingShan.filter((row) => isHkbnVillage(row)).length, hkbnVillageCount);
    assert.equal(pingShan.some((row) => isHgcVillage(row)), false);

    const cmhkVillageCount = PLANS.filter((row) => isCmhkVillage(row)).length;
    assert.equal(cmhkVillageCount, 2);
    assert.equal(generic.filter((row) => isCmhkVillage(row)).length, cmhkVillageCount);
    for (const name of listed) {
      const rows = filterPlans({ cat: "broadband", housing: "village", estate: name });
      assert.equal(rows.some((row) => isCmhkVillage(row)), false, name);
    }
    assert.equal(pingShan.filter((row) => isCmhkVillage(row)).length, cmhkVillageCount);
  });
});

describe("CMHK mobile catalogue", () => {
  it("lists the twenty reference monthly plans", () => {
    const ids = PLANS.filter((p) => p.category === "mobile" && p.providerId === "cmhk").map((p) => p.id);
    assert.deepEqual(ids, [
      "cmhk-slash-5g-30-98",
      "cmhk-slash-5g-10-78",
      "cmhk-5g-trial-20-98",
      "cmhk-5g-trial-10-3hk-68",
      "cmhk-42m-10-5-98",
      "cmhk-42m-3gb-38",
      "cmhk-21m-3-3-38",
      "cmhk-elder-care-6gb-38",
      "cmhk-elder-5g-10-78",
      "cmhk-elder-5g-30-98",
      "cmhk-elder-5g-10-hkcn-99",
      "cmhk-slash-5g-50-138",
      "cmhk-slash-5g-100-178",
      "cmhk-5g-ultimate-50-129-24m",
      "cmhk-5g-ultimate-50-129-36m",
      "cmhk-5g-limited-50-129",
      "cmhk-5g-limited-100-149",
      "cmhk-5g-limited-60-98-youth",
      "cmhk-5g-limited-4places-50-149",
      "cmhk-5g-limited-4places-50-209",
      "cmhk-5g-ultimate-100-149",
      "cmhk-5g-ultimate-200-199",
      "cmhk-5g-2places-20-youth-139",
      "cmhk-5g-2places-50-179",
      "cmhk-5g-gba-15-cny-198",
    ]);
    const slash30 = plan("cmhk-slash-5g-30-98");
    assert.equal(slash30.monthlyFee, 98);
    assert.equal(slash30.dataGb, 30);
    assert.equal(slash30.voice, "本地通話無限");
    assert.match(slash30.fupNote ?? "", /1Mbps/);
    assert.match(slash30.roaming ?? "", /中澳 3GB/);
    assert.match(slash30.portInPerk ?? "", /60GB/);
    assert.match(slash30.limits ?? "", /每一實際使用人只可辦理一個計劃/);
    const fortyTwo = plan("cmhk-42m-10-5-98");
    assert.equal(fortyTwo.monthlyFee, 98);
    assert.equal(fortyTwo.dataGb, 30);
    assert.equal(fortyTwo.voice, "本地 3,000 分鐘");
    assert.match(fortyTwo.fupNote ?? "", /2Mbps/);
    const lowUse = plan("cmhk-42m-3gb-38");
    assert.equal(lowUse.voice, "本地 3,000 分鐘");
    assert.match(lowUse.fupNote ?? "", /128kbps/);
    for (const id of ["cmhk-42m-3gb-38", "cmhk-21m-3-3-38"]) {
      const row = plan(id);
      assert.equal(row.monthlyFee, 38);
      assert.equal(`${row.limits ?? ""} ${row.perks.join(" ")}`.includes("2026/09/30"), false);
    }
    const elder = plan("cmhk-elder-care-6gb-38");
    assert.match(elder.limits ?? "", /綜援或長者生活津貼/);
    assert.match(elder.perks.join(" "), /豁免每月行政費/);
    const ultimate36 = plan("cmhk-5g-ultimate-50-129-36m");
    assert.equal(ultimate36.freeMonths, 6);
    assert.equal(ultimate36.contractMonths, 36);
    const limited = plan("cmhk-5g-limited-50-129");
    assert.equal(limited.monthlyFee, 129);
    assert.equal(limited.freeMonths, 6);
    assert.equal(limited.contractMonths, 36);
    assert.equal(limited.rebate, 400);
    assert.equal(limited.dataGb, 50);
    assert.equal(limited.quotePick, true);
    assert.equal(limited.latestOffer, true);
    assert.equal(averageFee(limited), 96.4);
    assert.match(limited.roaming ?? "", /9GB/);
    assert.ok(limited.perks.includes("送 HK$400 月費回贈"));
    assert.equal(limited.portInPerk, "轉台可豁免每月行政費 HK$18");
    const limited100 = plan("cmhk-5g-limited-100-149");
    assert.equal(limited100.monthlyFee, 149);
    assert.equal(limited100.freeMonths, 6);
    assert.equal(limited100.contractMonths, 36);
    assert.equal(limited100.rebate, 400);
    assert.equal(limited100.dataGb, 100);
    assert.equal(limited100.quotePick, true);
    assert.equal(limited100.latestOffer, true);
    assert.equal(averageFee(limited100), 113.1);
    assert.match(limited100.roaming ?? "", /10GB/);
    assert.ok(limited100.perks.includes("送 HK$400 月費回贈"));
    assert.equal(limited100.portInPerk, "轉台可豁免每月行政費 HK$18");
    const limitedYouth = plan("cmhk-5g-limited-60-98-youth");
    assert.equal(limitedYouth.monthlyFee, 98);
    assert.equal(limitedYouth.freeMonths, 0);
    assert.equal(limitedYouth.contractMonths, 24);
    assert.equal(limitedYouth.rebate, 500);
    assert.equal(limitedYouth.dataGb, 60);
    assert.equal(limitedYouth.quotePick, true);
    assert.equal(limitedYouth.latestOffer, true);
    assert.equal(averageFee(limitedYouth), 77.2);
    assert.match(limitedYouth.roaming ?? "", /3GB/);
    assert.match(limitedYouth.limits ?? "", /18 至 29 歲/);
    assert.ok(limitedYouth.perks.includes("送 HK$500 月費回贈"));
    assert.equal(limitedYouth.portInPerk, "轉台可豁免每月行政費 HK$18");
    assert.equal(limited.voice, "本地無限通話");
    assert.equal(limited100.voice, "本地無限通話");
    assert.equal(limitedYouth.voice, "本地無限通話");
    const fourPlaces24 = plan("cmhk-5g-limited-4places-50-149");
    assert.equal(fourPlaces24.monthlyFee, 149);
    assert.equal(fourPlaces24.freeMonths, 0);
    assert.equal(fourPlaces24.contractMonths, 24);
    assert.equal(fourPlaces24.dataGb, 50);
    assert.equal(fourPlaces24.quotePick, true);
    assert.equal(fourPlaces24.latestOffer, true);
    assert.equal(fourPlaces24.voice, "本地無限通話");
    assert.match(fourPlaces24.roaming ?? "", /中港澳台/);
    assert.ok(fourPlaces24.perks.includes("送一卡兩號"));
    assert.equal(fourPlaces24.portInPerk, "轉台可豁免每月行政費 HK$18");
    const fourPlaces36 = plan("cmhk-5g-limited-4places-50-209");
    assert.equal(fourPlaces36.monthlyFee, 209);
    assert.equal(fourPlaces36.freeMonths, 6);
    assert.equal(fourPlaces36.contractMonths, 36);
    assert.equal(fourPlaces36.dataGb, 50);
    assert.equal(fourPlaces36.quotePick, true);
    assert.equal(fourPlaces36.latestOffer, true);
    assert.equal(averageFee(fourPlaces36), 174.2);
    assert.equal(fourPlaces36.voice, "本地無限通話");
    assert.match(fourPlaces36.roaming ?? "", /中港澳台/);
    assert.ok(fourPlaces36.perks.includes("送一卡兩號"));
    assert.ok(fourPlaces36.perks.includes("免 6 個月月費"));
    assert.equal(fourPlaces36.portInPerk, "轉台可豁免每月行政費 HK$18");
    const threeHk = plan("cmhk-5g-trial-10-3hk-68");
    assert.equal(threeHk.monthlyFee, 68);
    assert.match(threeHk.limits ?? "", /3香港轉台/);
    assert.match(threeHk.fupNote ?? "", /5Mbps/);
    const youthTwo = plan("cmhk-5g-2places-20-youth-139");
    assert.match(youthTwo.limits ?? "", /教職員/);
    assert.match(youthTwo.voice ?? "", /中港首 200 分鐘/);
    const cny = plan("cmhk-5g-gba-15-cny-198");
    assert.equal(cny.dataGb, 35);
    assert.match(cny.roaming ?? "", /大灣區/);
    assert.match(cny.fupNote ?? "", /384kbps/);
    assert.equal(cny.latestOffer, undefined);
  });
});

describe("iCable 1000M FTTH $58 48-month", () => {
  it("adds one $58 plan without changing the two $88 1000M cards", () => {
    const ids = PLANS.map((p) => p.id);
    assert.equal(ids.filter((id) => id === "icable-ftth-1000-48m-58").length, 1);
    assert.notEqual("icable-ftth-1000-48m-58", "icable-ftth-1000-public-48m");
    assert.notEqual("icable-ftth-1000-48m-58", "icable-ftth-1000-private-36m");

    const row = plan("icable-ftth-1000-48m-58");
    assert.equal(row.providerId, "icable");
    assert.equal(row.category, "broadband");
    assert.equal(row.id, "icable-ftth-1000-48m-58");
    assert.equal(row.name, "指定屋苑 1000M 光纖入屋（48 個月）");
    assert.equal(row.monthlyFee, 58);
    assert.equal(row.freeMonths, 0);
    assert.equal(row.contractMonths, 48);
    assert.equal(row.speedMbps, 1000);
    assert.equal(row.install, "豁免安裝費");
    assert.ok(Array.isArray(row.housing) && !row.housing.includes("village"));
    assert.deepEqual(row.housing, ["public", "hos", "private"]);
    assert.equal(row.network, "光纖入屋");
    assert.deepEqual(row.perks, ["豁免搬遷費"]);
    assert.equal(row.perks.length, 1);
    assert.doesNotMatch(row.perks.join(" "), /路由器|Now TV|電視/);
    assert.equal(row.hot, true);
    assert.equal(row.latestOffer, true);
    assert.equal(row.quotePick, true);
    assert.equal(row.bestFor, "適合公屋、居屋或私人樓宇、需要 1000M 光纖之住戶");
    assert.doesNotMatch(row.bestFor, /村屋/);
    assert.equal(row.limits, "適用於公屋、居屋及私人樓宇。不適用於村屋。");
    assert.doesNotMatch(row.limits ?? "", /覆蓋視乎|指定地址|保證/);
    assert.equal(row.portInPerk, undefined);
    assert.equal(row.prepaid, undefined);

    assert.equal(toEnglish(row.name), "Designated-estate 1000M FTTH (48 months)");
    assert.equal(toEnglish(row.perks[0]), "Relocation fee waived");
    assert.equal(toEnglish(row.bestFor), "For public housing, HOS or private buildings that need 1000M fibre");
    assert.equal(toEnglish(row.limits ?? ""), "Applies to public housing, HOS and private buildings. Not for village houses.");

    const public48 = plan("icable-ftth-1000-public-48m");
    assert.equal(public48.monthlyFee, 88);
    assert.equal(public48.freeMonths, 0);
    assert.equal(public48.contractMonths, 48);
    assert.equal(public48.speedMbps, 1000);
    assert.equal(public48.name, "公居屋 1000M 光纖（48 個月）");
    assert.deepEqual(public48.housing, ["public", "hos"]);
    assert.deepEqual(public48.perks, ["送 TP-Link EX141 路由器", "豁免搬遷費"]);
    assert.equal(public48.hot, undefined);
    assert.equal(public48.latestOffer, undefined);
    assert.equal(public48.quotePick, undefined);
    assert.equal(public48.bestFor, "適合公屋或居屋、需要 1000M 光纖之住戶");

    const private36 = plan("icable-ftth-1000-private-36m");
    assert.equal(private36.monthlyFee, 88);
    assert.equal(private36.freeMonths, 0);
    assert.equal(private36.contractMonths, 36);
    assert.equal(private36.speedMbps, 1000);
    assert.equal(private36.name, "私人樓宇 1000M 光纖（36 個月）");
    assert.deepEqual(private36.housing, ["private"]);
    assert.deepEqual(private36.perks, ["豁免搬遷費"]);
    assert.equal(private36.hot, undefined);
    assert.equal(private36.latestOffer, undefined);
    assert.equal(private36.quotePick, undefined);
    assert.equal(private36.bestFor, "適合私人樓宇、需要 1000M 光纖之住戶");

    const mytv = plan("icable-ftth-1000-mytv-36m-118");
    assert.equal(mytv.monthlyFee, 118);
    assert.equal(mytv.contractMonths, 36);
    assert.equal(mytv.speedMbps, 1000);
    assert.equal(mytv.install, "豁免安裝費");
    assert.deepEqual(mytv.housing, ["public", "hos", "private"]);
    assert.deepEqual(mytv.perks, ["36 個月 myTV Gold（智能電視版）", "豁免首次搬遷費"]);
    assert.equal(toEnglish(mytv.name), "1000M fibre + myTV Gold bundle (smart TV, 36 months)");
    assert.equal(toEnglish(mytv.perks[1]), "First relocation fee waived");

    const flash = plan("icable-ftth-1000-36m-58-flash");
    assert.equal(flash.monthlyFee, 58);
    assert.equal(flash.contractMonths, 36);
    assert.equal(flash.install, "豁免安裝費");
    assert.equal(flash.flashOffer, true);
    assert.equal(flash.quotePick, true);
    assert.equal(flash.deadline, "register");
    assert.equal(flash.offerEndsAt, "2026-11-17T23:59:59+08:00");
    assert.deepEqual(flash.housing, ["public", "hos", "private"]);
    assert.equal(registerByLabel(flash.offerEndsAt, "zh"), "須於 11 月 17 日前成功登記");
    assert.equal(registerByLabel(flash.offerEndsAt, "en"), "Must register successfully by 17 Nov");
    assert.equal(toEnglish(flash.name), "1000M FTTH flash offer (36 months)");
    assert.equal(filterPlans({ cat: "broadband", housing: "village" }).some((item) => item.id === flash.id), false);

    assert.deepEqual(
      PLANS.filter((p) => p.providerId === "icable" && p.category === "broadband").map((p) => p.id),
      [
        "icable-ftth-200-36m",
        "icable-ftth-1000-48m-58",
        "icable-ftth-1000-36m-58-flash",
        "icable-ftth-1000-private-36m",
        "icable-ftth-1000-public-48m",
        "icable-ftth-1000-public-36m",
        "icable-ftth-1000-mytv-36m-118",
        "icable-ftth-2000-private-36m",
        "icable-ftth-2000-public-36m",
        "icable-ftth-2000-public-24m",
      ],
    );
  });
});

describe("CMHK 1000M FTTH $98 36-month", () => {
  it("charges HK$98 with three free months, waived install, and a Quote pick", () => {
    const row = plan("cmhk-ftth-1000");
    assert.equal(row.providerId, "cmhk");
    assert.equal(row.category, "broadband");
    assert.equal(row.name, "1000M 光纖入屋（36 個月）");
    assert.equal(row.monthlyFee, 98);
    assert.equal(row.freeMonths, 3);
    assert.equal(row.rebate, undefined);
    assert.equal(row.contractMonths, 36);
    assert.equal(row.speedMbps, 1000);
    assert.equal(row.install, "豁免安裝費");
    assert.deepEqual(row.perks, ["第 2、第 5 及第 7 個月免月費"]);
    assert.equal(
      planPerks(row).at(-1),
      "首次辦理寬頻搬遷服務，可豁免搬遷費 HK$680 及 HK$400。豁免搬遷費只適用於同網搬遷（因應中國移動背後所提供的家居網絡供應商）。",
    );
    assert.equal(
      toEnglish(
        "首次辦理寬頻搬遷服務，可豁免搬遷費 HK$680 及 HK$400。豁免搬遷費只適用於同網搬遷（因應中國移動背後所提供的家居網絡供應商）。",
      ),
      "First-time broadband relocation: the HK$680 and HK$400 relocation fees are waived. The waiver applies only to a move on the same network, depending on the home-network provider behind China Mobile.",
    );
    assert.equal(planPerks(plan("cmhk-home5g-350-48-88")).some((perk) => perk.includes("搬遷費 HK$680")), false);
    assert.equal(toEnglish(row.perks[0]), "Months 2, 5 and 7 free");
    assert.doesNotMatch(row.perks.join(" "), /首/);
    assert.equal(row.quotePick, true);
    assert.deepEqual(row.housing, ["public", "hos", "private"]);
  });
});

describe("CMHK 1000M FTTH $88 36-month", () => {
  it("replaces the old 2500M card with 1000M at HK$88", () => {
    const row = plan("cmhk-ftth-2500");
    assert.equal(row.providerId, "cmhk");
    assert.equal(row.category, "broadband");
    assert.equal(row.name, "1000M 光纖入屋（36 個月）");
    assert.equal(row.monthlyFee, 88);
    assert.equal(row.freeMonths, 0);
    assert.equal(row.contractMonths, 36);
    assert.equal(row.speedMbps, 1000);
    assert.equal(row.install, "豁免安裝費");
    assert.deepEqual(row.housing, ["public", "hos", "private"]);
    assert.notEqual(plan("cmhk-ftth-1000").monthlyFee, 88);
  });
});

describe("CMHK 11.11 home fibre", () => {
  it("lists the 1000M and 2500M cards with the new badge, without cutting the broadband fee by the mobile rebate", () => {
    const m1000 = plan("cmhk-ftth-1000-36m-98-1111");
    assert.equal(m1000.monthlyFee, 98);
    assert.equal(m1000.freeMonths, 3);
    assert.equal(m1000.contractMonths, 36);
    assert.equal(m1000.speedMbps, 1000);
    assert.equal(m1000.rebate, undefined);
    assert.equal(averageFee(m1000), 89.8);
    assert.equal(cardHeadlineFee(m1000), 89.8);
    assert.equal(m1000.install, "豁免安裝費");
    assert.equal(m1000.double11Offer, true);
    assert.equal(m1000.quotePick, true);
    assert.equal(m1000.flashOffer, undefined);
    assert.deepEqual(m1000.housing, ["public", "hos", "private"]);
    assert.match(m1000.perks.join(" "), /HK\$20/);
    assert.match(m1000.perks.join(" "), /手機月費/);
    assert.match(m1000.perks.join(" "), /第 3、第 5 及第 7 個月/);
    assert.match(m1000.perks.join(" "), /myTV SUPER 12 個月/);
    assert.match(m1000.perks.join(" "), /50,000 MyLink/);
    assert.doesNotMatch(m1000.perks.join(" "), /30,000/);
    assert.match(m1000.limits ?? "", /11 月 19 日前成功申請/);
    assert.equal(m1000.offerEndsAt, "2026-11-19T23:59:59+08:00");
    assert.equal(toEnglish(m1000.name), "1000M 11.11 offer (36 months) with 50,000 MyLink points");
    assert.equal(filterPlans({ cat: "broadband", housing: "village" }).some((item) => item.id === m1000.id), false);

    const m2500 = plan("cmhk-ftth-2500-24m-148-1111");
    assert.equal(m2500.monthlyFee, 148);
    assert.equal(m2500.freeMonths, 3);
    assert.equal(averageFee(m2500), 129.5);
    assert.equal(cardHeadlineFee(m2500), 129.5);
    assert.equal(m2500.contractMonths, 24);
    assert.equal(m2500.speedMbps, 2500);
    assert.equal(m2500.install, "豁免安裝費");
    assert.equal(m2500.double11Offer, true);
    assert.equal(m2500.quotePick, true);
    assert.match(m2500.perks.join(" "), /BE230/);
    assert.match(m2500.perks.join(" "), /30,000 MyLink/);
    assert.match(m2500.perks.join(" "), /第 3、第 5 及第 7 個月/);
    assert.doesNotMatch(`${m2500.perks.join(" ")} ${m2500.limits}`, /只限 S|S 地址/);
    assert.match(m2500.limits ?? "", /11 月 19 日前成功申請/);
    assert.equal(m2500.offerEndsAt, "2026-11-19T23:59:59+08:00");
    assert.equal(toEnglish(m2500.name), "2500M 11.11 offer (24 months) with 30,000 MyLink points");
  });
});

describe("CMHK village 1000M $218", () => {
  it("adds a village-only 24-month card and keeps the public HK$98 plan", () => {
    const row = plan("cmhk-ftth-1000-village-24m-218");
    assert.equal(row.providerId, "cmhk");
    assert.equal(row.category, "broadband");
    assert.equal(row.name, "村屋 1000M 光纖（24 個月）");
    assert.equal(row.monthlyFee, 218);
    assert.equal(row.freeMonths, 0);
    assert.equal(row.contractMonths, 24);
    assert.equal(row.speedMbps, 1000);
    assert.equal(row.install, "豁免安裝費（原價 HK$680）");
    assert.deepEqual(row.housing, ["village"]);
    assert.equal(row.quotePick, undefined);
    assert.equal(row.latestOffer, true);
    assert.equal(row.limits, "指定地址優惠。僅適用於村屋。不適用於公屋、居屋及私人樓宇。HGC 已有光纖覆蓋嘅村屋不適用。實際覆蓋須核對門牌。");
    assert.equal(toEnglish(row.name), "Village 1000M fibre (24 months)");
    assert.equal(toEnglish(row.install), "Installation waived (was HK$680)");

    assert.equal(filterPlans({ cat: "broadband", housing: "village" }).some((item) => item.id === row.id), true);
    assert.equal(filterPlans({ cat: "broadband", housing: "public" }).some((item) => item.id === row.id), false);
    assert.equal(filterPlans({ cat: "broadband", housing: "private" }).some((item) => item.id === row.id), false);
    assert.equal(plan("cmhk-ftth-1000").monthlyFee, 98);
    const higher = plan("cmhk-ftth-1000-village-24m-378");
    assert.equal(higher.providerId, "cmhk");
    assert.equal(higher.monthlyFee, 378);
    assert.equal(higher.contractMonths, 24);
    assert.equal(higher.install, "豁免安裝費");
    assert.equal(higher.limits, "正價。僅適用於村屋。不適用於公屋、居屋及私人樓宇。HGC 已有光纖覆蓋嘅村屋不適用。實際覆蓋須核對門牌。");
    assert.deepEqual(higher.housing, ["village"]);
    assert.equal(filterPlans({ cat: "broadband", housing: "village" }).some((item) => item.id === higher.id), true);
    assert.equal(filterPlans({ cat: "broadband", housing: "public" }).some((item) => item.id === higher.id), false);
    assert.equal(cheapestVillageBroadbandPlan()?.id, "cmhk-ftth-1000-village-24m-218");
  });
});

describe("3HK mobile catalogue", () => {
  it("replaces the previous five cards with the twenty screenshot plans", () => {
    for (const id of ["three-45g-44", "three-5g-60-79", "three-5g-100-105", "three-5g-70-cga", "three-5g-200-145"]) {
      assert.equal(getPlan(id), undefined, id);
    }
    const ids = PLANS.filter((row) => row.providerId === "three" && row.category === "mobile").map((row) => row.id);
    assert.deepEqual(ids, [
      "three-45g-10-58",
      "three-5g-22-78",
      "three-5g-33-98",
      "three-45g-unl-116",
      "three-5g-cga-10-116",
      "three-5g-cga-20-128",
      "three-5g-cga-30-138",
      "three-5g-105-148",
      "three-5g-apac-10-158",
      "three-5g-cga-50-171",
      "three-5g-global-10-198",
      "three-5g-apac-20-208",
      "three-5g-apac-30-238",
      "three-5g-cga-70-257",
      "three-5g-apac-60-268",
      "three-5g-global-20-268",
      "three-5g-family-126-268",
      "three-5g-global-30-318",
      "three-5g-family-150-319",
      "three-5g-global-50-348",
    ]);
    const starter = plan("three-45g-10-58");
    assert.equal(starter.monthlyFee, 58);
    assert.equal(starter.contractMonths, 36);
    assert.equal(starter.dataGb, 10);
    assert.equal(starter.network, "4.5G");
    assert.equal(starter.voice, "本地 3,000 分鐘");
    assert.match(starter.roaming ?? "", /大灣區 2GB/);
    assert.match(starter.fupNote ?? "", /128kbps/);
    const stop = plan("three-5g-22-78");
    assert.equal(stop.monthlyFee, 78);
    assert.match(stop.fupNote ?? "", /用完即停/);
    const popular = plan("three-5g-33-98");
    assert.equal(popular.hot, true);
    assert.equal(popular.contractMonths, 28);
    assert.ok(popular.perks.some((perk) => perk.includes("15 個應用程式")));
    const unl = plan("three-45g-unl-116");
    assert.equal(unl.dataGb, undefined);
    assert.equal(unl.hot, true);
    assert.ok(unl.perks.includes("本地數據全速無限任用"));
    const cga50 = plan("three-5g-cga-50-171");
    assert.equal(cga50.voice, undefined);
    assert.ok(cga50.perks.includes("內地通話 3,000 分鐘"));
    const planD = plan("three-5g-105-148");
    assert.ok(planD.perks.includes("內地副號"));
    const family = plan("three-5g-family-150-319");
    assert.equal(family.contractMonths, 30);
    assert.equal(family.fupNote, undefined);
    assert.ok(family.perks.includes("5 張 SIM 卡共享 150GB"));
    const global50 = plan("three-5g-global-50-348");
    assert.equal(global50.voice, undefined);
    assert.equal(global50.dataGb, 50);
    const mobiles = PLANS.filter((row) => row.providerId === "three" && row.category === "mobile");
    assert.equal(mobiles.length, 20);
    assert.ok(mobiles.every((row) => row.perks.includes("每月行政費 HK$28")));
    assert.ok(mobiles.every((row) => row.portInPerk === "轉台可豁免每月行政費 HK$28"));
    assert.equal(getPlan("three-home5g-a-118")?.portInPerk, undefined);
  });
});

describe("SmarTone mobile catalogue", () => {
  it("replaces the previous seven cards with the new youth, family and handset plans", () => {
    for (const id of [
      "smartone-45g-78",
      "smartone-45g-98",
      "smartone-5g-30-youth",
      "smartone-45g-120",
      "smartone-5g-60-youth",
      "smartone-5g-30-iphone",
      "smartone-5g-60",
    ]) {
      assert.equal(getPlan(id), undefined, id);
    }
    const mobiles = PLANS.filter((row) => row.providerId === "smartone" && row.category === "mobile");
    assert.equal(mobiles.length, 14);
    assert.ok(getPlan("smartone-ftth-1000"));
    assert.ok(getPlan("smartone-home5g-w6"));
    assert.equal(getPlan("smartone-home5g-w6")?.contractMonths, 30);
    const stTerms = [
      ["smartone-home5g-w7-tri-36-184", 184, 36],
      ["smartone-home5g-w7-tri-24-198", 198, 24],
      ["smartone-home5g-w7-tri-12-228", 228, 12],
      ["smartone-home5g-w7-36-158", 158, 36],
      ["smartone-home5g-w7-24-168", 168, 24],
      ["smartone-home5g-w7-12-208", 208, 12],
      ["smartone-home5g-w6-36-118", 118, 36],
      ["smartone-home5g-w6-24-128", 128, 24],
      ["smartone-home5g-w6-12-188", 188, 12],
    ] as const;
    for (const [id, fee, months] of stTerms) {
      const row = plan(id);
      assert.equal(row.monthlyFee, fee, id);
      assert.equal(row.contractMonths, months, id);
      assert.equal(row.flashOffer, undefined, id);
      assert.doesNotMatch(row.limits ?? "", /個月平均月費/, id);
    }
    const stW7 = plan("smartone-home5g-w7-tri-36-184");
    const stW6 = plan("smartone-home5g-w6-36-118");
    assert.equal(stW7.perks[0], "租借 Wi-Fi 7 三頻路由器（月費已包）");
    assert.equal(toEnglish(stW7.name), "5G Home Wi-Fi 7 tri-band 500GB (36 months)");
    assert.equal(toEnglish(plan("smartone-home5g-w6-12-188").name), "5G Home Wi-Fi 6 dual-band 200GB (12 months)");
    assert.equal(toEnglish(stW6.perks[0] ?? ""), "Wi-Fi 6 dual-band router rental included in the monthly fee");
    assert.equal(stW7.install.includes("免拉線，隨插即用"), true);
    const youth98 = plan("smartone-5g-youth-60-98");
    assert.equal(youth98.monthlyFee, 98);
    assert.equal(youth98.contractMonths, 36);
    assert.equal(youth98.dataGb, 60);
    assert.equal(youth98.voice, "無限本地通話");
    assert.match(youth98.fupNote ?? "", /1Mbps/);
    assert.match(youth98.roaming ?? "", /3GB/);
    assert.match(youth98.limits ?? "", /18 至 29 歲/);
    assert.ok(youth98.perks.includes("豁免每月行政費 HK$18"));
    assert.ok(youth98.perks.includes("推薦人優惠"));
    const youth138 = plan("smartone-5g-youth-120-138");
    assert.equal(youth138.monthlyFee, 138);
    assert.equal(youth138.dataGb, 120);
    const fourFive79 = plan("smartone-45g-15-79");
    assert.equal(fourFive79.monthlyFee, 79);
    assert.equal(fourFive79.contractMonths, 30);
    assert.equal(fourFive79.dataGb, 15);
    assert.match(fourFive79.fupNote ?? "", /2Mbps/);
    const unlimited100 = plan("smartone-45g-42m-100");
    assert.equal(unlimited100.monthlyFee, 100);
    assert.equal(unlimited100.dataGb, undefined);
    const fiveG234 = plan("smartone-5g-110-234");
    assert.equal(fiveG234.monthlyFee, 234);
    assert.equal(fiveG234.dataGb, 110);
    assert.match(fiveG234.voice ?? "", /中澳 200/);
    const family2 = plan("smartone-5g-family-2-309");
    assert.equal(family2.monthlyFee, 309);
    assert.ok(family2.perks.includes("2 張 SIM 卡共享 110GB"));
    assert.ok(family2.perks.includes("送 HK$500 買機及配件禮券"));
    const family3 = plan("smartone-5g-family-3-414");
    assert.equal(family3.monthlyFee, 414);
    assert.ok(family3.perks.includes("3 張 SIM 卡共享 110GB"));
    const family4 = plan("smartone-5g-family-4-519");
    assert.equal(family4.monthlyFee, 519);
    const family5 = plan("smartone-5g-family-5-624");
    assert.equal(family5.monthlyFee, 624);
    const handset139 = plan("smartone-5g-handset-30-139");
    assert.equal(handset139.monthlyFee, 139);
    assert.equal(handset139.contractMonths, 30);
    assert.ok(handset139.perks.includes("每月行政費 HK$18"));
    assert.ok(handset139.perks.includes("送 HK$1,400 買機禮券"));
    const handset179 = plan("smartone-5g-handset-60-179");
    assert.equal(handset179.dataGb, 60);
    assert.ok(handset179.perks.includes("送 HK$1,700 買機禮券"));
    const handset239 = plan("smartone-5g-handset-110-239");
    assert.equal(handset239.dataGb, 110);
    assert.ok(handset239.perks.includes("送 15 日亞太區漫遊數據"));
    const handset299 = plan("smartone-5g-handset-110-299");
    assert.equal(handset299.monthlyFee, 299);
    assert.match(handset299.voice ?? "", /中澳 200/);
    const handset399 = plan("smartone-5g-handset-180-399");
    assert.equal(handset399.dataGb, 180);
    assert.ok(handset399.perks.includes("送 HK$3,200 買機禮券"));
    assert.ok(mobiles.filter((row) => !row.id.includes("handset")).every((row) => row.perks.includes("豁免每月行政費 HK$18")));
    assert.ok(mobiles.filter((row) => row.id.includes("handset")).every((row) => row.perks.includes("每月行政費 HK$18")));
    assert.ok(mobiles.every((row) => row.perks.includes("推薦人優惠")));
  });
});

function planCopy(row: ReturnType<typeof plan>) {
  return [row.name, row.bestFor, row.fupNote, row.voice, row.roaming, row.portInPerk, row.limits, ...row.perks]
    .filter(Boolean)
    .join("\n");
}

describe("CSL 5G 20GB $108", () => {
  it("splits 24- and 36-month cards and keeps the extra data and fee rebates on the stated terms", () => {
    const a24 = plan("csl-5g-20-108-24m");
    const a36 = plan("csl-5g-20-108-36m");
    assert.equal(getPlan("csl-5g-20")?.id, "csl-5g-20-108-24m");
    assert.equal(getPlan("csl-5g-30"), undefined);
    for (const row of [a24, a36]) {
      assert.equal(row.providerId, "csl");
      assert.equal(row.category, "mobile");
      assert.equal(row.network, "5G");
      assert.equal(row.monthlyFee, 108);
      assert.equal(row.dataGb, 20);
      assert.equal(row.highSpeedGb, 20);
      assert.equal(row.fupNote, "20GB 後以 1Mbps 任用。攜號轉台每月額外 10GB，合共 30GB 後以 1Mbps 任用。");
      assert.equal(row.voice, "本地無限分鐘");
      assert.equal(row.roaming, "每月 3GB 中國內地及澳門數據");
      assert.equal(row.quotePick, undefined);
      assert.equal(row.hot, undefined);
      assert.equal(row.latestOffer, undefined);
      assert.match(row.portInPerk ?? "", /每月額外 10GB/);
      assert.doesNotMatch(JSON.stringify(row), /最平|禮券/);
    }
    assert.equal(a24.contractMonths, 24);
    assert.equal(a24.name, "5G 20GB（24 個月）");
    assert.equal(a24.portInPerk, "轉台可豁免每月行政費 HK$18；攜號轉台每月額外 10GB 本地數據");
    assert.equal(planCopy(a24).includes("HK$100"), false);
    assert.equal(planCopy(a24).includes("HK$10"), false);
    assert.equal(a36.contractMonths, 36);
    assert.equal(a36.name, "5G 20GB（36 個月）");
    assert.match(a36.portInPerk ?? "", /轉台可豁免每月行政費 HK\$18/);
    assert.match(a36.portInPerk ?? "", /HK\$100 月費回贈/);
    assert.match(a36.portInPerk ?? "", /每月回贈 HK\$10/);
    assert.equal(toEnglish(a24.name), "5G 20GB (24 months)");
    assert.equal(
      toEnglish(a36.portInPerk ?? ""),
      "Port-in can waive HK$18 admin/month; port-in adds 10GB local data a month. Extra HK$100 fee rebate if port-in within 6 months; HK$10 a month if port-in within 12 months",
    );
    assert.equal(toEnglish(a24.roaming ?? ""), "3GB Mainland China and Macau data per month");
    assert.equal(toEnglish(a24.voice ?? ""), "Unlimited local minutes");
  });
});

describe("CSL 5G student 10GB $78", () => {
  it("lists 24- and 36-month primary/secondary cards and excludes tertiary", () => {
    const s24 = plan("csl-5g-student-10-78-24m");
    const s36 = plan("csl-5g-student-10-78-36m");
    const leftover = plan("csl-45g-78");
    assert.equal(leftover.network, "4.5G");
    assert.equal(leftover.monthlyFee, 78);
    for (const row of [s24, s36]) {
      assert.equal(row.providerId, "csl");
      assert.equal(row.category, "mobile");
      assert.equal(row.network, "5G");
      assert.equal(row.monthlyFee, 78);
      assert.equal(row.dataGb, 10);
      assert.equal(row.highSpeedGb, 10);
      assert.equal(row.fupNote, "其後以 1Mbps 任用");
      assert.equal(row.voice, "本地無限分鐘");
      assert.equal(row.roaming, "每月 1GB 中國內地及澳門數據");
      assert.equal(row.quotePick, undefined);
      assert.equal(row.hot, undefined);
      assert.equal(row.latestOffer, undefined);
      assert.match(row.name, /中小學/);
      assert.match(row.bestFor, /中小學/);
      assert.match(row.bestFor, /大專／大學/);
      assert.ok(row.perks.some((perk) => perk.includes("中小學") && perk.includes("大專")));
      assert.match(row.limits ?? "", /中小學/);
      assert.match(row.limits ?? "", /不適用於大專或大學/);
      assert.ok(row.perks.includes("可豁免每月行政費 HK$18"));
      assert.equal(row.portInPerk, undefined);
      assert.doesNotMatch(JSON.stringify(row), /最平|quotePick/);
    }
    assert.equal(s24.contractMonths, 24);
    assert.equal(s36.contractMonths, 36);
    assert.equal(toEnglish(s24.name), "5G primary/secondary student 10GB (24 months)");
    assert.equal(toEnglish(s24.roaming ?? ""), "1GB Mainland China and Macau data per month");
    assert.match(toEnglish(s24.limits ?? ""), /Not for tertiary or university/);
    assert.match(toEnglish(s24.bestFor), /not for tertiary\/university/);
    assert.equal(toEnglish(s24.voice ?? ""), "Unlimited local minutes");
  });
});

describe("CSL 5G $138 $168 $198", () => {
  it("lists 24- and 36-month twins with local data, 3GB roaming and 36-month port-in extras", () => {
    const a24 = plan("csl-5g-30-138-24m");
    const a36 = plan("csl-5g-30-138-36m");
    const b24 = plan("csl-5g-60-168-24m");
    const b36 = plan("csl-5g-60-168-36m");
    const c24 = plan("csl-5g-100-198-24m");
    const c36 = plan("csl-5g-100-198-36m");
    assert.equal(a24.monthlyFee, 138);
    assert.equal(a24.contractMonths, 24);
    assert.equal(a24.dataGb, 30);
    assert.equal(a36.monthlyFee, 138);
    assert.equal(a36.contractMonths, 36);
    assert.equal(a36.dataGb, 30);
    assert.equal(b24.monthlyFee, 168);
    assert.equal(b24.dataGb, 60);
    assert.equal(b36.monthlyFee, 168);
    assert.equal(b36.contractMonths, 36);
    assert.equal(c24.monthlyFee, 198);
    assert.equal(c24.dataGb, 100);
    assert.equal(c36.monthlyFee, 198);
    assert.equal(c36.contractMonths, 36);
    for (const row of [a24, a36, b24, b36, c24, c36]) {
      assert.equal(row.providerId, "csl");
      assert.equal(row.category, "mobile");
      assert.equal(row.network, "5G");
      assert.equal(row.voice, "本地無限分鐘");
      assert.equal(row.roaming, "每月 3GB 中國內地及澳門數據");
      assert.equal(
        row.fupNote,
        row.dataGb === 30 ? "30GB 後以 1Mbps 任用" : row.dataGb === 60 ? "60GB 後以 1Mbps 任用" : "100GB 後以 1Mbps 任用",
      );
      assert.ok(row.perks.includes("每月行政費 HK$18"));
      assert.ok(row.perks.includes("2,000 The Club 積分"));
      assert.match(row.portInPerk ?? "", /轉台可豁免每月行政費 HK\$18/);
    }
    assert.equal(a24.portInPerk?.includes("HK$200"), false);
    assert.equal(b24.portInPerk?.includes("禮券"), false);
    assert.equal(a36.portInPerk?.includes("禮券"), false);
    assert.match(a36.portInPerk ?? "", /6 個月內轉台另享 HK\$200 月費回贈/);
    assert.match(a36.portInPerk ?? "", /12 個月內轉台每月回贈 HK\$20/);
    assert.match(b36.portInPerk ?? "", /12 個月內轉台每月回贈 HK\$25/);
    assert.match(c36.portInPerk ?? "", /12 個月內轉台每月回贈 HK\$25/);
    assert.equal(b36.portInPerk?.includes("禮券"), false);
    assert.equal(plan("csl-5g-20-108-24m").monthlyFee, 108);
    assert.equal(toEnglish(a24.name), "5G 30GB (24 months)");
    assert.equal(
      toEnglish(a36.portInPerk ?? ""),
      "Port-in can waive HK$18 admin/month; extra HK$200 fee rebate if port-in within 6 months; HK$20 a month if port-in within 12 months",
    );
  });
});

describe("Netvigator $98 staff offer", () => {
  it("hides the two $98 cards from public lists and keeps them on the staff link", () => {
    const ids = ["netvigator-ftth-1000-private-36m", "netvigator-ftth-1000-public-36m-98"] as const;
    for (const id of ids) {
      const row = plan(id);
      assert.equal(row.staffOffer, "nv98");
      assert.equal(row.monthlyFee, 98);
      assert.equal(row.quotePick, true);
    }
    const listed = filterPlans({ cat: "broadband" }).map((row) => row.id);
    for (const id of ids) assert.equal(listed.includes(id), false, id);
    assert.equal(filterPlans({ cat: "broadband", housing: "private" }).some((row) => row.id === ids[0]), false);
    assert.equal(filterPlans({ cat: "broadband", housing: "public" }).some((row) => row.id === ids[1]), false);
    assert.deepEqual(
      staffOfferPlans("nv98").map((row) => row.id),
      [...ids],
    );
    assert.deepEqual(staffOfferPlans("missing"), []);
    assert.ok(getPlan("netvigator-ftth-1000-public-36m-108"));
    assert.ok(getPlan("netvigator-ftth-1000-private-36m-118"));
  });
});

describe("Netvigator $78 staff offer", () => {
  it("hides the new-move-in $78 card from public lists and keeps it on the staff link", () => {
    const row = plan("netvigator-ftth-1000-36m-78-intake");
    assert.equal(row.staffOffer, "nv78");
    assert.equal(row.monthlyFee, 78);
    assert.equal(row.contractMonths, 36);
    assert.equal(row.newIntakeOffer, true);
    assert.equal(row.quotePick, true);
    assert.equal(filterPlans({ cat: "broadband" }).some((item) => item.id === row.id), false);
    assert.equal(filterPlans({ cat: "broadband", intake: true }).some((item) => item.id === row.id), false);
    assert.equal(
      filterPlans({ cat: "broadband", housing: "hos", estate: "盛緻苑" }).some((item) => item.id === row.id),
      false,
    );
    assert.deepEqual(
      staffOfferPlans("nv78").map((item) => item.id),
      [row.id],
    );
    assert.ok(staffOfferPlans("nv78").every((item) => item.monthlyFee === 78));
    assert.equal(staffOfferLabel("nv78"), "網上行 $78 新入伙");
    assert.equal(staffOfferLabel("nv98"), "網上行 $98");
  });
});

describe("business broadband catalogue", () => {
  it("keeps only HKBN and Netvigator, dropping HGC and CMHK", () => {
    for (const id of ["cmhk-biz-1000", "hgc-biz-1000", "hgc-biz-2500", "hgc-biz-5000", "hgc-biz-10000"]) {
      assert.equal(getPlan(id), undefined, id);
    }
    const rows = PLANS.filter((row) => row.category === "business");
    assert.deepEqual(
      [...new Set(rows.map((row) => row.providerId))].sort(),
      ["hkbn", "netvigator"],
    );
    assert.deepEqual(
      rows.map((row) => row.id),
      [
        "hkbn-biz-1000",
        "netvigator-biz-1000",
        "hkbn-biz-2500",
        "hkbn-biz-5000",
        "hkbn-biz-10000",
        "netvigator-biz-10000",
      ],
    );
    assert.ok(getPlan("hgc-ftth-1000-public-36m"));
    assert.ok(getPlan("cmhk-ftth-1000"));
  });
});

describe("cheapest plan auto-picks", () => {
  it("returns the lowest monthly fee per service type", () => {
    const fiber = cheapestPlan("broadband");
    const home5g = cheapestPlan("home5g");
    const mobile = cheapestPlan("mobile");
    const village = cheapestVillageBroadbandPlan();
    assert.ok(fiber);
    assert.ok(home5g);
    assert.ok(mobile);
    assert.ok(village);
    assert.equal(fiber.id, "icable-ftth-1000-36m-58-flash");
    assert.equal(fiber.monthlyFee, 58);
    assert.equal(getPlan("three-home5g-w6")?.unpublished, true);
    assert.equal(filterPlans({ cat: "home5g" }).some((plan) => plan.id === "three-home5g-w6"), false);
    assert.notEqual(home5g.id, "three-home5g-w6");
    const publicUnlimited = getPlan("three-home5g-unlimited-48-138-public");
    assert.ok(publicUnlimited);
    assert.equal(publicUnlimited.monthlyFee, 138);
    assert.equal(publicUnlimited.contractMonths, 48);
    assert.equal(publicUnlimited.quotePick, true);
    assert.deepEqual(publicUnlimited.housing, ["public", "hos"]);
    assert.equal(publicUnlimited.install, "免拉線，隨插即用");
    assert.deepEqual(publicUnlimited.perks, ["真無限上網"]);
    assert.equal(filterPlans({ cat: "home5g", housing: "public" }).some((plan) => plan.id === publicUnlimited.id), true);
    assert.equal(filterPlans({ cat: "home5g", housing: "private" }).some((plan) => plan.id === publicUnlimited.id), false);
    assert.equal(filterPlans({ cat: "home5g", housing: "village" }).some((plan) => plan.id === publicUnlimited.id), false);
    assert.equal(home5g.monthlyFee, minMonthlyFee("home5g"));
    assert.equal(mobile.monthlyFee, minMonthlyFee("mobile"));
    assert.equal(village.monthlyFee, minVillageBroadbandFee());
    assert.equal(
      fiber.housing === "all" ? false : fiber.housing.every((item) => item === "village"),
      false,
    );
    assert.ok(village.housing === "all" || village.housing.includes("village"));
    assert.equal(
      fiber.monthlyFee,
      Math.min(
        ...PLANS.filter(
          (p) =>
            p.category === "broadband" &&
            !p.onlyEstates?.length &&
            !p.staffOffer &&
            (p.housing === "all" || p.housing.some((h) => h !== "village")),
        ).map((p) => p.monthlyFee),
      ),
    );
  });
});

describe("English preview copy", () => {
  function enChip(id: string, label: string) {
    return filterChipText(id, label, "en", (providerId: ProviderId) => PROVIDER_MAP[providerId].nameEn, toEnglish);
  }

  it("translates a limits paragraph before splitting it into lines", () => {
    const village = plan("cmhk-ftth-1000-village-24m-218").limits ?? "";
    const english = toEnglish(village);
    assert.equal(
      english,
      "Specified-address promo. Village houses only. Not available for public housing, HOS or private housing. Not available for village houses already covered by HGC fibre. Coverage must be checked against the exact address.",
    );
    assert.deepEqual(limitDisplayLines(english), [
      "Specified-address promo.",
      "Village houses only.",
      "Not available for public housing, HOS or private housing.",
      "Not available for village houses already covered by HGC fibre.",
      "Coverage must be checked against the exact address.",
    ]);
    assert.equal(english.includes("private宇"), false);
    assert.equal(english.includes("village houseN/A"), false);
    assert.equal(/[\u3400-\u9FFF]/.test(english), false);
    assert.equal(
      toEnglish("不適用於公屋、居屋及私人樓宇。"),
      "Not available for public housing, HOS or private housing.",
    );
    assert.equal(toEnglish("HGC 已有光纖覆蓋嘅村屋不適用。").includes("N/A"), false);
  });

  it("keeps the mobile third sentence and does not add Time-limited plan to the confirmation-only limits", () => {
    const third = toEnglish(plan("hkbn-5g-100").limits ?? "");
    assert.equal(
      third,
      "This mobile plan uses the 3HK network. Minimum 24-month contract. All offers and services are subject to terms and conditions.",
    );
    assert.deepEqual(limitDisplayLines(third), [
      "This mobile plan uses the 3HK network.",
      "Minimum 24-month contract.",
      "All offers and services are subject to terms and conditions.",
    ]);

    const confirmOnly = toEnglish("實際月費、數據用量及轉台條款以電訊商確認為準。");
    assert.equal(confirmOnly, "Actual monthly fee, data and port-in terms are confirmed by the carrier.");
    assert.equal(confirmOnly.includes("Time-limited"), false);
    assert.equal(
      toEnglish("限時計劃至 2026/09/30。實際月費、數據用量及轉台條款以電訊商確認為準。"),
      "Time-limited plan until 30 Sep 2026. Actual monthly fee, data and port-in terms are confirmed by the carrier.",
    );
    assert.equal(
      toEnglish("限時計劃。實際月費、數據用量及轉台條款以電訊商確認為準。"),
      "Time-limited plan. Actual monthly fee, data and port-in terms are confirmed by the carrier.",
    );
  });

  it("uses provider English names on filter chips and keeps the separate new-customer labels", () => {
    assert.equal(enChip("hkbn", "香港寬頻"), "HKBN");
    assert.equal(enChip("netvigator", "網上行"), "Netvigator");
    assert.equal(enChip("netvigator", "網上行／HKT"), "Netvigator");
    assert.equal(enChip("netvigator", "網上行 (HKT)"), "Netvigator");
    assert.equal(enChip("smartone", "數碼通"), "SmarTone");
    assert.equal(enChip("cmhk", "中國移動香港"), "CMHK");
    assert.equal(enChip("cmhk", "中國移動 (CMHK)"), "CMHK");
    assert.equal(enChip("icable", "有線寬頻"), "i-Cable");
    assert.equal(enChip("hgc", "HGC"), "HGC");
    assert.equal(enChip("three", "3香港"), "3HK");
    assert.equal(enChip("csl", "CSL / 1O1O"), "CSL / 1O1O");
    assert.equal(enChip("csl", "CSL / 1O1O").includes("csl."), false);
    assert.equal(enChip("other", "其他"), "Other");
    assert.equal(enChip("none", "新開戶"), "New customer");
    assert.equal(enChip("none", "新開戶／無用緊"), "New customer / no current provider");
    assert.equal(enChip("none", "新號碼"), "New number");
    assert.equal(enChip("5g", "5G 全速無限"), "Full-speed unlimited 5G");
    assert.equal(enChip("45g", "4.5G 平價入門"), "Affordable 4.5G starter");
    assert.equal(enChip("mnp", "帶號轉台 MNP"), "Port-in (MNP)");
    assert.equal(enChip("student", "學生優惠"), "Student offer");
    assert.equal(enChip("gba", "大灣區數據"), "Greater Bay Area data");
    assert.equal(enChip("elder", "長者優惠"), "Elderly offer");
    assert.equal(enChip("local30", "30G 本地數據以下"), "Under 30GB local data");
    assert.equal(enChip("local100", "30G 至 100G 本地數據"), "30GB–100GB local data");
    assert.equal(enChip("tri", "三地共用數據"), "Three-place shared data");
    assert.equal(enChip("dedicated", "商業專線／高頻寬"), "Business dedicated line / high bandwidth");
    assert.equal(enChip("1000", "1000M / 1G"), "1000M / 1G");
    assert.equal(filterChipText("hkbn", "香港寬頻", "zh", () => "HKBN", toEnglish), "香港寬頻");
  });
});
