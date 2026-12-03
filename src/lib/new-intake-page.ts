import { ESTATE_PAGES } from "./estate-pages.ts";
import { HKBN_INTAKE_OFFER_ESTATES, NEW_INTAKE } from "./estate-new-intake-names.ts";
import { compact, ESTATES } from "./estates.ts";
import { filterPlans } from "./plan-filter.ts";
import { formatFee, type Housing, type Plan } from "./plans.ts";
import { isTransitionalHousingEstate } from "./transitional-housing.ts";

export type NewIntakeOffer = {
  id: string;
  name: string;
  monthlyFee: number;
  contractMonths: number;
};

export type NewIntakeCard = {
  name: string;
  slug?: string;
  district: string;
  housing?: Housing;
  transitional: boolean;
  simplePublic: boolean;
  offers: NewIntakeOffer[];
  /** Set only when a traditional public card ties the two HK$75 / 36-month plans. */
  publicFace?: PublicIntakeFace;
};

/** Owner wording for a private card that has no named project price. */
export const PRIVATE_NO_PROJECT_PRICE_ZH =
  "私樓 1000M 參考 HK$88–$109／月起・可預查機房開通及延遲生效期";
export const PRIVATE_NO_PROJECT_PRICE_EN =
  "Private 1000M reference from HK$88–$109/month. Ask about equipment-room activation and a deferred start date.";

export function isPrivateNoProjectPrice(card: NewIntakeCard): boolean {
  return card.housing === "private" && card.offers.length === 0 && !card.transitional;
}

/** Display name for those four cards. The catalogue plan name stays unchanged. */
export const PUBLIC_HGC_FACE = "2000M 新入伙特選（36 個月＋Wi-Fi 7）";
export const PUBLIC_HGC_FACE_EN = "2000M new-move-in offer (36 months + Wi-Fi 7)";
export const PUBLIC_HKBN_FACE = "香港寬頻 2×1000M 新入伙特選（36 個月）";
export const PUBLIC_HKBN_FACE_EN = "HKBN 2×1000M new-move-in offer (36 months)";

const HGC_TIE_ID = "hgc-ftth-2000-hos-36m";
const HKBN_TIE_ID = "hkbn-ftth-2x1000-36m-75-intake";

export type PublicIntakeFace = {
  leadName: string;
  leadNameEn: string;
  alsoName: string;
  alsoNameEn: string;
  monthlyFee: number;
  contractMonths: number;
  moreCount: number;
};

const HKBN_INTAKE = new Set<string>(HKBN_INTAKE_OFFER_ESTATES);

function offerOf(plan: Plan): NewIntakeOffer {
  return {
    id: plan.id,
    name: plan.name,
    monthlyFee: plan.monthlyFee,
    contractMonths: plan.contractMonths,
  };
}

function isLightPublicHousing(name: string, aliases: readonly string[]): boolean {
  if (name.includes("簡約公屋")) return true;
  return aliases.some((alias) => alias.includes("簡約公屋") || alias.includes("LPH"));
}

function sortOffers(offers: NewIntakeOffer[]): NewIntakeOffer[] {
  return [...offers].sort(
    (a, b) =>
      a.monthlyFee - b.monthlyFee ||
      a.contractMonths - b.contractMonths ||
      a.id.localeCompare(b.id),
  );
}

/**
 * Traditional public rental only, and only when HGC 2000M and HKBN 2×1000M
 * tie on fee and term. The HGC catalogue name stays on the other cards.
 */
export function publicIntakeFace(offers: NewIntakeOffer[]): PublicIntakeFace | undefined {
  const hgc = offers.find((offer) => offer.id === HGC_TIE_ID);
  const hkbn = offers.find((offer) => offer.id === HKBN_TIE_ID);
  if (!hgc || !hkbn) return undefined;
  if (hgc.monthlyFee !== hkbn.monthlyFee || hgc.contractMonths !== hkbn.contractMonths)
    return undefined;
  return {
    leadName: PUBLIC_HGC_FACE,
    leadNameEn: PUBLIC_HGC_FACE_EN,
    alsoName: PUBLIC_HKBN_FACE,
    alsoNameEn: PUBLIC_HKBN_FACE_EN,
    monthlyFee: hgc.monthlyFee,
    contractMonths: hgc.contractMonths,
    moreCount: offers.filter((offer) => offer.id !== HGC_TIE_ID && offer.id !== HKBN_TIE_ID).length,
  };
}

export function publicIntakeLeadLine(face: PublicIntakeFace, locale: "zh" | "en"): string {
  const fee = formatFee(face.monthlyFee);
  if (locale === "en") return `Named move-in offer ${fee}/mo · ${face.leadNameEn}`;
  return `指定新入伙優惠 ${fee}／月 · ${face.leadName}`;
}

export function publicIntakeAlsoLine(face: PublicIntakeFace, locale: "zh" | "en"): string {
  if (locale === "en") {
    if (face.moreCount <= 0) return face.alsoNameEn;
    const rest =
      face.moreCount === 1 ? "1 more named offer" : `${face.moreCount} more named offers`;
    return `${face.alsoNameEn}, plus ${rest}`;
  }
  return face.moreCount > 0
    ? `另有${face.alsoName}，另有 ${face.moreCount} 個指定優惠`
    : `另有${face.alsoName}`;
}

/** ItemList description. The four public cards name both tied plans. */
export function intakeListDescription(card: NewIntakeCard): string | undefined {
  const face = card.publicFace;
  if (face) {
    const fee = formatFee(face.monthlyFee);
    const both = `${face.leadName} ${fee}／月；${face.alsoName} ${fee}／月`;
    return face.moreCount > 0 ? `${both}；另有 ${face.moreCount} 個指定優惠` : both;
  }
  const offer = card.offers[0];
  if (!offer) return undefined;
  return `${offer.name} ${formatFee(offer.monthlyFee)}／月`;
}

function childBlocks(name: string) {
  const parentKey = compact(name);
  if (parentKey.length < 2) return [];
  return ESTATES.filter((child) => {
    if (child.name === name) return false;
    return [child.name, ...child.aliases].some((raw) => {
      const needle = compact(raw);
      if (!needle.startsWith(parentKey) || needle === parentKey) return false;
      const rest = needle.slice(parentKey.length);
      return rest.length >= 1 && /[座樓閣期]/.test(rest);
    });
  });
}

function housingFor(name: string): Housing | undefined {
  const exact = ESTATES.find((estate) => estate.name === name);
  if (exact && isTransitionalHousingEstate(exact)) return undefined;
  if (isTransitionalHousingEstate({ name })) return undefined;
  if (exact) return exact.housing;
  const kids = childBlocks(name);
  const kinds = [...new Set(kids.map((item) => item.housing))];
  if (kinds.length === 1) return kinds[0];
  if (name.includes("簡約公屋") || name.endsWith("邨")) return "public";
  if (HKBN_INTAKE.has(name) && name.endsWith("苑")) return "hos";
  return undefined;
}

/** Every new-move-in name. A fee appears only when that address unlocks a named offer. */
export function newIntakeCards(): NewIntakeCard[] {
  const pageByName = new Map(ESTATE_PAGES.map((page) => [page.estate.name, page]));
  return NEW_INTAKE.map((item) => {
    const record = ESTATES.find((estate) => estate.name === item.name);
    const transitional = isTransitionalHousingEstate(record ?? { name: item.name });
    const housing = housingFor(item.name);
    const traditionalPublic =
      housing === "public" && !isLightPublicHousing(item.name, record?.aliases ?? []);
    const offers = housing
      ? sortOffers(
          filterPlans({ cat: "broadband", estate: item.name, housing, intake: true }).map(offerOf),
        )
      : [];
    const publicFace = traditionalPublic ? publicIntakeFace(offers) : undefined;
    return {
      name: item.name,
      slug: pageByName.get(item.name)?.slug,
      district: item.group,
      housing,
      transitional,
      simplePublic: item.name.includes("簡約公屋"),
      offers,
      ...(publicFace ? { publicFace } : {}),
    };
  });
}
