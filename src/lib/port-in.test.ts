import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { filterPlans } from "./plan-filter.ts";
import {
  addressRequired,
  currentOptions,
  excludeProvider,
  FIBRE_SPEEDS,
  fromPortInSearch,
  generateWhatsAppLink,
  dropConflictingTargets,
  isTargetConflict,
  mergePortInSearch,
  portInQuoteMessage,
  resolveTargetProvider,
  resolveTargetProviders,
  targetOptions,
  targetOptionsForPlans,
  togglePreferredTarget,
  toPortInSearch,
} from "./port-in.ts";
import { compactSearch, parsePlansSearch, readPlansSearch, rememberPlansSearch } from "./search.ts";

const here = dirname(fileURLToPath(import.meta.url));

describe("port-in intake", () => {
  it("requires an address only for fibre", () => {
    assert.equal(addressRequired("broadband"), true);
    assert.equal(addressRequired("home5g"), false);
    assert.equal(addressRequired("business"), false);
    assert.equal(addressRequired("mobile"), false);
  });

  it("drops 500M and treats any-speed as no minimum", () => {
    assert.equal(
      FIBRE_SPEEDS.map((item) => item.id).includes("500" as (typeof FIBRE_SPEEDS)[number]["id"]),
      false,
    );
    assert.deepEqual(
      FIBRE_SPEEDS.map((item) => item.id),
      ["any", "1000", "2500"],
    );
    const search = toPortInSearch({ cat: "broadband", current: "hkbn", fibreSpeed: "any" });
    assert.equal(search.minSpeed, undefined);
    assert.equal(search.exclude, "hkbn");
  });

  it("does not send housing for business or a speed filter for 5G home", () => {
    const business = toPortInSearch({
      cat: "business",
      housing: "private",
      fibreSpeed: "1000",
      current: "hkbn",
    });
    assert.equal(business.housing, undefined);
    assert.equal(business.minSpeed, undefined);
    const home5g = toPortInSearch({
      cat: "home5g",
      housing: "village",
      fibreSpeed: "2500",
      current: "cmhk",
    });
    assert.equal(home5g.housing, "village");
    assert.equal(home5g.minSpeed, undefined);
  });

  it("keeps 電競神線 as 2500M+ with the glow flag", () => {
    const search = toPortInSearch({
      cat: "broadband",
      current: "hkbn",
      esports: true,
    });
    assert.equal(search.minSpeed, 2500);
    assert.equal(search.esports, true);
    assert.equal(search.sort, "speed");
    const rows = filterPlans(search);
    assert.ok(rows.length > 0);
    assert.equal(rows.every((plan) => plan.providerId !== "hkbn"), true);
    assert.equal(rows.every((plan) => (plan.speedMbps ?? 0) >= 2500), true);
  });

  it("excludes the current provider from fibre results", () => {
    const search = toPortInSearch({
      cat: "broadband",
      current: "hkbn",
      fibreSpeed: "2500",
    });
    assert.equal(search.exclude, "hkbn");
    assert.equal(search.minSpeed, 2500);
    const rows = filterPlans(search);
    assert.ok(rows.length > 0);
    assert.equal(rows.every((plan) => plan.providerId !== "hkbn"), true);
    assert.equal(rows.every((plan) => (plan.speedMbps ?? 0) >= 2500), true);
  });

  it("does not exclude a provider for new-line or other", () => {
    assert.equal(excludeProvider("none"), undefined);
    assert.equal(excludeProvider("other"), undefined);
    const rows = filterPlans(toPortInSearch({ cat: "broadband", current: "none" }));
    assert.ok(rows.some((plan) => plan.providerId === "hkbn"));
  });

  it("maps mobile needs onto existing filters", () => {
    assert.equal(toPortInSearch({ cat: "mobile", current: "csl", mobileNeed: "5g" }).generation, "5g");
    assert.equal(toPortInSearch({ cat: "mobile", current: "csl", mobileNeed: "mnp" }).portIn, true);
    assert.equal(toPortInSearch({ cat: "mobile", current: "csl", mobileNeed: "gba" }).gba, true);
    assert.equal(toPortInSearch({ cat: "mobile", current: "csl", mobileNeed: "student" }).need, "student");
    assert.equal(toPortInSearch({ cat: "mobile", current: "csl", mobileNeed: "student" }).gba, undefined);
    const student = filterPlans(toPortInSearch({ cat: "mobile", mobileNeed: "student" }));
    assert.ok(student.some((plan) => plan.id === "csl-5g-student-10-78-24m"));
    assert.equal(student.some((plan) => plan.id === "cmhk-elder-5g-10-78"), false);
    const elder = filterPlans(toPortInSearch({ cat: "mobile", mobileNeed: "elder" }));
    assert.ok(elder.every((plan) => /長者/.test(`${plan.name} ${plan.limits ?? ""}`)));
    assert.ok(elder.some((plan) => plan.id === "hkbn-5g-elder-15-79"));
    const tri = filterPlans(toPortInSearch({ cat: "mobile", mobileNeed: "tri" }));
    assert.ok(tri.some((plan) => plan.id === "three-5g-cga-10-116"));
    assert.equal(tri.some((plan) => plan.id === "csl-5g-student-10-78-24m"), false);
    const yohoLocal = filterPlans(toPortInSearch({ cat: "mobile", mobileNeed: "local30" }));
    assert.ok(yohoLocal.every((plan) => (plan.dataGb ?? 0) <= 30));
    assert.equal(yohoLocal.some((plan) => plan.id === "three-5g-cga-10-116"), false);
    const mid = filterPlans(toPortInSearch({ cat: "mobile", mobileNeed: "local100" }));
    assert.ok(mid.every((plan) => (plan.dataGb ?? 0) >= 30 && (plan.dataGb ?? 0) <= 100));
    assert.equal(mid.some((plan) => plan.id === "hkbn-5g-30-cga"), false);
    const gba = filterPlans(toPortInSearch({ cat: "mobile", mobileNeed: "gba" }));
    assert.ok(gba.some((plan) => plan.id === "cmhk-5g-gba-15-cny-198"));
    assert.ok(gba.some((plan) => plan.id === "three-5g-cga-10-116"));
    assert.ok(gba.some((plan) => plan.id === "csl-5g-20-108-24m"));
    assert.equal(gba.some((plan) => plan.id === "csl-45g-78"), false);
    assert.equal(gba.some((plan) => plan.id === "hkbn-5g-200"), false);
    assert.equal(gba.some((plan) => plan.id === "cmhk-5g-trial-10-3hk-68"), false);
    assert.equal(fromPortInSearch(toPortInSearch({ cat: "mobile", mobileNeed: "elder" })).mobileNeed, "elder");
    const rows = filterPlans(toPortInSearch({ cat: "mobile", current: "csl" }));
    assert.ok(rows.length > 0);
    assert.equal(rows.every((plan) => plan.providerId !== "csl"), true);
  });

  it("keeps the exclude flag in the URL search object", () => {
    const parsed = parsePlansSearch({ cat: "broadband", exclude: "hkbn" });
    assert.equal(parsed.exclude, "hkbn");
    assert.equal(compactSearch(parsed).exclude, "hkbn");
  });

  it("syncs expiry and esports onto the URL search object", () => {
    const search = toPortInSearch({
      cat: "broadband",
      current: "hkbn",
      esports: true,
      expiry: "1m",
    });
    assert.equal(search.expiry, "1m");
    assert.equal(search.esports, true);
    const compact = compactSearch(search);
    assert.equal(compact.expiry, "1m");
    assert.equal(compact.esports, true);
    assert.equal(compact.exclude, "hkbn");
    const parsed = parsePlansSearch({ cat: "broadband", expiry: "1m", esports: "1", exclude: "hkbn" });
    assert.equal(parsed.expiry, "1m");
    assert.equal(parsed.esports, true);
    assert.equal(parsed.exclude, "hkbn");
  });

  it("lists only carriers that have a visible card in the current result set", () => {
    const business = filterPlans({ cat: "business" });
    const shown = targetOptionsForPlans("business", business).map((item) => item.id);
    const present = new Set(business.map((plan) => plan.providerId));
    assert.equal(shown[0], "all");
    assert.equal(shown.includes("smartone"), false);
    assert.equal(shown.includes("cmhk"), false);
    assert.equal(present.has("hkbn"), true);
    assert.equal(present.has("netvigator"), true);
    for (const id of shown) {
      if (id === "all") continue;
      assert.equal(present.has(id), true, id);
    }
    assert.equal(shown.includes("hkbn"), true);
    assert.equal(shown.includes("netvigator"), true);

    const tenGig = filterPlans({ cat: "business", speed: 10000 });
    const fast = targetOptionsForPlans("business", tenGig).map((item) => item.id);
    assert.equal(fast.includes("hgc"), false);
    assert.equal(fast.includes("hkbn"), tenGig.some((plan) => plan.providerId === "hkbn"));
    assert.equal(fast.includes("smartone"), false);

    const page = readFileSync(join(here, "../routes/plans.tsx"), "utf8");
    assert.match(page, /id: "hos", label: "housingHos"/);
    assert.match(page, /locale === "en" \? "New intake" : t\("navNewIntake"\)/);
    assert.match(page, /intake: intakeOn \? undefined : true/);
    assert.match(page, /targetOptionsForPlans\(\s*search\.cat,/);
    assert.match(page, /provider: undefined, providers: undefined/);
    assert.doesNotMatch(page, /最平|最抵|月起/);
    const fields = readFileSync(join(here, "../components/intake-fields.tsx"), "utf8");
    assert.match(fields, /targetChoicesOverride \?\? targetOptions\(cat\)/);
  });

  it("uses category-specific current-provider lists and business dedicated speed", () => {
    assert.equal(
      currentOptions("broadband").some((item) => item.id === "hgc" && item.label === "HGC"),
      true,
    );
    assert.equal(
      currentOptions("home5g").some((item) => item.id === "three"),
      true,
    );
    assert.equal(
      currentOptions("business").some((item) => item.id === "hgc" && item.label === "HGC"),
      true,
    );
    assert.equal(
      targetOptions("business").some((item) => item.id === "hgc" && item.label === "HGC"),
      true,
    );
    assert.equal(
      currentOptions("mobile").some((item) => item.id === "none" && item.label === "新號碼"),
      true,
    );
    assert.equal(excludeProvider("none"), undefined);
    const newNumber = filterPlans(toPortInSearch({ cat: "mobile", current: "none" }));
    assert.ok(newNumber.length > 0);
    assert.equal(new Set(newNumber.map((plan) => plan.providerId)).size > 1, true);
    const dedicated = toPortInSearch({
      cat: "business",
      current: "hkbn",
      businessSpeed: "dedicated",
    });
    assert.equal(dedicated.minSpeed, 2500);
    assert.equal(dedicated.housing, undefined);
    assert.equal(dedicated.exclude, "hkbn");
  });

  it("filters to a preferred target provider that is not the current one", () => {
    assert.equal(isTargetConflict("hkbn", "hkbn"), true);
    assert.equal(isTargetConflict("hkbn", "netvigator"), false);
    assert.equal(isTargetConflict("none", "hkbn"), false);
    assert.equal(resolveTargetProvider("hkbn", "hkbn"), undefined);
    assert.equal(resolveTargetProvider("hkbn", "all"), undefined);
    assert.equal(resolveTargetProvider("hkbn", "netvigator"), "netvigator");
    assert.equal(
      targetOptions("broadband").some((item) => item.id === "csl"),
      false,
    );
    assert.equal(
      targetOptions("home5g").some((item) => item.id === "icable"),
      false,
    );
    assert.equal(
      targetOptions("home5g").some((item) => item.id === "three"),
      true,
    );
    assert.equal(
      targetOptions("broadband").some((item) => item.id === "icable"),
      true,
    );
    assert.equal(
      targetOptions("mobile").some((item) => item.id === "icable"),
      false,
    );
    const search = toPortInSearch({
      cat: "broadband",
      current: "hkbn",
      target: "netvigator",
      fibreSpeed: "1000",
    });
    assert.equal(search.exclude, "hkbn");
    assert.equal(search.provider, "netvigator");
    const rows = filterPlans(search);
    assert.ok(rows.length > 0);
    assert.equal(
      rows.every((plan) => plan.providerId === "netvigator"),
      true,
    );
  });

  it("round-trips intake fields onto the shared plans search", () => {
    const built = toPortInSearch({
      cat: "broadband",
      current: "hkbn",
      target: "netvigator",
      fibreSpeed: "1000",
      expiry: "1m",
    });
    const parsed = fromPortInSearch(built);
    assert.equal(parsed.current, "hkbn");
    assert.equal(parsed.target, "netvigator");
    assert.equal(parsed.fibreSpeed, "1000");
    assert.equal(parsed.expiry, "1m");
    const merged = mergePortInSearch(
      { cat: "broadband", q: "光纖", saved: true },
      {
        cat: "mobile",
        current: "csl",
        target: "cmhk",
        mobileNeed: "5g",
        expiry: "2-3m",
      },
    );
    assert.equal(merged.cat, "mobile");
    assert.equal(merged.exclude, "csl");
    assert.equal(merged.provider, "cmhk");
    assert.equal(merged.generation, "5g");
    assert.equal(merged.q, "光纖");
    assert.equal(merged.saved, true);
    assert.equal(merged.minSpeed, undefined);
  });

  it("drops a conflicting target provider from the URL search object", () => {
    const search = toPortInSearch({
      cat: "broadband",
      current: "hkbn",
      target: "hkbn",
    });
    assert.equal(search.exclude, "hkbn");
    assert.equal(search.provider, undefined);
    const parsed = parsePlansSearch({ cat: "broadband", exclude: "hkbn", provider: "hkbn" });
    assert.equal(parsed.exclude, "hkbn");
    assert.equal(parsed.provider, undefined);
    const kept = parsePlansSearch({ cat: "broadband", exclude: "hkbn", provider: "netvigator" });
    assert.equal(kept.provider, "netvigator");
    assert.equal(compactSearch(kept).provider, "netvigator");
  });

  it("builds a structured WhatsApp link for sales", () => {
    const text = portInQuoteMessage({
      serviceType: "光纖寬頻",
      address: "太古城",
      housing: "私人樓",
      currentProvider: "香港寬頻",
      targetProvider: "網上行 (HKT)",
      expiry: "1個月內",
      need: "2.5G / 10G",
      planName: "2500M 光纖",
      monthlyFee: 149,
      esports: true,
      source: "filter",
    });
    assert.match(text, /轉台獨家優惠/);
    assert.match(text, /太古城/);
    assert.match(text, /現時電訊商：香港寬頻/);
    assert.doesNotMatch(text, /轉台客戶/);
    assert.match(text, /指定心水電訊商：網上行 \(HKT\)/);
    assert.match(text, /2500M 光纖 \(HK\$149\/月\)/);
    assert.match(text, /需要電競神線/);
    assert.match(text, /篩選方式：手動條件篩選/);
    const open = portInQuoteMessage({
      serviceType: "光纖寬頻",
      currentProvider: "網上行",
      expiry: "2–3個月內",
      need: "1000M / 1G",
    });
    assert.match(open, /指定心水電訊商：\n/);
    const href = generateWhatsAppLink({
      serviceType: "光纖寬頻",
      currentProvider: "網上行",
      expiry: "2–3個月內",
      need: "1000M / 1G",
    });
    assert.match(href, /api\.whatsapp\.com\/send/);
    assert.match(href, /text=/);
    assert.match(href, /85263099966/);
    const decoded = new URL(href).searchParams.get("text") ?? "";
    assert.match(decoded, /【查詢】(網站|家居寬頻|5G 家居寬頻|村屋寬頻|公屋寬頻|居屋寬頻|私人樓宇|手機計劃|商業寬頻) #[0-4]/);
    assert.doesNotMatch(decoded, /google_ads|gclid|fbclid/);
    const newNumber = portInQuoteMessage({
      serviceType: "手機月費",
      currentProvider: "新號碼",
      expiry: "半年以上／不清楚",
      need: "5G 全速無限",
    });
    assert.match(newNumber, /申請方式：新號碼/);
    assert.doesNotMatch(newNumber, /現時電訊商：新號碼/);
    assert.doesNotMatch(newNumber, /轉台客戶/);
  });
});

describe("preferred carrier multi-select", () => {
  const fibreOrder = targetOptions("broadband").map((item) => item.id);

  it("keeps every selected carrier, and toggles one off without clearing the rest", () => {
    const hkbn = togglePreferredTarget([], "hkbn", fibreOrder);
    assert.deepEqual(hkbn, ["hkbn"]);
    const both = togglePreferredTarget(hkbn, "hgc", fibreOrder);
    assert.deepEqual(both, ["hkbn", "hgc"]);
    const again = togglePreferredTarget(both, "netvigator", fibreOrder);
    assert.deepEqual(again, ["hkbn", "netvigator", "hgc"]);
    assert.deepEqual(togglePreferredTarget(again, "netvigator", fibreOrder), ["hkbn", "hgc"]);
    assert.deepEqual(togglePreferredTarget(["icable"], "icable", fibreOrder), []);
  });

  it("treats 不限 as no preferred-carrier filter and exclusive with specific carriers", () => {
    assert.deepEqual(togglePreferredTarget(["hkbn", "hgc"], "all", fibreOrder), []);
    assert.deepEqual(togglePreferredTarget([], "all", fibreOrder), []);
    const picked = togglePreferredTarget([], "hkbn", fibreOrder);
    assert.deepEqual(picked, ["hkbn"]);
    assert.equal(picked.includes("all" as never), false);
    const search = toPortInSearch({ cat: "broadband", current: "smartone", targets: [] });
    assert.equal(search.provider, undefined);
    assert.equal(search.providers, undefined);
    assert.ok(filterPlans(search).some((plan) => plan.providerId === "hkbn"));
    assert.ok(filterPlans(search).some((plan) => plan.providerId === "hgc"));
  });

  it("filters results to any selected preferred carrier", () => {
    assert.deepEqual(dropConflictingTargets("hkbn", ["hkbn", "hgc", "netvigator"]), ["hgc", "netvigator"]);
    assert.deepEqual(resolveTargetProviders("hkbn", ["hkbn", "hgc", "netvigator"]), ["hgc", "netvigator"]);
    const search = toPortInSearch({
      cat: "broadband",
      current: "smartone",
      targets: ["hgc", "hkbn"],
    });
    assert.equal(search.provider, undefined);
    assert.deepEqual(search.providers, ["hkbn", "hgc"]);
    assert.equal(search.exclude, "smartone");
    const rows = filterPlans(search);
    assert.ok(rows.length > 1);
    assert.ok(rows.some((plan) => plan.providerId === "hkbn"));
    assert.ok(rows.some((plan) => plan.providerId === "hgc"));
    assert.equal(
      rows.every((plan) => plan.providerId === "hkbn" || plan.providerId === "hgc"),
      true,
    );
    const parsed = parsePlansSearch({ cat: "broadband", exclude: "smartone", providers: ["hgc", "hkbn"] });
    assert.deepEqual(parsed.providers, ["hkbn", "hgc"]);
    assert.equal(parsed.provider, undefined);
    assert.deepEqual(compactSearch(parsed).providers, ["hkbn", "hgc"]);
    const comma = parsePlansSearch({ cat: "broadband", provider: "hkbn,hgc" });
    assert.deepEqual(comma.providers, ["hkbn", "hgc"]);
    const single = parsePlansSearch({ cat: "broadband", provider: "hkbn" });
    assert.equal(single.provider, "hkbn");
    assert.equal(single.providers, undefined);
    assert.equal(compactSearch(single).provider, "hkbn");
    const back = fromPortInSearch(search);
    assert.deepEqual(back.targets, ["hkbn", "hgc"]);
    assert.equal(back.target, "hkbn");
    const dropped = parsePlansSearch({ cat: "broadband", exclude: "hkbn", provider: "hkbn,netvigator" });
    assert.equal(dropped.provider, "netvigator");
    assert.equal(dropped.providers, undefined);
  });
});

describe("plans filter return", () => {
  it("restores the last plans filter after leaving for compare or a plan", () => {
    const store = new Map<string, string>();
    const previous = globalThis.sessionStorage;
    Object.defineProperty(globalThis, "sessionStorage", {
      configurable: true,
      value: {
        getItem: (key: string) => store.get(key) ?? null,
        setItem: (key: string, value: string) => {
          store.set(key, value);
        },
      },
    });
    try {
      rememberPlansSearch(
        parsePlansSearch({
          cat: "broadband",
          housing: "public",
          exclude: "hkbn",
          provider: "netvigator",
          expiry: "1m",
          estate: "天耀邨",
        }),
      );
      const back = readPlansSearch();
      assert.equal(back?.cat, "broadband");
      assert.equal(back?.housing, "public");
      assert.equal(back?.exclude, "hkbn");
      assert.equal(back?.provider, "netvigator");
      assert.equal(back?.expiry, "1m");
      assert.equal(back?.estate, "天耀邨");
    } finally {
      Object.defineProperty(globalThis, "sessionStorage", { configurable: true, value: previous });
    }
  });

  it("keeps the homepage service sheet on the same /plans query builder", () => {
    const service = readFileSync(join(here, "../components/service-search.tsx"), "utf8");
    assert.match(service, /toPortInSearch\(\{/);
    assert.match(service, /navigate\(\{ to: "\/plans", search, hash: "plan-list" \}\)/);
    assert.match(service, /<FilterSheet/);
    assert.match(service, /sheet/);
    assert.match(service, /t\("intakeCta"\)/);
    assert.doesNotMatch(service, /EsportsLineToggle|\bjelly\b|className="intake-sheet"/);
  });
});
