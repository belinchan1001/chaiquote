import {
  CATEGORY_LABEL,
  HOUSING_LABEL,
  PROVIDER_MAP,
  type Category,
  type Housing,
  type PlansSearch,
  type ProviderId,
} from "./plans.ts";
import { carrierFields, preferredProviderIds } from "./search.ts";
import { SITE } from "./site.ts";
import { quoteWhatsappHref, salesQuoteMessage } from "./whatsapp.ts";

export const FIBRE_CURRENT = [
  { id: "hkbn", label: "香港寬頻" },
  { id: "netvigator", label: "網上行" },
  { id: "hgc", label: "HGC" },
  { id: "smartone", label: "數碼通" },
  { id: "cmhk", label: "中國移動香港" },
  { id: "icable", label: "有線寬頻" },
  { id: "none", label: "新開戶／無用緊" },
] as const;

export const HOME5G_CURRENT = [
  { id: "hkbn", label: "香港寬頻" },
  { id: "netvigator", label: "網上行" },
  { id: "smartone", label: "數碼通" },
  { id: "cmhk", label: "中國移動香港" },
  { id: "three", label: "3香港" },
  { id: "none", label: "新開戶／無用緊" },
] as const;

export const BUSINESS_CURRENT = [
  { id: "hkbn", label: "香港寬頻" },
  { id: "netvigator", label: "網上行／HKT" },
  { id: "hgc", label: "HGC" },
  { id: "smartone", label: "數碼通" },
  { id: "cmhk", label: "中國移動香港" },
  { id: "other", label: "其他" },
  { id: "none", label: "新開戶" },
] as const;

export const MOBILE_CURRENT = [
  { id: "csl", label: "CSL / 1O1O" },
  { id: "smartone", label: "數碼通" },
  { id: "cmhk", label: "中國移動香港" },
  { id: "three", label: "3香港" },
  { id: "hkbn", label: "香港寬頻" },
  { id: "other", label: "其他" },
  { id: "none", label: "新號碼" },
] as const;

export const FIBRE_TARGETS = [
  { id: "all", label: "不限／睇晒所有" },
  { id: "hkbn", label: "香港寬頻" },
  { id: "netvigator", label: "網上行 (HKT)" },
  { id: "smartone", label: "SmarTone" },
  { id: "cmhk", label: "中國移動 (CMHK)" },
  { id: "hgc", label: "HGC" },
  { id: "icable", label: "有線寬頻" },
] as const;

export const HOME5G_TARGETS = [
  { id: "all", label: "不限／睇晒所有" },
  { id: "hkbn", label: "香港寬頻" },
  { id: "netvigator", label: "網上行 (HKT)" },
  { id: "smartone", label: "SmarTone" },
  { id: "cmhk", label: "中國移動 (CMHK)" },
  { id: "three", label: "3香港" },
] as const;

export const BUSINESS_TARGETS = [
  { id: "all", label: "不限／睇晒所有" },
  { id: "hkbn", label: "香港寬頻" },
  { id: "netvigator", label: "網上行 (HKT)" },
  { id: "hgc", label: "HGC" },
  { id: "smartone", label: "SmarTone" },
  { id: "cmhk", label: "中國移動 (CMHK)" },
] as const;

export const MOBILE_TARGETS = [
  { id: "all", label: "不限／睇晒所有" },
  { id: "csl", label: "CSL / 1O1O" },
  { id: "smartone", label: "SmarTone" },
  { id: "cmhk", label: "中國移動 (CMHK)" },
  { id: "three", label: "3香港" },
  { id: "hkbn", label: "香港寬頻" },
] as const;

export const EXPIRY_OPTIONS = [
  { id: "1m", label: "1個月內", urgent: true },
  { id: "2-3m", label: "2–3個月內", urgent: false },
  { id: "4-6m", label: "4–6個月內", urgent: false },
  { id: "6m+", label: "半年以上／不清楚", urgent: false },
] as const;

export const FIBRE_SPEEDS = [
  { id: "any", label: "速度不限", minSpeed: undefined },
  { id: "1000", label: "1000M / 1G", minSpeed: 1000 },
  { id: "2500", label: "2.5G / 10G", minSpeed: 2500 },
] as const;

export const MOBILE_NEEDS = [
  { id: "5g", label: "5G 全速無限" },
  { id: "45g", label: "4.5G 平價入門" },
  { id: "mnp", label: "帶號轉台 MNP" },
  { id: "student", label: "學生優惠" },
  { id: "gba", label: "大灣區數據" },
  { id: "elder", label: "長者優惠" },
  { id: "local30", label: "30G 本地數據以下" },
  { id: "local100", label: "30G 至 100G 本地數據" },
  { id: "tri", label: "三地共用數據" },
] as const;

export const BUSINESS_SPEEDS = [
  { id: "any", label: "速度不限", minSpeed: undefined },
  { id: "1000", label: "1000M / 1G", minSpeed: 1000 },
  { id: "dedicated", label: "商業專線／高頻寬", minSpeed: 2500 },
] as const;

export const CUSTOMER_EXPIRY_NOTE = "客人自行提供";

export type BusinessSpeedId = (typeof BUSINESS_SPEEDS)[number]["id"];
export type TargetId = ProviderId | "all";

export function currentOptions(cat: Category) {
  if (cat === "mobile") return MOBILE_CURRENT;
  if (cat === "home5g") return HOME5G_CURRENT;
  if (cat === "business") return BUSINESS_CURRENT;
  return FIBRE_CURRENT;
}

export function targetOptions(cat: Category) {
  if (cat === "mobile") return MOBILE_TARGETS;
  if (cat === "home5g") return HOME5G_TARGETS;
  if (cat === "business") return BUSINESS_TARGETS;
  return FIBRE_TARGETS;
}

/** Keep 「不限」 and only carriers that actually have a card in this result set. */
export function targetOptionsForPlans(
  cat: Category,
  plans: readonly { providerId: ProviderId }[],
) {
  const present = new Set<string>(plans.map((plan) => plan.providerId));
  return targetOptions(cat).filter((item) => item.id === "all" || present.has(item.id));
}

export type CurrentId = ProviderId | "none" | "other";
export type ExpiryId = (typeof EXPIRY_OPTIONS)[number]["id"];
export type FibreSpeedId = (typeof FIBRE_SPEEDS)[number]["id"];
export type MobileNeedId = (typeof MOBILE_NEEDS)[number]["id"];

export function addressRequired(cat: Category) {
  return cat === "broadband";
}

export function currentLabel(id: CurrentId | "") {
  if (!id) return "";
  for (const list of [FIBRE_CURRENT, HOME5G_CURRENT, BUSINESS_CURRENT, MOBILE_CURRENT]) {
    const hit = list.find((item) => item.id === id);
    if (hit) return hit.label;
  }
  if (id in PROVIDER_MAP) return PROVIDER_MAP[id as ProviderId].name;
  return id;
}

export function targetLabel(id: TargetId | "") {
  if (!id || id === "all") return "不限 (請推薦最抵方案)";
  for (const list of [FIBRE_TARGETS, HOME5G_TARGETS, BUSINESS_TARGETS, MOBILE_TARGETS]) {
    const hit = list.find((item) => item.id === id);
    if (hit) return hit.label;
  }
  if (id in PROVIDER_MAP) return PROVIDER_MAP[id as ProviderId].name;
  return id;
}

export function expiryLabel(id: ExpiryId | "") {
  return EXPIRY_OPTIONS.find((item) => item.id === id)?.label ?? "";
}

export function expiryIdFromLabel(label: string): ExpiryId | "" {
  const trimmed = label.trim();
  if (!trimmed) return "";
  return EXPIRY_OPTIONS.find((item) => item.label === trimmed)?.id ?? "";
}

export function isIsoDate(value: string): boolean {
  return /^\d{4}-\d{2}-\d{2}$/.test(value.trim());
}

export function formatCustomerExpiry(endDate: string): string {
  const trimmed = endDate.trim();
  if (!isIsoDate(trimmed)) return "";
  if (trimmed.includes(CUSTOMER_EXPIRY_NOTE)) return trimmed;
  return `${trimmed}（${CUSTOMER_EXPIRY_NOTE}）`;
}

export function isCustomerExpiry(value: string | undefined | null): boolean {
  const trimmed = (value ?? "").trim();
  return trimmed.includes(CUSTOMER_EXPIRY_NOTE) || /^\d{4}-\d{2}-\d{2}/.test(trimmed);
}

export function staffExpiryText(raw: string | undefined | null): string {
  const trimmed = (raw ?? "").trim();
  if (!trimmed) return "未填寫";
  const iso = trimmed.match(/^(\d{4}-\d{2}-\d{2})/);
  if (iso) {
    return trimmed.includes(CUSTOMER_EXPIRY_NOTE) ? trimmed : `${iso[1]}（${CUSTOMER_EXPIRY_NOTE}）`;
  }
  return trimmed;
}

export function needLabel(cat: Category, id: string, esports = false) {
  if (esports) return "電競神線 2.5G+";
  if (cat === "mobile") return MOBILE_NEEDS.find((item) => item.id === id)?.label ?? "";
  if (cat === "business") return BUSINESS_SPEEDS.find((item) => item.id === id)?.label ?? "";
  return FIBRE_SPEEDS.find((item) => item.id === id)?.label ?? "";
}

export function excludeProvider(id: CurrentId | ""): ProviderId | undefined {
  if (!id || id === "none" || id === "other") return undefined;
  return id;
}

export function isTargetConflict(current: CurrentId | "", target: TargetId | "") {
  if (!target || target === "all") return false;
  const exclude = excludeProvider(current);
  return Boolean(exclude && exclude === target);
}

export function resolveTargetProvider(
  current: CurrentId | "",
  target: TargetId | "",
): ProviderId | undefined {
  if (!target || target === "all" || isTargetConflict(current, target)) return undefined;
  return target;
}

/** Empty means 不限. Picking 不限 clears specifics; picking a specific carrier leaves 不限 off. */
export function togglePreferredTarget(
  selected: readonly ProviderId[],
  id: TargetId,
  order: readonly string[] = [],
): ProviderId[] {
  const next =
    !id || id === "all"
      ? []
      : selected.includes(id)
        ? selected.filter((item) => item !== id)
        : [...selected, id];
  if (!order.length) return next;
  return [...next].sort((a, b) => {
    const ai = order.indexOf(a);
    const bi = order.indexOf(b);
    return (ai === -1 ? order.length : ai) - (bi === -1 ? order.length : bi);
  });
}

export function dropConflictingTargets(current: CurrentId | "", targets: readonly ProviderId[]): ProviderId[] {
  return targets.filter((id) => !isTargetConflict(current, id));
}

export function resolveTargetProviders(
  current: CurrentId | "",
  targets: readonly (TargetId | "")[],
): ProviderId[] {
  const out: ProviderId[] = [];
  for (const id of targets) {
    const resolved = resolveTargetProvider(current, id);
    if (resolved && !out.includes(resolved)) out.push(resolved);
  }
  return out;
}

export function targetListLabel(ids: readonly (TargetId | "")[]): string {
  const specific = ids.filter((id): id is ProviderId => Boolean(id) && id !== "all");
  if (!specific.length) return targetLabel("all");
  return specific.map((id) => targetLabel(id)).join("、");
}

export function currentIdFromLabel(label: string): ProviderId | undefined {
  const trimmed = label.trim();
  if (!trimmed) return undefined;
  for (const list of [FIBRE_CURRENT, HOME5G_CURRENT, BUSINESS_CURRENT, MOBILE_CURRENT]) {
    const hit = list.find((item) => item.label === trimmed);
    if (hit) return excludeProvider(hit.id);
  }
  const fromMap = (Object.keys(PROVIDER_MAP) as ProviderId[]).find(
    (id) => PROVIDER_MAP[id].name === trimmed || PROVIDER_MAP[id].nameEn === trimmed,
  );
  return fromMap;
}

export function toPortInSearch(input: {
  cat: Category;
  estate?: string;
  housing?: Housing;
  current?: CurrentId | "";
  target?: TargetId | "";
  /** Specific preferred carriers. Empty array means 不限 and overrides `target`. */
  targets?: readonly ProviderId[];
  fibreSpeed?: FibreSpeedId | "";
  businessSpeed?: BusinessSpeedId | "";
  mobileNeed?: MobileNeedId | "";
  esports?: boolean;
  expiry?: ExpiryId | "";
}): PlansSearch {
  const exclude = excludeProvider(input.current ?? "");
  const rawTargets =
    input.targets !== undefined
      ? input.targets
      : input.target && input.target !== "all"
        ? [input.target]
        : [];
  const carriers = carrierFields(resolveTargetProviders(input.current ?? "", rawTargets));
  const fibreSpeed = input.cat === "broadband" ? FIBRE_SPEEDS.find((item) => item.id === input.fibreSpeed) : undefined;
  const businessSpeed =
    input.cat === "business" ? BUSINESS_SPEEDS.find((item) => item.id === input.businessSpeed) : undefined;
  const mobile = input.mobileNeed;
  const housing = input.cat === "broadband" || input.cat === "home5g" ? input.housing : undefined;
  const detailNeed =
    mobile === "student" || mobile === "elder" || mobile === "local30" || mobile === "local100" || mobile === "tri"
      ? mobile
      : undefined;
  return {
    cat: input.cat,
    estate: input.estate?.trim() || undefined,
    housing,
    exclude,
    provider: carriers.provider,
    providers: carriers.providers,
    minSpeed: input.esports ? 2500 : fibreSpeed?.minSpeed ?? businessSpeed?.minSpeed,
    generation: mobile === "5g" ? "5g" : mobile === "45g" ? "4g" : undefined,
    portIn: mobile === "mnp" ? true : undefined,
    gba: mobile === "gba" ? true : undefined,
    need: detailNeed,
    esports: input.esports ? true : undefined,
    sort: input.esports ? "speed" : undefined,
    expiry: input.expiry || undefined,
  };
}

export function fromPortInSearch(search: PlansSearch) {
  const current = (search.exclude ?? "") as CurrentId | "";
  const targets = preferredProviderIds(search);
  const target = (targets[0] ?? "all") as TargetId;
  const expiry = (search.expiry ?? "") as ExpiryId | "";
  const esports = Boolean(search.esports);
  const floor = search.minSpeed ?? search.speed ?? 0;
  let fibreSpeed: FibreSpeedId | "" = "";
  if (search.cat === "broadband") {
    fibreSpeed = esports || floor >= 2500 ? "2500" : floor >= 1000 ? "1000" : "any";
  }
  let businessSpeed: BusinessSpeedId | "" = "";
  if (search.cat === "business") {
    businessSpeed = floor >= 2500 ? "dedicated" : floor >= 1000 ? "1000" : "any";
  }
  let mobileNeed: MobileNeedId | "" = "";
  if (search.cat === "mobile") {
    if (
      search.need === "student" ||
      search.need === "elder" ||
      search.need === "local30" ||
      search.need === "local100" ||
      search.need === "tri"
    ) {
      mobileNeed = search.need;
    } else if (search.gba) mobileNeed = "gba";
    else if (search.portIn) mobileNeed = "mnp";
    else if (search.generation === "5g") mobileNeed = "5g";
    else if (search.generation === "4g") mobileNeed = "45g";
  }
  return { current, target, targets, expiry, fibreSpeed, businessSpeed, mobileNeed, esports };
}

export function mergePortInSearch(
  base: PlansSearch,
  intake: Parameters<typeof toPortInSearch>[0],
): PlansSearch {
  const next = toPortInSearch(intake);
  return {
    cat: next.cat,
    estate: next.estate,
    housing: next.housing,
    exclude: next.exclude,
    provider: next.provider,
    providers: next.providers,
    minSpeed: next.minSpeed,
    generation: next.generation,
    portIn: next.portIn,
    gba: next.gba,
    need: next.need,
    esports: next.esports,
    expiry: next.expiry,
    sort: next.sort ?? base.sort,
    q: base.q,
    saved: base.saved,
    intake: base.intake && next.cat === "broadband" ? true : undefined,
    from: base.from,
  };
}

export type WhatsAppFormData = {
  serviceType: string;
  address?: string;
  housing?: string;
  currentProvider: string;
  targetProvider?: string;
  expiry: string;
  need: string;
  planName?: string;
  monthlyFee?: number;
  esports?: boolean;
  source?: "ai" | "filter";
};

export function portInQuoteMessage(formData: WhatsAppFormData) {
  return salesQuoteMessage({
    serviceType: formData.serviceType,
    address: formData.address,
    housing: formData.housing,
    currentProvider: formData.currentProvider,
    targetProvider: formData.targetProvider,
    expiry: formData.expiry,
    need: formData.need,
    planName: formData.planName,
    monthlyFee: formData.monthlyFee,
    esports: formData.esports,
    source: formData.source,
  });
}

export function generateWhatsAppLink(formData: WhatsAppFormData, phone: string = SITE.whatsappE164) {
  return quoteWhatsappHref(portInQuoteMessage(formData), phone);
}

export function housingDisplay(housing?: string) {
  if (!housing) return "";
  return housing in HOUSING_LABEL ? HOUSING_LABEL[housing as Housing] : housing;
}

export function serviceTypeLabel(cat: Category) {
  return CATEGORY_LABEL[cat];
}

export type InquiryQuote = {
  estate?: string;
  housing?: string;
  currentProvider?: string;
  targetProvider?: string;
  expiry?: string;
  customerExpiry?: string;
  need?: string;
  serviceType?: string;
  esports?: boolean;
  source?: "ai" | "filter";
};

export function shouldUsePortInQuote(inquiry?: InquiryQuote | null) {
  return Boolean(inquiry?.currentProvider || inquiry?.source === "ai" || inquiry?.serviceType || inquiry?.customerExpiry);
}

export function portInQuoteFromInquiry(
  inquiry: InquiryQuote,
  plan?: { name: string; monthlyFee: number; providerId?: string },
) {
  const provider =
    plan?.providerId && plan.providerId in PROVIDER_MAP
      ? PROVIDER_MAP[plan.providerId as ProviderId].name
      : "";
  const planName = plan?.name
    ? provider && !plan.name.startsWith(provider)
      ? `${provider} ${plan.name}`
      : plan.name
    : "";
  return portInQuoteMessage({
    serviceType: inquiry.serviceType || "",
    address: inquiry.estate,
    housing: housingDisplay(inquiry.housing),
    currentProvider: inquiry.currentProvider || "",
    targetProvider: inquiry.targetProvider || "",
    expiry: inquiry.customerExpiry || inquiry.expiry || "",
    need: inquiry.need || "",
    planName,
    monthlyFee: plan?.monthlyFee,
    esports: inquiry.esports,
    source: inquiry.source === "ai" ? "ai" : "filter",
  });
}
