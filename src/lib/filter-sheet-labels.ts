import type { Category } from "./plans.ts";

export function sheetHousingLabel(id: string, locale: "zh" | "en") {
  const zh: Record<string, string> = {
    all: "全部",
    public: "公屋",
    hos: "居屋",
    private: "私人樓",
    village: "村屋",
    intake: "新入伙",
  };
  const en: Record<string, string> = {
    all: "All",
    public: "Public",
    hos: "HOS",
    private: "Private",
    village: "Village",
    intake: "New intake",
  };
  return (locale === "en" ? en : zh)[id] ?? id;
}

export function sheetCarrierLabel(id: string, cat: Category, locale: "zh" | "en") {
  if (id === "all") {
    if (locale === "en") return cat === "mobile" ? "All carriers" : "All providers";
    return "不限／睇晒所有";
  }
  if (id === "none") {
    if (cat === "mobile") return locale === "en" ? "New number" : "新號碼";
    return locale === "en" ? "New / None" : cat === "business" ? "新開戶" : "新開戶／無用緊";
  }
  if (id === "other") return locale === "en" ? "Other" : "其他";
  if (locale === "en") {
    const en: Record<string, string> = {
      hkbn: "HKBN",
      netvigator: "Netvigator",
      hgc: "HGC",
      smartone: "SmarTone",
      cmhk: "CMHK",
      icable: "i-CABLE",
      three: "3HK",
      csl: "csl. / 1O1O",
    };
    return en[id] ?? id;
  }
  const zh: Record<string, string> = {
    hkbn: "香港寬頻",
    netvigator: "網上行",
    hgc: "HGC 環電",
    smartone: "數碼通",
    cmhk: "中國移動香港",
    icable: "有線寬頻",
    three: "3香港",
    csl: "csl. / 1O1O",
  };
  return zh[id] ?? id;
}

export function sheetExpiryLabel(id: string, locale: "zh" | "en") {
  const zh: Record<string, string> = {
    "1m": "1個月內 · 急單",
    "2-3m": "2–3個月內",
    "4-6m": "4–6個月內",
    "6m+": "半年以上／不清楚",
  };
  const en: Record<string, string> = {
    "1m": "Within 1 mo",
    "2-3m": "2–3 months",
    "4-6m": "4–6 months",
    "6m+": "6+ mos / Unsure",
  };
  return (locale === "en" ? en : zh)[id] ?? id;
}

export function sheetSpeedLabel(id: string, fallback: string, locale: "zh" | "en") {
  if (id === "any") return locale === "en" ? "Any speed" : "速度不限";
  if (id === "gaming") return locale === "en" ? "Gaming line" : "電競神線";
  return fallback;
}
