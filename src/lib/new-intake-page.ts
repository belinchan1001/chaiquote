import { ESTATE_PAGES } from "./estate-pages.ts";
import { HKBN_INTAKE_OFFER_ESTATES, NEW_INTAKE } from "./estate-new-intake-names.ts";
import { compact, ESTATES } from "./estates.ts";
import { filterPlans } from "./plan-filter.ts";
import type { Housing, Plan } from "./plans.ts";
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

/** Public-rental preview when it ties the HOS/LPH 2000M plan on fee and term. */
const PUBLIC_INTAKE_PREVIEW_ID = "hkbn-ftth-2x1000-36m-75-intake";

function isLightPublicHousing(name: string, aliases: readonly string[]): boolean {
  if (name.includes("簡約公屋")) return true;
  return aliases.some((alias) => alias.includes("簡約公屋") || alias.includes("LPH"));
}

/**
 * Fee, then term, then id. Traditional public rental ties HKBN 2×1000M with
 * the HOS/LPH plan; id order would lead with the HOS title. Keep that offer
 * in the list and lead with the public intake plan instead. HOS and 簡約公屋
 * keep the fee order.
 */
export function orderNewIntakeOffers(
  offers: NewIntakeOffer[],
  traditionalPublic: boolean,
): NewIntakeOffer[] {
  const sorted = [...offers].sort(
    (a, b) =>
      a.monthlyFee - b.monthlyFee ||
      a.contractMonths - b.contractMonths ||
      a.id.localeCompare(b.id),
  );
  if (!traditionalPublic) return sorted;
  const index = sorted.findIndex((offer) => offer.id === PUBLIC_INTAKE_PREVIEW_ID);
  if (index <= 0) return sorted;
  const pick = sorted[index];
  const lead = sorted[0];
  if (!pick || !lead) return sorted;
  if (pick.monthlyFee !== lead.monthlyFee || pick.contractMonths !== lead.contractMonths)
    return sorted;
  return [pick, ...sorted.slice(0, index), ...sorted.slice(index + 1)];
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
      ? orderNewIntakeOffers(
          filterPlans({ cat: "broadband", estate: item.name, housing, intake: true }).map(offerOf),
          traditionalPublic,
        )
      : [];
    return {
      name: item.name,
      slug: pageByName.get(item.name)?.slug,
      district: item.group,
      housing,
      transitional,
      simplePublic: item.name.includes("簡約公屋"),
      offers,
    };
  });
}
