import type { Guide, GuideFlowBlock, GuideLink, GuideMatrix, GuideSection } from "./guides.ts";
import { MESSAGES } from "./messages.ts";
import { VILLAGE_SPECIFIED_ADDRESS_CITE, VILLAGE_SPECIFIED_ADDRESS_CITE_EN } from "./site.ts";
import { filterPlans } from "./plan-filter.ts";
import {
  PLANS,
  averageFee,
  formatFee,
  getPlan,
  isOfferExpired,
  type Housing,
  type Plan,
} from "./plans.ts";

/**
 * Evergreen HKBN and Netvigator plan guides.
 * Fees, terms, waived months, rebates, routers and housing are read from plan cards.
 */

export const HKBN_GUIDE_TITLE =
  "2027 香港寬頻 (HKBN) 月費比較：1000M、雙1000M 及 2500M 計劃條款拆解｜齊Quote";

export const NETVIGATOR_GUIDE_TITLE =
  "2027 網上行 (Netvigator) 月費比較：1000M、2500M 及村屋光纖計劃拆解｜齊Quote";

/** Visible H1 and guide-card title. seoTitle keeps the brand suffix. */
export const HKBN_VISIBLE_TITLE =
  "2027 香港寬頻 (HKBN) 月費比較：1000M、雙1000M 及 2500M 計劃條款拆解";

export const NETVIGATOR_VISIBLE_TITLE =
  "2027 網上行 (Netvigator) 月費比較：1000M、2500M 及村屋光纖計劃拆解";

const UPDATED = "2026-12-03";

const POSITION_ZH = "齊Quote 係獨立比較平台，唔係電訊商官網、附屬機構或官方客服。";
const POSITION_EN =
  "ChaiQuote is an independent comparison site, not a carrier official website, subsidiary or official customer service.";
const REMUN_ZH = "經本站查詢或轉介申請唔會另收費；營運方或會就部分轉介獲得報酬。";
const REMUN_EN =
  "Enquiries or referred applications through this site do not carry a separate fee; the operator may receive remuneration for some referrals.";

const HOUSING_ZH: Record<Housing, string> = {
  public: "公屋",
  hos: "居屋",
  private: "私樓",
  village: "村屋",
};

const HOUSING_EN: Record<Housing, string> = {
  public: "public",
  hos: "HOS",
  private: "private",
  village: "village",
};

export type CarrierGuideProvider = "hkbn" | "netvigator" | "cmhk" | "hgc" | "icable";

export const SINGLE_BRAND_GUIDE_SLUGS = [
  "hkbn-broadband-plans",
  "netvigator-broadband-plans",
  "cmhk-broadband-plans",
  "hgc-broadband-plans",
  "icable-broadband-plans",
] as const;

export function carrierBroadbandReferencePlans(providerId: CarrierGuideProvider): Plan[] {
  return PLANS.filter(
    (plan) =>
      plan.providerId === providerId &&
      plan.category === "broadband" &&
      !plan.unpublished &&
      !plan.staffOffer &&
      !isOfferExpired(plan),
  ).sort((a, b) => {
    const village = (plan: Plan) =>
      plan.housing !== "all" && plan.housing.every((item) => item === "village") ? 1 : 0;
    return village(a) - village(b) || a.monthlyFee - b.monthlyFee || a.id.localeCompare(b.id);
  });
}

function must(id: string): Plan {
  const plan = getPlan(id);
  if (!plan) throw new Error(`missing plan ${id}`);
  return plan;
}

function housingZh(plan: Plan): string {
  if (plan.housing === "all") return "公屋、居屋、私樓、村屋";
  return plan.housing.map((id) => HOUSING_ZH[id]).join("、");
}

function housingEn(plan: Plan): string {
  if (plan.housing === "all") return "public, HOS, private and village";
  return plan.housing.map((id) => HOUSING_EN[id]).join(", ");
}

function money(value: number): string {
  return `HK$${value.toLocaleString("en-US")}`;
}

/** Waived-month average. Do not use when waived months and rebate are both zero. */
function averageFormula(plan: Plan): string {
  return `HK$${plan.monthlyFee} × ${paidMonths(plan)} ÷ ${plan.contractMonths} ≈ ${formatFee(averageFee(plan))}／月`;
}

/** Contract face total. Not a fee × term ÷ term identity. */
function totalFormula(plan: Plan): string {
  const total = plan.monthlyFee * paidMonths(plan) - (plan.rebate ?? 0);
  return `HK$${plan.monthlyFee} × ${paidMonths(plan)} = ${money(total)}`;
}

function cardLine(plan: Plan): string {
  return `${link(plan)}：牌面 HK$${plan.monthlyFee}、${plan.contractMonths} 個月、豁免 ${plan.freeMonths} 個月、適用${housingZh(plan)}。`;
}

function cardLineEn(plan: Plan): string {
  return `${link(plan)}: labelled HK$${plan.monthlyFee}, ${plan.contractMonths} months, ${plan.freeMonths} waived month(s), ${housingEn(plan)}.`;
}

function link(plan: Plan): string {
  return `[${plan.name}](/plans/${plan.id})`;
}

function routerCell(plan: Plan, empty: string): string {
  const hit = plan.perks.find((perk) =>
    /路由器|BE220|BE230|BE25|EA9350|MX4050|EB610|GE550|GE800|EB810/.test(perk),
  );
  return hit ?? empty;
}

function perk(plan: Plan, pattern: RegExp): string {
  return plan.perks.find((item) => pattern.test(item)) ?? "";
}

function rawAverage(plan: Plan): string {
  const value =
    (plan.monthlyFee * (plan.contractMonths - plan.freeMonths) - (plan.rebate ?? 0)) / plan.contractMonths;
  return value.toFixed(3);
}

function paidMonths(plan: Plan): number {
  return plan.contractMonths - plan.freeMonths;
}

function section(
  heading: string,
  blocks: GuideFlowBlock[],
  extra?: { matrix?: GuideMatrix; jumps?: GuideLink[] },
): GuideSection {
  return {
    heading,
    paragraphs: blocks.flatMap((block) =>
      block.kind === "ul" || block.kind === "ol" || block.kind === "rows" ? block.items : [block.text],
    ),
    flow: blocks,
    matrix: extra?.matrix,
    jumps: extra?.jumps,
  };
}

function filterJumps(provider: CarrierGuideProvider, english: boolean): GuideLink[] {
  const base = `/plans?cat=broadband&provider=${provider}`;
  const items = [
    ["public", "公屋", "Public housing"],
    ["hos", "居屋", "HOS"],
    ["private", "私樓", "Private"],
    ["intake", "新入伙", "New intake"],
    ["village", "村屋", "Village"],
  ] as const;
  return items.map(([key, zh, en]) => ({
    href: key === "intake" ? `${base}&intake=true` : `${base}&housing=${key}`,
    label: english ? en : zh,
    labelEn: en,
  }));
}

function overview(plans: Plan[], caption: string, note: string, emptyRouter: string): GuideMatrix {
  return {
    caption,
    keepWords: true,
    headers: ["計劃", "牌面月費", "合約", "豁免月數", "適用樓類", "路由器"],
    rows: plans.map((plan) => [
      link(plan),
      `HK$${plan.monthlyFee}`,
      `${plan.contractMonths} 個月`,
      String(plan.freeMonths),
      housingZh(plan),
      routerCell(plan, emptyRouter),
    ]),
    notes: [note],
  };
}

function overviewEn(plans: Plan[], caption: string, note: string): GuideMatrix {
  return {
    caption,
    keepWords: true,
    headers: ["Plan", "Labelled fee", "Term", "Waived months", "Housing", "Router"],
    rows: plans.map((plan) => [
      link(plan),
      `HK$${plan.monthlyFee}`,
      `${plan.contractMonths} months`,
      String(plan.freeMonths),
      housingEn(plan),
      routerCell(plan, "No router model on the card"),
    ]),
    notes: [note],
  };
}

/** Guide copy only. These cards stay on pricing pages; this article does not cite them. */
const HKBN_GUIDE_OMIT = new Set([
  "hkbn-ftth-1000-24m-0-flash",
  "hkbn-ftth-1000-36m-63-flash",
]);
const hkbnCited = carrierBroadbandReferencePlans("hkbn").filter((plan) => !HKBN_GUIDE_OMIT.has(plan.id));
const nvPlans = carrierBroadbandReferencePlans("netvigator");
const hkbnListed = filterPlans({ cat: "broadband", provider: "hkbn" }).length;
const nvListed = filterPlans({ cat: "broadband", provider: "netvigator" }).length;
const flash36 = must("hkbn-ftth-1000-36m-98-sep30");
const flash24 = must("hkbn-ftth-1000-24m-98-sep30");
const intake75 = must("hkbn-ftth-2x1000-36m-75-intake");
const intake99 = must("hkbn-ftth-1000-36m-99-intake");
const intake149a = must("hkbn-ftth-2500-24m-149-intake");
const intake149b = must("hkbn-ftth-2500-36m-149-intake");
const regular109 = must("hkbn-ftth-1000-24m-109");
const entertain178 = must("hkbn-ftth-2500-36m-178-sep30");
const village229 = must("hkbn-village-2000-24m");
const village275 = must("hkbn-village-2000-be230");
const dual98 = must("hkbn-ftth-1000-36m-98");
const single149 = must("hkbn-ftth-2500-24m-149");
const single218 = must("hkbn-ftth-2500-12m-218");
const mesh128 = must("hkbn-ftth-1000-36m-128");
const choice168 = must("hkbn-ftth-1000-12m-168");
const borrow169 = must("hkbn-ftth-2500-24m-169-eb610v");
const flash128 = must("hkbn-ftth-1000-36m-128-sep30");
const flash148 = must("hkbn-ftth-2500-24m-148-sep30");
const flash158 = must("hkbn-ftth-2500-36m-158-sep30");
const village378 = must("hkbn-village-1000-27m");
const villageUpgrade = must("hkbn-village-2500-upgrade");

const nv108 = must("netvigator-ftth-1000-36m-108-wifi7");
const nvPublic108 = must("netvigator-ftth-1000-public-36m-108");
const nvPrivate108 = must("netvigator-ftth-1000-private-36m-118");
const nv2500Public = must("netvigator-ftth-2500-public-36m-158");
const nv2500Private = must("netvigator-ftth-2500-private-36m-176");
const nv2500Ex24 = must("netvigator-ftth-2500-private-24m");
const nv2500Ex36 = must("netvigator-ftth-2500-exclusive-36m-244");
const nvVillage1000a = must("netvigator-ftth-1000-village-24m");
const nvVillage1000b = must("netvigator-ftth-1000-village-36m");
const nvVillage2500a = must("netvigator-ftth-2500-village-24m");
const nvVillage2500b = must("netvigator-ftth-2500-village-36m");
const nv10000 = must("netvigator-ftth-10000");

const hkbnCount = hkbnCited.length;
const nvCount = nvPlans.length;
const HKBN_START_LINE = `指定新入伙公居屋牌面 HK$${intake75.monthlyFee}／月，一般公居屋及私樓牌面 HK$${dual98.monthlyFee}／月，特選村屋牌面 HK$${village229.monthlyFee}／月`;
const nvUrbanMid = nvPlans.filter((plan) => {
  const village = plan.housing !== "all" && plan.housing.every((item) => item === "village");
  const speed = plan.speedMbps ?? 0;
  return !village && speed >= 1000 && speed <= 2500;
});
const nvFlagship = nvPlans.filter((plan) => (plan.speedMbps ?? 0) > 2500);
const nvVillagePlans = nvPlans.filter(
  (plan) => plan.housing !== "all" && plan.housing.every((item) => item === "village"),
);
const nvMidMin = Math.min(...nvUrbanMid.map((plan) => plan.monthlyFee));
const nvMidMax = Math.max(...nvUrbanMid.map((plan) => plan.monthlyFee));
const nvVillageMin = Math.min(...nvVillagePlans.map((plan) => plan.monthlyFee));
const nvVillageMax = Math.max(...nvVillagePlans.map((plan) => plan.monthlyFee));
const nvFlag = nvFlagship[0];
const nvOpen = `公屋、居屋及私樓 1000M–2500M 牌面 HK$${nvMidMin} 至 HK$${nvMidMax}／月（另有 ${nvFlag?.speedMbps ?? ""}M 計劃 HK$${nvFlag?.monthlyFee ?? ""}），村屋牌面 HK$${nvVillageMin} 至 HK$${nvVillageMax}／月`;

const DISCLAIMER_ZH =
  "以上只供參考，唔係排名。實際覆蓋、安裝期、月費、合約同路由器條款，一律以電訊商確認為準。";
const DISCLAIMER_EN =
  "For reference only. This is not a ranking. The carrier confirms coverage, install timing, fees, the contract and router terms.";

const hkbnDescription = `香港寬頻家居光纖要分公屋、居屋、私樓同村屋。本頁引用 ${hkbnCount} 個參考計劃。${HKBN_START_LINE}。限時快閃牌面 HK$${flash36.monthlyFee} 要喺 2026-12-15 前成功登記。以計劃卡為準。`;
const nvDescription = `網上行家居光纖要分公屋、居屋、私樓同村屋。2026年12月目錄收錄 ${nvCount} 個參考計劃。公屋、居屋同私樓 1000M 連電話及 Wi-Fi 7 例子係 HK$${nv108.monthlyFee}、${nv108.contractMonths} 個月；村屋 1000M 係 HK$${nvVillage1000b.monthlyFee}，村屋 2500M 係 HK$${nvVillage2500b.monthlyFee}，24 個月同 36 個月都有。以計劃卡為準。`;

const hkbnFaqLead = "香港寬頻下面嘅答案只用目錄卡上嘅牌面月費、合約月數同豁免月數。";
const nvFaqLead = "網上行下面嘅答案只用目錄卡上嘅牌面月費、合約月數同適用樓類。";

function hkbnBody(): GuideSection[] {
  return [
    section(
      "計劃總覽",
      [
        {
          kind: "p",
          text: `香港寬頻呢${hkbnCount}個家居光纖參考計劃，下表列牌面月費、合約月數同適用樓類。`,
        },
        {
          kind: "p",
          text: `本頁引用 ${hkbnCount} 個。公開格價頁唔揀屋苑時篩到 ${hkbnListed} 個；其餘 ${hkbnCount - hkbnListed} 個要指定屋苑或新入伙先顯示。公居屋要分開撳公屋同居屋，因為篩選一次只揀一個樓類。`,
        },
      ],
      {
        matrix: overview(
          hkbnCited,
          `香港寬頻家居光纖參考計劃（本頁引用 ${hkbnCount} 張，牌面月費）`,
          "豁免月數用卡上計平均月費用嘅欄。禮遇句子如果同呢欄唔同，正文會分開寫，唔會另造一個平均數。",
          "卡上未列路由器型號",
        ),
        jumps: filterJumps("hkbn", false),
      },
    ),
    section("限時快閃：36 個月免 3 個月，對 24 個月免 2 個月", [
      {
        kind: "p",
        text: `香港寬頻兩張HK$${flash36.monthlyFee}快閃卡要喺2026-12-15前成功登記，分別免${flash36.freeMonths}個月同免${flash24.freeMonths}個月。`,
      },
      {
        kind: "p",
        text: `${cardLine(flash36)}限制欄寫只適用於 2026 年 9 月 22 日至 12 月 15 日成功登記，適用公屋、居屋及私人樓宇，不適用於村屋。禮遇寫「${perk(flash36, /BE220/)}」。`,
      },
      {
        kind: "p",
        text: `${cardLine(flash24)}同一段登記期。禮遇只寫「${flash24.perks[0] ?? ""}」，冇寫路由器型號。合約係 24 個月，短過 36 個月；呢張卡本身冇寫租住。另一張常規卡 ${link(regular109)} 嘅適合欄先寫明適合租住單位。`,
      },
      {
        kind: "p",
        text: `兩張卡都係牌面 HK$${flash36.monthlyFee}。36 個月實付 ${paidMonths(flash36)} 個月，24 個月實付 ${paidMonths(flash24)} 個月。未四捨五入都係 ${rawAverage(flash36)}，目錄平均月費（一位小數）都係 ${formatFee(averageFee(flash36))}。預繳 HK$200 與首 4 個月合共 HK$200 回贈互相抵銷（淨額 HK$0），並非額外月費折扣，故平均月費維持 HK$89.8。`,
      },
      { kind: "formula", text: averageFormula(flash36) },
      { kind: "formula", text: averageFormula(flash24) },
    ]),
    section("指定新入伙名單", [
      {
        kind: "p",
        text: `香港寬頻指定新入伙牌面係HK$${intake75.monthlyFee}、HK$${intake99.monthlyFee}同HK$${intake149a.monthlyFee}，最長可延遲生效365日。`,
      },
      {
        kind: "p",
        text: "四張卡都只適用公屋同居屋，要指定新入伙屋苑先顯示，唔適用私樓同村屋。限制欄寫自動續約、豁免安裝費，同可延遲服務生效日最長 365 日。",
      },
      {
        kind: "ul",
        items: [cardLine(intake75), cardLine(intake99), cardLine(intake149a), cardLine(intake149b)],
      },
      {
        kind: "p",
        text: `${link(intake75)} 寫「${perk(intake75, /2×1000M/)}」，並送 TP-Link Archer BE220。${link(intake99)} 寫六選一 OTT，同時有首 36 個月額外免費 1000M 副線同 BE220。兩張 HK$${intake149a.monthlyFee} 2500M 卡都送 TP-Link Archer BE230；24 個月嗰張 OTT 係 12 個月，36 個月嗰張 OTT 係 24 個月，並都有家居電話。`,
      },
    ]),
    section("常規計劃同娛樂組合", [
      {
        kind: "p",
        text: `香港寬頻常規同娛樂組合例子，牌面由HK$${regular109.monthlyFee}至HK$${entertain178.monthlyFee}，要對返合約同樓類。`,
      },
      {
        kind: "p",
        text: `呢個跨度只係下面呢幾張卡嘅牌面。${HKBN_START_LINE}。`,
      },
      {
        kind: "ul",
        items: [
          cardLine(regular109),
          cardLine(mesh128),
          cardLine(choice168),
          cardLine(single149),
          cardLine(borrow169),
          cardLine(flash128),
          cardLine(flash148),
          cardLine(flash158),
          cardLine(entertain178),
        ],
      },
      {
        kind: "p",
        text: `${link(regular109)} 冇列路由器型號，安裝費欄寫豁免（原價 HK$680），適合欄寫適合租住單位。${link(mesh128)} 送 TP-Link Deco BE25 兩件裝。${link(choice168)} 安裝費欄寫須繳付 HK$680，禮遇係 BE220、愛奇藝、JOOX 或 WeTV 四選一。${link(borrow169)} 寫借用 TP-Link Aginet EB610v，合約後須歸還。`,
      },
      {
        kind: "p",
        text: `${link(flash128)} 同 ${link(flash158)}、${link(entertain178)} 都係限時快閃，豁免 ${flash128.freeMonths} 個月，登記期同樣係 2026-09-22 至 2026-12-15。HK$${flash158.monthlyFee} 只適用公屋同居屋，並寫 BE230、家居電話、Disney+ 同 myTV SUPER。HK$${entertain178.monthlyFee} 只適用私人樓宇，禮遇寫 myTV SUPER 同 Disney+，冇寫路由器型號。${link(flash148)} 係 2500M 連家居電話同 BE230。`,
      },
    ]),
    section("特選村屋 2000M", [
      {
        kind: "p",
        text: `香港寬頻特選村屋2000M卡牌面HK$${village229.monthlyFee}、${village229.contractMonths}個月，只適用指定村屋地址。`,
      },
      {
        kind: "p",
        text: `${cardLine(village229)}安裝費欄寫豁免（原價 HK$680）。禮遇只寫可延遲服務生效日最長 365 日，冇列路由器型號。限制欄寫 HGC 已有光纖覆蓋嘅村屋不適用，實際覆蓋須另行核對。公屋、居屋同私樓嗰啲 HK$${flash36.monthlyFee} 卡寫明不適用於村屋。`,
      },
      {
        kind: "p",
        text: `同一 2000M 另有 ${link(village275)}，牌面 HK$${village275.monthlyFee}、${village275.contractMonths} 個月，禮遇寫送 TP-Link BE230。村屋牌面最高係 HK$${village378.monthlyFee}：${link(village378)} 係 27 個月、豁免 ${village378.freeMonths} 個月；${link(villageUpgrade)} 牌面同樣 HK$${villageUpgrade.monthlyFee}，禮遇寫必須加購路由器，每月 HK$46（只繳 24 個月，合共 HK$1,104）。`,
      },
    ]),
    section("預繳回贈同自動續約", [
      {
        kind: "p",
        text: "香港寬頻多張家居光纖卡要預繳HK$200，首4個月每月回贈HK$50。",
      },
      {
        kind: "p",
        text: `${link(flash36)} 嘅預繳欄寫「${flash36.prepaid ?? ""}」。預繳 HK$200 與首 4 個月合共 HK$200 回贈互相抵銷（淨額 HK$0），並非額外月費折扣，故平均月費維持 HK$89.8。`,
      },
      { kind: "formula", text: "HK$50 × 4 = HK$200" },
      {
        kind: "p",
        text: `${link(dual98)} 嘅限制欄寫「本計劃為自動續約」。寫有呢句先當會自動續；冇寫就唔好套落其他卡。續約價以電訊商確認為準。`,
      },
    ]),
    section(
      "雙 1000M 同單線 2500M",
      [
        {
          kind: "p",
          text: "香港寬頻2×1000M係兩條1000M線並附BE220，單線2500M卡就寫BE230。",
        },
        {
          kind: "p",
          text: `${link(intake75)} 寫「${perk(intake75, /2×1000M/)}」，路由器係 TP-Link Archer BE220。${link(dual98)} 牌面 HK$${dual98.monthlyFee}、${dual98.contractMonths} 個月、豁免 ${dual98.freeMonths} 個月，禮遇寫「${perk(dual98, /副線/)}」，同樣送 BE220。兩張都係兩條 1000M，各自以 1G 計，唔係一條 2500M。`,
        },
        {
          kind: "p",
          text: `${link(single149)} 係單線 2500M，牌面 HK$${single149.monthlyFee}、${single149.contractMonths} 個月，禮遇寫送指定 TP-Link BE230。${link(single218)} 卡名寫 2.5Gbps，牌面 HK$${single218.monthlyFee}、${single218.contractMonths} 個月，送 TP-Link Archer BE230。卡未列 BE220 或 BE230 嘅 LAN 埠速率，比較基礎係兩條獨立 1G 線，對一條 2500M 線。`,
        },
      ],
      {
        matrix: {
          caption: "香港寬頻 2×1000M（BE220）同單線 2500M（BE230）卡上寫法",
          keepWords: true,
          headers: ["項目", "兩條 1000M，附 BE220", "單線 2500M，附 BE230"],
          rows: [
            ["代表卡", `${link(intake75)}；${link(dual98)}`, `${link(single149)}；${link(single218)}`],
            [
              "牌面同合約",
              `HK$${intake75.monthlyFee}／${intake75.contractMonths} 個月；HK$${dual98.monthlyFee}／${dual98.contractMonths} 個月`,
              `HK$${single149.monthlyFee}／${single149.contractMonths} 個月；HK$${single218.monthlyFee}／${single218.contractMonths} 個月`,
            ],
            ["線路", "卡寫 2×1000M，或首 36 個月額外免費 1000M 副線。兩條各自 1G。", "卡寫單線 2500M。12 個月嗰張卡名寫 2.5Gbps。"],
            ["路由器", "TP-Link Archer BE220", "TP-Link BE230 或 Archer BE230"],
            ["適用樓類", `${housingZh(intake75)}（HK$${intake75.monthlyFee} 只限新入伙）；${housingZh(dual98)}`, housingZh(single149)],
          ],
        },
      },
    ),
    section("延伸閱讀同官方核對", [
      {
        kind: "p",
        text: "香港寬頻覆蓋同最終合約以電訊商確認為準，並可對照通訊辦同房委會。",
      },
      {
        kind: "p",
        text: "公屋計劃同房屋委員會屋邨有關，居屋亦可以對房屋協會或房屋委員會嘅屋苑資料。通訊辦網頁係電訊服務嘅官方消費者渠道。下面連結唔係報價。",
      },
      {
        kind: "ul",
        items: [
          "[2027 香港電訊及寬頻月費比較](/guides/hk-telecom-broadband-price-comparison)",
          "[香港寬頻同網上行點比](/guides/hkbn-vs-netvigator)",
          "[網上行月費比較](/guides/netvigator-broadband-plans)",
          "[轉台：先裝後停](/guides/switch-broadband)",
          "[村屋光纖](/guides/village)",
          "[中國移動香港寬頻比較](/guides/cmhk-broadband-plans)",
          "[HGC 月費比較](/guides/hgc-broadband-plans)",
          "[有線寬頻月費比較](/guides/icable-broadband-plans)",
          "[合約總成本點計](/guides/broadband-total-cost)",
          "[月費以外：安裝費、預繳、合約](/guides/contract-fees)",
          "[新入伙屋苑](/new-intake)",
          "[通訊事務管理局辦公室](https://www.ofca.gov.hk/)",
          "[香港房屋委員會](https://www.housingauthority.gov.hk/)",
          "[香港房屋協會](https://www.hkhs.com/)",
        ],
      },
    ]),
  ];
}

function hkbnBodyEn(): GuideSection[] {
  return [
    section(
      "Plan overview",
      [
        {
          kind: "p",
          text: `This page cites ${hkbnCount} HKBN home-fibre reference plans. The table lists the labelled fee, term and housing on each cited card.`,
        },
        {
          kind: "p",
          text: `The public filter with no estate selected shows ${hkbnListed}. The other ${hkbnCount - hkbnListed} cited plans appear only for a named estate or new-intake list.`,
        },
      ],
      {
        matrix: overviewEn(
          hkbnCited,
          `HKBN home-fibre reference plans cited on this page (${hkbnCount} cards, labelled fees)`,
          "Waived months are the card field used for the catalogue average. A perk sentence that disagrees with that field is explained in the article and is not turned into a second average.",
        ),
        jumps: filterJumps("hkbn", true),
      },
    ),
    section("Flash offers: 36 months with 3 waived, beside 24 months with 2 waived", [
      {
        kind: "p",
        text: `Both HK$${flash36.monthlyFee} HKBN flash cards must be registered successfully by 15 December 2026. One waives ${flash36.freeMonths} months, the other waives ${flash24.freeMonths}.`,
      },
      {
        kind: "p",
        text: `${cardLineEn(flash36)} The limits say registration from 22 September to 15 December 2026, for public housing, HOS and private buildings, not village houses. The perk names the TP-Link Archer BE220.`,
      },
      {
        kind: "p",
        text: `${cardLineEn(flash24)} Same registration window. The perk list does not name a router. The 24-month term is the shorter contract. The separate regular card ${link(regular109)} is the one whose suitability line names tenants.`,
      },
      {
        kind: "p",
        text: `Unrounded, both quotients are ${rawAverage(flash36)}. The catalogue average, rounded to one decimal, is ${formatFee(averageFee(flash36))} for both. The HK$200 prepayment and the HK$200 credited across the first four months cancel out (net HK$0). That is not an extra monthly discount, so the average stays HK$89.8.`,
      },
      { kind: "formula", text: averageFormula(flash36) },
      { kind: "formula", text: averageFormula(flash24) },
    ]),
    section("Named new-intake list", [
      {
        kind: "p",
        text: `HKBN’s named new-intake cards are HK$${intake75.monthlyFee}, HK$${intake99.monthlyFee} and HK$${intake149a.monthlyFee}, with a delayed start of up to 365 days.`,
      },
      {
        kind: "ul",
        items: [cardLineEn(intake75), cardLineEn(intake99), cardLineEn(intake149a), cardLineEn(intake149b)],
      },
      {
        kind: "p",
        text: "All four are public housing and HOS only, on named new-intake estates. The HK$75 card says a free upgrade to 2×1000M and includes the BE220. The two HK$149 cards are 2500M with the BE230, one for 24 months and one for 36.",
      },
    ]),
    section("Regular plans and entertainment bundles", [
      {
        kind: "p",
        text: `Regular and entertainment examples on these cards run from HK$${regular109.monthlyFee} to HK$${entertain178.monthlyFee}. Match the term and the housing type.`,
      },
      {
        kind: "ul",
        items: [
          cardLineEn(regular109),
          cardLineEn(mesh128),
          cardLineEn(choice168),
          cardLineEn(single149),
          cardLineEn(borrow169),
          cardLineEn(flash128),
          cardLineEn(flash148),
          cardLineEn(flash158),
          cardLineEn(entertain178),
        ],
      },
      {
        kind: "p",
        text: `HK$${entertain178.monthlyFee} is private buildings only. HK$${flash158.monthlyFee} is public housing and HOS only. Both are flash cards with ${flash158.freeMonths} waived months.`,
      },
    ]),
    section("Selected village 2000M", [
      {
        kind: "p",
        text: `HKBN’s selected village 2000M card is HK$${village229.monthlyFee} for ${village229.contractMonths} months, and only at a specified village address.`,
      },
      {
        kind: "p",
        text: `${cardLineEn(village229)} Installation is waived from HK$680. The only perk is a delayed start of up to 365 days. ${cardLineEn(village275)} adds a TP-Link BE230. The village face maximum is HK$${village378.monthlyFee}, on ${link(village378)} (${village378.contractMonths} months, ${village378.freeMonths} waived) and ${link(villageUpgrade)}, whose perk says a router add-on of HK$46 a month for 24 months, HK$1,104 in total.`,
      },
    ]),
    section("Prepaid rebate and auto-renewal", [
      {
        kind: "p",
        text: "Many HKBN home-fibre cards require HK$200 prepaid, with HK$50 credited back in each of the first four months.",
      },
      {
        kind: "p",
        text: `The prepaid line on the HK$${flash36.monthlyFee} flash card says: ${flash36.prepaid ?? ""}. The HK$200 prepayment and the HK$200 credited across the first four months cancel out (net HK$0). That is not an extra monthly discount, so the average stays HK$89.8.`,
      },
      { kind: "formula", text: "HK$50 × 4 = HK$200" },
      {
        kind: "p",
        text: `${link(dual98)} says 「本計劃為自動續約」 in its limits. Only a card whose limits contain that sentence should be read that way. The renewal fee is whatever the carrier charges then.`,
      },
    ]),
    section(
      "Dual 1000M and single-line 2500M",
      [
        {
          kind: "p",
          text: "HKBN 2×1000M is two 1000M lines with a BE220. The single-line 2500M cards name a BE230.",
        },
        {
          kind: "p",
          text: `${cardLineEn(intake75)} ${cardLineEn(dual98)} Each line is 1G. ${cardLineEn(single149)} ${cardLineEn(single218)} The cards do not publish LAN-port speeds. The comparison is two independent 1G lines against one 2500M line.`,
        },
      ],
      {
        matrix: {
          caption: "HKBN 2×1000M with BE220 beside single-line 2500M with BE230",
          keepWords: true,
          headers: ["Item", "Two 1000M lines, BE220", "One 2500M line, BE230"],
          rows: [
            ["Cards", `${link(intake75)}; ${link(dual98)}`, `${link(single149)}; ${link(single218)}`],
            [
              "Labelled fee and term",
              `HK$${intake75.monthlyFee} / ${intake75.contractMonths} months; HK$${dual98.monthlyFee} / ${dual98.contractMonths} months`,
              `HK$${single149.monthlyFee} / ${single149.contractMonths} months; HK$${single218.monthlyFee} / ${single218.contractMonths} months`,
            ],
            ["Line", "Card says 2×1000M, or a free extra 1000M line for 36 months. Each line is 1G.", "Card says one 2500M line. The 12-month card name says 2.5Gbps."],
            ["Router", "TP-Link Archer BE220", "TP-Link BE230 or Archer BE230"],
          ],
        },
      },
    ),
    section("Further reading", [
      {
        kind: "p",
        text: "HKBN coverage and the contract you sign are confirmed by the carrier. OFCA, the Housing Authority and the Housing Society are the official references for consumer telecom and public or subsidised housing.",
      },
      {
        kind: "ul",
        items: [
          "[2027 Hong Kong telecom fee guide](/guides/hk-telecom-broadband-price-comparison)",
          "[HKBN vs Netvigator](/guides/hkbn-vs-netvigator)",
          "[Netvigator monthly fees](/guides/netvigator-broadband-plans)",
          "[Switch broadband](/guides/switch-broadband)",
          "[Village fibre](/guides/village)",
          "[OFCA](https://www.ofca.gov.hk/)",
          "[Hong Kong Housing Authority](https://www.housingauthority.gov.hk/)",
          "[Hong Kong Housing Society](https://www.hkhs.com/)",
        ],
      },
    ]),
  ];
}

function nvBody(): GuideSection[] {
  return [
    section(
      "計劃總覽",
      [
        {
          kind: "p",
          text: `網上行呢${nvCount}個家居光纖參考計劃，下表列牌面月費、合約月數同適用樓類。`,
        },
        {
          kind: "p",
          text: `呢 ${nvCount} 個都喺公開格價頁，唔揀屋苑時篩到 ${nvListed} 個。公開參考計劃入面冇新入伙卡；撳「新入伙」會去現有篩選。`,
        },
      ],
      {
        matrix: overview(
          nvPlans,
          `網上行家居光纖參考計劃（2026年12月目錄，共 ${nvCount} 張，牌面月費）`,
          "牌面月費以卡為準。",
          "卡上未列路由器型號",
        ),
        jumps: filterJumps("netvigator", false),
      },
    ),
    section("公屋、居屋同私樓 1000M", [
      {
        kind: "p",
        text: `網上行公屋、居屋同私樓1000M連電話及Wi-Fi 7，牌面HK$${nv108.monthlyFee}、合約${nv108.contractMonths}個月。`,
      },
      {
        kind: "p",
        text: `${cardLine(nv108)}豁免月數係 ${nv108.freeMonths}，所以目錄平均月費仍然係 ${formatFee(averageFee(nv108))}。禮遇寫送 Wi-Fi 7 路由器（合約期後不需歸還）、包家居固網電話、搬遷費津貼 HK$1,000，同可先安裝後啟動最長 365 日。預繳欄寫「${nv108.prepaid ?? ""}」，即預繳呢張卡嘅首月牌面，唔係 HK$200 回贈。`,
      },
      {
        kind: "p",
        text: `同牌面 HK$${nvPublic108.monthlyFee} 仲有兩張，唔好同 Wi-Fi 7 嗰張混埋。${cardLine(nvPublic108)} 路由器係 Linksys EA9350 Wi-Fi 6，禮遇寫豁免搬遷費，適用公屋同居屋。${cardLine(nvPrivate108)} 同樣係 EA9350 同豁免搬遷費，只適用私樓，牌面 HK$${nvPrivate108.monthlyFee}。`,
      },
    ]),
    section("2500M 同串流組合", [
      {
        kind: "p",
        text: `網上行公居屋2500M牌面HK$${nv2500Public.monthlyFee}、${nv2500Public.contractMonths}個月；私樓二合一卡牌面HK$${nv2500Private.monthlyFee}。`,
      },
      {
        kind: "ul",
        items: [cardLine(nv2500Public), cardLine(nv2500Private), cardLine(nv2500Ex24), cardLine(nv2500Ex36)],
      },
      {
        kind: "p",
        text: `${link(nv2500Public)} 適用公屋同居屋，禮遇有 12 個月 HBO Max、Wi-Fi 7 路由器、家居固網電話、搬遷費津貼 HK$1,000，同 Now TV 體驗組合或國際新聞組合。${link(nv2500Private)} 只適用私樓，牌面 HK$${nv2500Private.monthlyFee}，禮遇寫包 Wi-Fi 7 二合一路由器、12 個月 HBO Max、Now TV 頻道同豁免搬遷費。卡未列二合一嘅型號或埠速。`,
      },
      {
        kind: "p",
        text: `${link(nv2500Ex24)} 同 ${link(nv2500Ex36)} 牌面都係 HK$${nv2500Ex24.monthlyFee}，一個 24 個月、一個 36 個月，只適用指定獨家私人樓宇，禮遇寫指定 Wi-Fi 7 路由器、家居電話、Now TV 組合同搬遷費津貼 HK$1,000。10000M 卡 ${link(nv10000)} 牌面 HK$${nv10000.monthlyFee}、${nv10000.contractMonths} 個月，係公屋、居屋同私樓牌面最高嗰一端，安裝費欄寫首次須繳付 HK$480。`,
      },
    ]),
    section("村屋 1000M 同村屋 2500M", [
      {
        kind: "p",
        text: `網上行村屋1000M兩張卡都係HK$${nvVillage1000b.monthlyFee}，2500M兩張卡都係HK$${nvVillage2500b.monthlyFee}，分24同36個月。`,
      },
      {
        kind: "ul",
        items: [
          cardLine(nvVillage1000a),
          cardLine(nvVillage1000b),
          cardLine(nvVillage2500a),
          cardLine(nvVillage2500b),
        ],
      },
      {
        kind: "p",
        text: "四張卡豁免月數都係 0，安裝費欄寫豁免，禮遇寫 Now TV 頻道同搬遷費津貼 HK$1,000。限制欄寫適用指定村屋及唐樓，須核對門牌，而且公屋、居屋同私人樓宇計劃唔適用村屋或唐樓。牌面一樣，合約月數唔同，所以牌面合計唔同。",
      },
      { kind: "formula", text: totalFormula(nvVillage1000a) },
      { kind: "formula", text: totalFormula(nvVillage1000b) },
      { kind: "formula", text: totalFormula(nvVillage2500a) },
      { kind: "formula", text: totalFormula(nvVillage2500b) },
    ]),
    section("搬遷津貼、先安裝後啟動同先裝後停", [
      {
        kind: "p",
        text: "網上行多張卡寫搬遷費津貼HK$1,000，並可先安裝、最長365日後先啟動。",
      },
      {
        kind: "p",
        text: `唔係每張都有。18 張公開參考卡入面，14 張禮遇寫搬遷費津貼 HK$1,000。寫豁免搬遷費、唔係 HK$1,000 津貼嘅係 3 張：${link(nvPublic108)} 牌面 HK$${nvPublic108.monthlyFee}、${link(nvPrivate108)} 牌面 HK$${nvPrivate108.monthlyFee}、${link(nv2500Private)} 牌面 HK$${nv2500Private.monthlyFee}。${link(nv10000)} 禮遇欄未寫搬遷安排。`,
      },
      {
        kind: "p",
        text: `「先安裝後啟動」係卡上寫可先上門安裝，最長 365 日後先開始計服務，${link(nv108)} 嘅限制欄有呢句。轉台嘅「先裝後停」係另一件事：新線裝好、測到上網，先停舊線，避免中間無網。兩件事可以先後發生，但唔係同一個條款。見[轉台寬頻](/guides/switch-broadband)。`,
      },
    ]),
    section(
      "二合一路由器同村屋入線",
      [
        {
          kind: "p",
          text: "網上行私樓2500M卡寫包Wi-Fi 7二合一路由器；村屋要核對門牌同入線。",
        },
        {
          kind: "p",
          text: `${link(nv2500Private)} 係唯一寫「包 Wi-Fi 7 二合一路由器」嘅卡，牌面 HK$${nv2500Private.monthlyFee}、${nv2500Private.contractMonths} 個月，只適用私樓。卡冇型號，亦冇埠速。其他 Wi-Fi 7 卡，例如 ${link(nv108)}，寫嘅係 Wi-Fi 7 路由器，唔係二合一。`,
        },
        {
          kind: "p",
          text: "村屋卡要核對完整門牌。有村口覆蓋唔等於光纖可以入到屋；入屋路線、井位同屋內走線要由電訊商按地址確認。公屋、居屋同私樓計劃唔好用嚟估村屋。",
        },
      ],
      {
        matrix: {
          caption: "網上行合約同硬件：1000M Wi-Fi 7、村屋，同私樓 2500M 二合一",
          keepWords: true,
          headers: ["項目", "1000M＋電話＋Wi-Fi 7", "村屋 1000M／2500M", "私樓 2500M 二合一"],
          rows: [
            ["代表卡", link(nv108), `${link(nvVillage1000b)}；${link(nvVillage2500b)}`, link(nv2500Private)],
            [
              "牌面同合約",
              `HK$${nv108.monthlyFee}／${nv108.contractMonths} 個月／豁免 ${nv108.freeMonths}`,
              `1000M HK$${nvVillage1000b.monthlyFee}（24 或 36 個月）；2500M HK$${nvVillage2500b.monthlyFee}（24 或 36 個月）`,
              `HK$${nv2500Private.monthlyFee}／${nv2500Private.contractMonths} 個月`,
            ],
            ["搬遷", "搬遷費津貼 HK$1,000", "搬遷費津貼 HK$1,000", "豁免搬遷費"],
            ["生效", "可先安裝後啟動，最長 365 日", "須核對門牌；公屋、居屋、私樓計劃唔適用", "呢張卡嘅禮遇同限制欄未寫 365 日"],
            ["硬件", "Wi-Fi 7 路由器，合約後不需歸還", "卡上未列路由器型號", "Wi-Fi 7 二合一路由器，卡未列型號"],
          ],
        },
      },
    ),
    section("延伸閱讀同官方核對", [
      {
        kind: "p",
        text: "網上行覆蓋同最終合約以電訊商確認為準，並可對照通訊辦同房委會。",
      },
      {
        kind: "ul",
        items: [
          "[2027 香港電訊及寬頻月費比較](/guides/hk-telecom-broadband-price-comparison)",
          "[香港寬頻同網上行點比](/guides/hkbn-vs-netvigator)",
          "[香港寬頻月費比較](/guides/hkbn-broadband-plans)",
          "[轉台：先裝後停](/guides/switch-broadband)",
          "[村屋光纖](/guides/village)",
          "[中國移動香港寬頻比較](/guides/cmhk-broadband-plans)",
          "[HGC 月費比較](/guides/hgc-broadband-plans)",
          "[有線寬頻月費比較](/guides/icable-broadband-plans)",
          "[新入伙屋苑](/new-intake)",
          "[通訊事務管理局辦公室](https://www.ofca.gov.hk/)",
          "[香港房屋委員會](https://www.housingauthority.gov.hk/)",
          "[香港房屋協會](https://www.hkhs.com/)",
        ],
      },
    ]),
  ];
}

function nvBodyEn(): GuideSection[] {
  return [
    section(
      "Plan overview",
      [
        {
          kind: "p",
          text: `Netvigator has ${nvCount} home-fibre reference plans in this catalogue. The table lists the labelled fee, term and housing on each card.`,
        },
        {
          kind: "p",
          text: `All ${nvListed} appear on the public compare page. The public set has no new-intake card; the new-intake button opens the existing filter.`,
        },
      ],
      {
        matrix: overviewEn(
          nvPlans,
          `Netvigator home-fibre reference plans (December 2026 catalogue, ${nvCount} cards, labelled fees)`,
          "Use the labelled monthly fee on the card.",
        ),
        jumps: filterJumps("netvigator", true),
      },
    ),
    section("Public, HOS and private 1000M", [
      {
        kind: "p",
        text: `Netvigator’s public, HOS and private 1000M card with a phone line and Wi-Fi 7 is HK$${nv108.monthlyFee} for ${nv108.contractMonths} months.`,
      },
      {
        kind: "p",
        text: `${cardLineEn(nv108)} Waived months are ${nv108.freeMonths}, so the catalogue average stays ${formatFee(averageFee(nv108))}. Perks include a Wi-Fi 7 router you do not return, a home phone, an HK$1,000 relocation subsidy, and install-first with a start up to 365 days later. Prepaid is the first month’s labelled fee, not an HK$200 rebate.`,
      },
      {
        kind: "p",
        text: `${cardLineEn(nvPublic108)} uses a Linksys EA9350 Wi-Fi 6 router and says the relocation fee is waived. ${cardLineEn(nvPrivate108)} is the same router and waiver, private buildings only, labelled HK$${nvPrivate108.monthlyFee}.`,
      },
    ]),
    section("2500M and streaming bundles", [
      {
        kind: "p",
        text: `Netvigator’s public and HOS 2500M card is HK$${nv2500Public.monthlyFee} for ${nv2500Public.contractMonths} months. The private 2-in-1 card is HK$${nv2500Private.monthlyFee}.`,
      },
      {
        kind: "ul",
        items: [
          cardLineEn(nv2500Public),
          cardLineEn(nv2500Private),
          cardLineEn(nv2500Ex24),
          cardLineEn(nv2500Ex36),
        ],
      },
      {
        kind: "p",
        text: `${link(nv2500Private)} includes a Wi-Fi 7 2-in-1 router, 12 months of HBO Max and a Now TV channel, and waives the relocation fee. It is labelled HK$${nv2500Private.monthlyFee}. The card does not name a model or a port speed. ${cardLineEn(nv10000)} is a separate 10000M plan, with a first-install fee of HK$480. It is not the 1000M–2500M band.`,
      },
    ]),
    section("Village 1000M and village 2500M", [
      {
        kind: "p",
        text: `Both Netvigator village 1000M cards are HK$${nvVillage1000b.monthlyFee}. Both village 2500M cards are HK$${nvVillage2500b.monthlyFee}. Each speed has a 24-month card and a 36-month card.`,
      },
      {
        kind: "p",
        text: `${cardLineEn(nvVillage1000a)} ${cardLineEn(nvVillage1000b)} ${cardLineEn(nvVillage2500a)} ${cardLineEn(nvVillage2500b)} Waived months are 0. The same labelled fee times a different term is a different labelled total. Do not use one term for the other card.`,
      },
      { kind: "formula", text: totalFormula(nvVillage1000a) },
      { kind: "formula", text: totalFormula(nvVillage1000b) },
      { kind: "formula", text: totalFormula(nvVillage2500a) },
      { kind: "formula", text: totalFormula(nvVillage2500b) },
    ]),
    section("Relocation subsidy, delayed start, and switching", [
      {
        kind: "p",
        text: "Several Netvigator cards include an HK$1,000 relocation subsidy and allow installation first, with service starting up to 365 days later.",
      },
      {
        kind: "p",
        text: `Not every public card has it. Of the 18 public reference cards, 14 list a relocation subsidy of HK$1,000. Three say the relocation fee is waived, which is not the HK$1,000 subsidy: ${link(nvPublic108)} labelled HK$${nvPublic108.monthlyFee}, ${link(nvPrivate108)} labelled HK$${nvPrivate108.monthlyFee}, and ${link(nv2500Private)} labelled HK$${nv2500Private.monthlyFee}. ${link(nv10000)} does not mention relocation.`,
      },
      {
        kind: "p",
        text: "Install first, start later is the card clause that lets the technician install now and start billing up to 365 days later. Switching is different: test the new line, then stop the old one. See the switching guide.",
      },
    ]),
    section(
      "The 2-in-1 router and village routing",
      [
        {
          kind: "p",
          text: "The private 2500M card says it includes a Wi-Fi 7 2-in-1 router. Village cards require an address check and an in-building route check.",
        },
        {
          kind: "p",
          text: `${cardLineEn(nv2500Private)} is the card that uses the 2-in-1 wording. A village card that shows coverage at the village entrance still needs the carrier to confirm the route into the house. Public, HOS and private plans do not apply to village houses or tong lau.`,
        },
      ],
      {
        matrix: {
          caption: "Netvigator terms: 1000M Wi-Fi 7, village, and the private 2500M 2-in-1",
          keepWords: true,
          headers: ["Item", "1000M + phone + Wi-Fi 7", "Village 1000M / 2500M", "Private 2500M 2-in-1"],
          rows: [
            ["Card", link(nv108), `${link(nvVillage1000b)}; ${link(nvVillage2500b)}`, link(nv2500Private)],
            [
              "Labelled fee",
              `HK$${nv108.monthlyFee} / ${nv108.contractMonths} months`,
              `1000M HK$${nvVillage1000b.monthlyFee}; 2500M HK$${nvVillage2500b.monthlyFee}`,
              `HK$${nv2500Private.monthlyFee} / ${nv2500Private.contractMonths} months`,
            ],
            ["Relocation", "HK$1,000 subsidy", "HK$1,000 subsidy", "Relocation fee waived"],
            ["Hardware", "Wi-Fi 7 router, no return after the contract", "No router model on the card", "Wi-Fi 7 2-in-1 router, no model on the card"],
          ],
        },
      },
    ),
    section("Further reading", [
      {
        kind: "p",
        text: "Netvigator coverage and the signed contract are confirmed by the carrier. OFCA, the Housing Authority and the Housing Society are the official references, not price lists.",
      },
      {
        kind: "ul",
        items: [
          "[2027 Hong Kong telecom fee guide](/guides/hk-telecom-broadband-price-comparison)",
          "[HKBN vs Netvigator](/guides/hkbn-vs-netvigator)",
          "[HKBN monthly fees](/guides/hkbn-broadband-plans)",
          "[Switch broadband](/guides/switch-broadband)",
          "[Village fibre](/guides/village)",
          "[OFCA](https://www.ofca.gov.hk/)",
          "[Hong Kong Housing Authority](https://www.housingauthority.gov.hk/)",
          "[Hong Kong Housing Society](https://www.hkhs.com/)",
        ],
      },
    ]),
  ];
}

const hkbnFaq = [
  {
    q: "香港寬頻 HK$98 限時快閃，36 個月同 24 個月平均月費係幾多？",
    a: `兩張卡牌面都係 HK$${flash36.monthlyFee}，要喺 2026-09-22 至 2026-12-15 成功登記，適用公屋、居屋同私樓，唔適用村屋。36 個月卡豁免 ${flash36.freeMonths} 個月，算式係 HK$${flash36.monthlyFee} × ${paidMonths(flash36)} ÷ ${flash36.contractMonths}。24 個月卡豁免 ${flash24.freeMonths} 個月，算式係 HK$${flash24.monthlyFee} × ${paidMonths(flash24)} ÷ ${flash24.contractMonths}。未四捨五入都係 ${rawAverage(flash36)}，目錄平均月費都係 ${formatFee(averageFee(flash36))}。36 個月卡附 TP-Link Archer BE220；24 個月卡嘅禮遇未寫路由器型號。`,
  },
  {
    q: "香港寬頻新入伙 HK$75、HK$99、HK$149 適用邊類樓？",
    a: `四張指定新入伙卡都只適用公屋同居屋，唔適用私樓同村屋，而且要指定新入伙屋苑先顯示。HK$${intake75.monthlyFee} 係 2×1000M、${intake75.contractMonths} 個月；HK$${intake99.monthlyFee} 係 1000M 連 OTT、${intake99.contractMonths} 個月；HK$${intake149a.monthlyFee} 有 ${intake149a.contractMonths} 個月同 ${intake149b.contractMonths} 個月兩張 2500M 卡。四張都寫可延遲生效最長 365 日。`,
  },
  {
    q: "香港寬頻預繳 HK$200 點計？",
    a: "卡寫須預繳 HK$200，服務開始計起第 1 至第 4 個月每月回贈 HK$50。預繳 HK$200 與首 4 個月合共 HK$200 回贈互相抵銷（淨額 HK$0），並非額外月費折扣，故平均月費維持 HK$89.8。",
  },
  {
    q: "香港寬頻 2×1000M 同 2500M 有咩分別？",
    a: `2×1000M 新入伙卡牌面 HK$${intake75.monthlyFee}、${intake75.contractMonths} 個月，寫免費升級至 2×1000M，並送 TP-Link Archer BE220。另有牌面 HK$${dual98.monthlyFee}、${dual98.contractMonths} 個月嘅卡寫首 36 個月額外免費 1000M 副線，同樣送 BE220。2500M 係單線，例如牌面 HK$${single149.monthlyFee}、${single149.contractMonths} 個月嗰張送 TP-Link BE230。兩條 1000M 各自以 1G 計。卡未列路由器 LAN 埠速率。`,
  },
  {
    q: "香港寬頻村屋可唔可以用公屋 HK$98 計劃？",
    a: `唔可以。HK$${flash36.monthlyFee} 快閃卡寫明唔適用村屋。特選村屋 2000M 係另一張卡，牌面 HK$${village229.monthlyFee}、${village229.contractMonths} 個月，只適用指定村屋地址。`,
  },
  {
    q: "香港寬頻呢啲計劃完約會點？",
    a: `常規卡「${dual98.name}」牌面 HK$${dual98.monthlyFee}、${dual98.contractMonths} 個月，限制欄寫本計劃為自動續約。寫有呢句先當會自動續；冇寫就唔好套落其他卡。完約後月費以電訊商當時條款為準。`,
  },
];

const hkbnFaqEn = [
  {
    q: "What is the catalogue average on the two HK$98 HKBN flash cards?",
    a: `Both cards are labelled HK$${flash36.monthlyFee} and must be registered from 22 September to 15 December 2026. They apply to public housing, HOS and private buildings, not village houses. The 36-month card waives ${flash36.freeMonths} months: HK$${flash36.monthlyFee} × ${paidMonths(flash36)} ÷ ${flash36.contractMonths}. The 24-month card waives ${flash24.freeMonths} months: HK$${flash24.monthlyFee} × ${paidMonths(flash24)} ÷ ${flash24.contractMonths}. Unrounded, both are ${rawAverage(flash36)}. The catalogue average is ${formatFee(averageFee(flash36))}. Only the 36-month card names the TP-Link Archer BE220.`,
  },
  {
    q: "Which housing types can use the HK$75, HK$99 and HK$149 new-intake cards?",
    a: `All four named new-intake cards are public housing and HOS only, on named estates. HK$${intake75.monthlyFee} is 2×1000M for ${intake75.contractMonths} months. HK$${intake99.monthlyFee} is 1000M with OTT for ${intake99.contractMonths} months. HK$${intake149a.monthlyFee} is 2500M for either ${intake149a.contractMonths} or ${intake149b.contractMonths} months. Each card allows a delayed start of up to 365 days.`,
  },
  {
    q: "How does the HK$200 HKBN prepayment work?",
    a: "The card says prepay HK$200, then receive HK$50 back in each of the first four months. The HK$200 prepayment and the HK$200 credited across the first four months cancel out (net HK$0). That is not an extra monthly discount, so the average stays HK$89.8.",
  },
  {
    q: "How is HKBN 2×1000M different from 2500M?",
    a: `The 2×1000M new-intake card is HK$${intake75.monthlyFee} for ${intake75.contractMonths} months, with a free upgrade to 2×1000M and a TP-Link Archer BE220. A separate HK$${dual98.monthlyFee}, ${dual98.contractMonths}-month card includes a free extra 1000M line and the same BE220. 2500M is one line; the HK$${single149.monthlyFee}, ${single149.contractMonths}-month card includes a TP-Link BE230. Each 1000M line counts as 1G. The cards do not list LAN-port speeds.`,
  },
  {
    q: "Can a village house use the HKBN public-housing HK$98 plan?",
    a: `No. The HK$${flash36.monthlyFee} flash card says it does not apply to village houses. Selected village 2000M is a different card: HK$${village229.monthlyFee} for ${village229.contractMonths} months, at a specified village address.`,
  },
  {
    q: "What happens when these HKBN plans end?",
    a: `The regular card “${dual98.name}”, labelled HK$${dual98.monthlyFee} for ${dual98.contractMonths} months, says the plan auto-renews. Only a card whose limits contain that sentence should be read that way. The renewal fee is whatever the carrier charges then.`,
  },
];

const nvFaq = [
  {
    q: "網上行公屋、居屋同私樓 1000M 連電話同 Wi-Fi 7 係邊張卡？",
    a: `卡名係 1000M 光纖＋家居電話＋Wi-Fi 7 路由器（36 個月），牌面 HK$${nv108.monthlyFee}、${nv108.contractMonths} 個月、豁免 ${nv108.freeMonths} 個月，適用公屋、居屋同私樓。禮遇寫送 Wi-Fi 7 路由器（合約期後不需歸還）、包家居固網電話、搬遷費津貼 HK$1,000，以及可先安裝後啟動最長 365 日。目錄平均月費係 ${formatFee(averageFee(nv108))}。`,
  },
  {
    q: "網上行村屋 1000M HK$278 同村屋 2500M HK$376 有幾多個月？",
    a: `村屋 1000M 有兩張卡，${nvVillage1000a.contractMonths} 個月同 ${nvVillage1000b.contractMonths} 個月，牌面都係 HK$${nvVillage1000b.monthlyFee}。村屋 2500M 都有兩張卡，${nvVillage2500a.contractMonths} 個月同 ${nvVillage2500b.contractMonths} 個月，牌面都係 HK$${nvVillage2500b.monthlyFee}。四張都豁免 0 個月，只適用指定村屋及唐樓，要核對門牌。唔好用一個合約月數去計另一張卡嘅牌面合計。`,
  },
  {
    q: "網上行搬遷費津貼 HK$1,000 係咪每張卡都有？",
    a: `唔係每張都有。18 張公開參考卡入面，14 張禮遇寫搬遷費津貼 HK$1,000。寫豁免搬遷費、唔係 HK$1,000 津貼嘅係 3 張：公居屋 1000M 牌面 HK$${nvPublic108.monthlyFee}、私樓 1000M 牌面 HK$${nvPrivate108.monthlyFee}、私樓 2500M 牌面 HK$${nv2500Private.monthlyFee}。10000M 卡禮遇欄未寫搬遷安排。`,
  },
  {
    q: "網上行先安裝後啟動，同轉台先裝後停，係咪同一件事？",
    a: "唔係。先安裝後啟動係卡上寫可先安裝、最長 365 日後先開始計服務，見於 1000M 連 Wi-Fi 7 等卡。先裝後停係轉台時新線裝好、測到上網，先停舊線，避免中間無網。兩件事可以先後發生，但唔係同一個條款。",
  },
  {
    q: "網上行私人樓宇 2500M 嘅 Wi-Fi 7 二合一係咩？",
    a: `牌面 HK$${nv2500Private.monthlyFee}、${nv2500Private.contractMonths} 個月嗰張卡寫包 Wi-Fi 7 二合一路由器，同時寫 12 個月 HBO Max 同 Now TV 頻道。卡未列路由器型號或埠速。只適用私樓。`,
  },
  {
    q: "網上行村屋入線要核對咩？",
    a: "村屋卡寫適用指定村屋及唐樓，實際覆蓋須核對門牌，而且公屋、居屋同私人樓宇計劃唔適用村屋或唐樓。有村口覆蓋唔等於入到屋，入屋路線要由電訊商按完整門牌確認。",
  },
];

const nvFaqEn = [
  {
    q: "Which Netvigator card is public, HOS and private 1000M with a phone and Wi-Fi 7?",
    a: `The card is 1000M fibre plus a home phone and a Wi-Fi 7 router for 36 months. It is labelled HK$${nv108.monthlyFee} for ${nv108.contractMonths} months, with ${nv108.freeMonths} waived months, for public housing, HOS and private buildings. Perks include a Wi-Fi 7 router you do not return, a home phone, an HK$1,000 relocation subsidy, and installation first with a start up to 365 days later. The catalogue average is ${formatFee(averageFee(nv108))}.`,
  },
  {
    q: "How long are the Netvigator village 1000M HK$278 and village 2500M HK$376 cards?",
    a: `Village 1000M has a ${nvVillage1000a.contractMonths}-month card and a ${nvVillage1000b.contractMonths}-month card, both labelled HK$${nvVillage1000b.monthlyFee}. Village 2500M has a ${nvVillage2500a.contractMonths}-month card and a ${nvVillage2500b.contractMonths}-month card, both labelled HK$${nvVillage2500b.monthlyFee}. All four waive 0 months and apply to specified village houses and tong lau. Do not use one term to total the other card.`,
  },
  {
    q: "Does every Netvigator card include the HK$1,000 relocation subsidy?",
    a: `Not every public card has it. Of the 18 public reference cards, 14 list a relocation subsidy of HK$1,000. Three say the relocation fee is waived, which is not the HK$1,000 subsidy: public/HOS 1000M labelled HK$${nvPublic108.monthlyFee}, private 1000M labelled HK$${nvPrivate108.monthlyFee}, and private 2500M labelled HK$${nv2500Private.monthlyFee}. The 10000M card does not mention relocation.`,
  },
  {
    q: "Is Netvigator’s delayed start the same as switching the line?",
    a: "No. Delayed start means the card lets you install first and begin the service up to 365 days later. Switching means you test the new line, then stop the old one, so the home is not left offline. They can happen in sequence. They are not the same clause.",
  },
  {
    q: "What is the Wi-Fi 7 2-in-1 on the private Netvigator 2500M card?",
    a: `The card labelled HK$${nv2500Private.monthlyFee} for ${nv2500Private.contractMonths} months says it includes a Wi-Fi 7 2-in-1 router, 12 months of HBO Max and a Now TV channel. It does not name a router model or a port speed. It applies to private buildings only.`,
  },
  {
    q: "What has to be checked before a Netvigator village install?",
    a: "Village cards apply to specified village houses and tong lau, and coverage has to be checked against the exact address. Public, HOS and private plans do not apply. Coverage at the village entrance does not mean the fibre can be routed into the house. The carrier confirms that route.",
  },
];

const cmhkFibre = carrierBroadbandReferencePlans("cmhk");
const cmhk5g = PLANS.filter(
  (plan) =>
    plan.providerId === "cmhk" &&
    plan.category === "home5g" &&
    !plan.unpublished &&
    !plan.staffOffer &&
    !isOfferExpired(plan),
).sort((a, b) => a.monthlyFee - b.monthlyFee || a.contractMonths - b.contractMonths || a.id.localeCompare(b.id));
const hgcPlans = carrierBroadbandReferencePlans("hgc");
const icablePlans = carrierBroadbandReferencePlans("icable");
const cmhkFibreListed = filterPlans({ cat: "broadband", provider: "cmhk" }).length;
const cmhk5gListed = filterPlans({ cat: "home5g", provider: "cmhk" }).length;
const hgcListed = filterPlans({ cat: "broadband", provider: "hgc" }).length;
const icableListed = filterPlans({ cat: "broadband", provider: "icable" }).length;

const cmhk88 = must("cmhk-ftth-2500");
const cmhk98 = must("cmhk-ftth-1000");
const cmhk218 = must("cmhk-ftth-1000-village-24m-218");
const cmhk378 = must("cmhk-ftth-1000-village-24m-378");
const cmhk5g88 = must("cmhk-home5g-350-48-88");
const cmhk5g118 = must("cmhk-home5g-350-30-118");
const cmhk5g128 = must("cmhk-home5g-w7");
const cmhk5g500a = must("cmhk-home5g-500-48-118");
const cmhk5g500b = must("cmhk-home5g-500-30-148");
const cmhk5g500c = must("cmhk-home5g-500-24-178");

const hgc75 = must("hgc-ftth-1000-public-36m");
const hgcIntake = must("hgc-ftth-2000-hos-36m");
const hgc89Public = must("hgc-ftth-1000-public-39m");
const hgc2000Public = must("hgc-ftth-2000-public-36m");
const hgc89Private = must("hgc-ftth-1000-private-39m");
const hgc2000Private = must("hgc-ftth-2000-private-36m");
const hgcStudent = must("hgc-ftth-1000-student");
const hgcVillageLo = must("hgc-village-1g-phone-24m");
const hgcVillageHi = must("hgc-village-2g-wifi7-30m");

const ic200 = must("icable-ftth-200-36m");
const ic58 = must("icable-ftth-1000-48m-58");
const icPrivate88 = must("icable-ftth-1000-private-36m");
const icPublic48 = must("icable-ftth-1000-public-48m");
const icPublic36 = must("icable-ftth-1000-public-36m");
const icMytv = must("icable-ftth-1000-mytv-36m-118");
const ic2000Private = must("icable-ftth-2000-private-36m");
const ic2000Public36 = must("icable-ftth-2000-public-36m");
const ic2000Public24 = must("icable-ftth-2000-public-24m");

function villageOnly(plan: Plan): boolean {
  return plan.housing !== "all" && plan.housing.every((item) => item === "village");
}

function feeBand(plans: Plan[]): string {
  const fees = plans.map((plan) => plan.monthlyFee);
  return `HK$${Math.min(...fees)} 至 HK$${Math.max(...fees)}`;
}

function feeBandEn(plans: Plan[]): string {
  const fees = plans.map((plan) => plan.monthlyFee);
  const min = Math.min(...fees);
  const max = Math.max(...fees);
  return min === max ? `HK$${min}` : `HK$${min} to HK$${max}`;
}

function mark200(plans: Plan[], matrix: GuideMatrix): GuideMatrix {
  return {
    ...matrix,
    rows: matrix.rows.map((row, index) =>
      plans[index]?.speedMbps === 200 ? [`**200M** ${row[0]}`, ...row.slice(1)] : row,
    ),
  };
}

const hgc1000Urban = hgcPlans.filter((plan) => plan.speedMbps === 1000 && !villageOnly(plan));
const hgc2000Urban = hgcPlans.filter((plan) => plan.speedMbps === 2000 && !villageOnly(plan));
const hgcVillage = hgcPlans.filter(villageOnly);
const ic1000 = icablePlans.filter((plan) => plan.speedMbps === 1000);
const ic2000 = icablePlans.filter((plan) => plan.speedMbps === 2000);
const hgcIntakeCount = hgcIntake.onlyEstates?.length ?? 0;
const cmhkDeposit = cmhk5g88.perks.find((item) => item.includes("按金")) ?? "";
const cmhkRentRouter = cmhk5g88.perks.find((item) => item.includes("路由器")) ?? "";
const cmhk5gMin = Math.min(...cmhk5g.map((plan) => plan.monthlyFee));
const cmhk5gMax = Math.max(...cmhk5g.map((plan) => plan.monthlyFee));

const cmhkOpen = `公屋、居屋及私樓 1000M 牌面 HK$${cmhk88.monthlyFee} 至 HK$${cmhk98.monthlyFee}／月，村屋 1000M 牌面 HK$${cmhk218.monthlyFee} 至 HK$${cmhk378.monthlyFee}／月（另有 5G 家居牌面 HK$${cmhk5gMin} 至 HK$${cmhk5gMax}／月）`;
const hgcOpen = `公屋、居屋及私樓 1000M 牌面 ${feeBand(hgc1000Urban)}／月（另有 2000M 計劃 ${feeBand(hgc2000Urban)}／月），村屋牌面 ${feeBand(hgcVillage)}／月`;
const icOpen = `公屋、居屋及私樓 1000M 牌面 ${feeBand(ic1000)}／月（另有 200M 計劃 HK$${ic200.monthlyFee}／月、2000M 計劃 ${feeBand(ic2000)}／月）`;

const cmhkDescription = `中國移動香港要分家居光纖同 5G 家居。公屋、居屋及私樓 1000M 牌面 HK$${cmhk88.monthlyFee} 至 HK$${cmhk98.monthlyFee}／月，村屋 1000M 牌面 HK$${cmhk218.monthlyFee} 同 HK$${cmhk378.monthlyFee}／月。5G 家居 350GB、${cmhk5g88.contractMonths} 個月牌面 HK$${cmhk5g88.monthlyFee}／月。2026年12月目錄收錄 ${cmhkFibre.length} 個家居光纖同 ${cmhk5g.length} 個 5G 家居參考計劃。以計劃卡為準。`;
const hgcDescription = `HGC 家居光纖要分公屋、居屋、私樓同村屋。公屋、居屋及私樓 1000M 牌面 ${feeBand(hgc1000Urban)}／月，2000M 另計，村屋牌面 ${feeBand(hgcVillage)}／月。2026年12月目錄收錄 ${hgcPlans.length} 個參考計劃。以計劃卡為準。`;
const icDescription = `有線寬頻家居光纖要分速度同樓類。公屋、居屋及私樓 1000M 牌面 ${feeBand(ic1000)}／月。指定屋苑 ${ic58.contractMonths} 個月牌面 HK$${ic58.monthlyFee}／月，唔適用村屋。200M 牌面 HK$${ic200.monthlyFee}／月唔計入 1000M。2026年12月目錄收錄 ${icablePlans.length} 個參考計劃。以計劃卡為準。`;

export const CMHK_GUIDE_TITLE =
  "2027 中國移動香港 (CMHK) 寬頻比較：家居光纖、村屋 $218 及 5G 家居計劃拆解｜齊Quote";
export const HGC_GUIDE_TITLE =
  "2027 HGC 環電寬頻月費比較：私樓 1000M、新居屋簡約公屋 2000M 及村屋計劃拆解｜齊Quote";
export const ICABLE_GUIDE_TITLE =
  "2027 有線寬頻 (i-CABLE) 月費比較：指定屋苑 $58 光纖、私樓計劃及長約條款拆解｜齊Quote";
export const CMHK_VISIBLE_TITLE = CMHK_GUIDE_TITLE.replace(/｜齊Quote$/, "");
export const HGC_VISIBLE_TITLE = HGC_GUIDE_TITLE.replace(/｜齊Quote$/, "");
export const ICABLE_VISIBLE_TITLE = ICABLE_GUIDE_TITLE.replace(/｜齊Quote$/, "");

const cmhkFaqLead = "中國移動香港下面嘅答案只用目錄卡上嘅牌面月費、合約月數同卡名。";
const hgcFaqLead = "HGC下面嘅答案只用目錄卡上嘅牌面月費、合約月數同適用樓類。";
const icFaqLead = "有線寬頻下面嘅答案只用目錄卡上嘅牌面月費、合約月數同適用樓類。";

function home5gMatrix(plans: Plan[], caption: string, note: string): GuideMatrix {
  return {
    caption,
    keepWords: true,
    headers: ["計劃", "牌面月費", "合約", "高速數據", "路由器"],
    rows: plans.map((plan) => [
      link(plan),
      `HK$${plan.monthlyFee}`,
      `${plan.contractMonths} 個月`,
      `${plan.highSpeedGb ?? ""}GB`,
      routerCell(plan, "卡上未列路由器型號"),
    ]),
    notes: [note],
  };
}

function cmhkBody(): GuideSection[] {
  return [
    section(
      "計劃總覽",
      [
        {
          kind: "p",
          text: `中國移動香港呢${cmhkFibre.length}個家居光纖參考計劃，下表列牌面月費、合約月數同適用樓類。`,
        },
        {
          kind: "p",
          text: `本頁光纖表引用 ${cmhkFibre.length} 個，公開格價頁唔揀地址時見到 ${cmhkFibreListed} 個。5G 家居另有 ${cmhk5g.length} 個，格價頁見到 ${cmhk5gListed} 個，放喺後面一節，唔混進光纖牌面。`,
        },
      ],
      {
        matrix: overview(
          cmhkFibre,
          `中國移動香港家居光纖參考計劃（本頁引用 ${cmhkFibre.length} 張，牌面月費）`,
          "兩張卡名都寫 1000M 光纖入屋（36 個月）。一張牌面 HK$88、豁免 0 個月；另一張牌面 HK$98、豁免 3 個月。下表用牌面同豁免月數分開。",
          "卡上未列路由器型號",
        ),
        jumps: filterJumps("cmhk", false),
      },
    ),
    section("公屋、居屋同私樓 1000M", [
      {
        kind: "p",
        text: `中國移動香港公屋、居屋同私樓光纖有兩張1000M卡，牌面HK$${cmhk88.monthlyFee}同HK$${cmhk98.monthlyFee}。`,
      },
      {
        kind: "p",
        text: `${cardLine(cmhk88)}卡名係「1000M 光纖入屋（36 個月）」。禮遇寫「${cmhk88.perks[0] ?? ""}」，安裝費欄同樣寫豁免安裝費。豁免月數係 ${cmhk88.freeMonths}，所以目錄平均月費等於牌面 HK$${cmhk88.monthlyFee}。適用公屋、居屋及私人樓宇。`,
      },
      {
        kind: "p",
        text: `${cardLine(cmhk98)}卡名同樣係「1000M 光纖入屋（36 個月）」。禮遇寫「${cmhk98.perks[0] ?? ""}」，即 3 個月，同豁免月數 ${cmhk98.freeMonths} 一致。未四捨五入係 ${rawAverage(cmhk98)}，目錄平均月費係 ${formatFee(averageFee(cmhk98))}。`,
      },
      { kind: "formula", text: averageFormula(cmhk98) },
      { kind: "formula", text: totalFormula(cmhk98) },
      { kind: "formula", text: totalFormula(cmhk88) },
      {
        kind: "p",
        text: `兩張都係 36 個月、光纖入屋，都未列路由器型號，亦未寫按金豁免或 P2P 限速。HK$${cmhk98.monthlyFee} 實付 ${paidMonths(cmhk98)} 個月，合約期牌面合計見上面第一條總數；HK$${cmhk88.monthlyFee} 豁免 0 個月，合計係牌面乘 36 個月。`,
      },
    ]),
    section("村屋 1000M", [
      {
        kind: "p",
        text: `中國移動香港村屋1000M指定地址優惠牌面HK$${cmhk218.monthlyFee}／月，同系列正價HK$${cmhk378.monthlyFee}。`,
      },
      { kind: "p", text: VILLAGE_SPECIFIED_ADDRESS_CITE },
      {
        kind: "p",
        text: `${cardLine(cmhk218)}限制欄寫「${cmhk218.limits ?? ""}」安裝費欄寫豁免安裝費（原價 HK$680）。${cardLine(cmhk378)}限制欄寫「${cmhk378.limits ?? ""}」兩張都係 24 個月、豁免 ${cmhk218.freeMonths} 個月、速度 1000M，只適用村屋。`,
      },
      { kind: "formula", text: totalFormula(cmhk218) },
      { kind: "formula", text: totalFormula(cmhk378) },
    ]),
    section(
      "5G 家居",
      [
        {
          kind: "p",
          text: `中國移動香港5G家居350GB有一張牌面HK$${cmhk5g88.monthlyFee}、${cmhk5g88.contractMonths}個月，屬租借路由器。`,
        },
        {
          kind: "p",
          text: `${cmhk5g.length} 張卡都寫「${cmhkRentRouter}」同「${cmhkDeposit}」。公平使用寫「${cmhk5g88.fupNote ?? ""}」。限制欄寫實際速度介乎 100M 至 1000M，並寫本計劃為自動續約，以及 P2P 及 Thunder 下載期間限速至 128kbps。家居光纖嗰 ${cmhkFibre.length} 張卡未寫按金豁免，亦未寫 P2P 限速。`,
        },
        {
          kind: "ul",
          items: [cmhk5g88, cmhk5g118, cmhk5g128, cmhk5g500a, cmhk5g500b, cmhk5g500c].map(cardLine),
        },
        {
          kind: "p",
          text: `350GB 有 ${cmhk5g88.contractMonths} 個月牌面 HK$${cmhk5g88.monthlyFee}、${cmhk5g118.contractMonths} 個月牌面 HK$${cmhk5g118.monthlyFee}、${cmhk5g128.contractMonths} 個月牌面 HK$${cmhk5g128.monthlyFee}。500GB 有 ${cmhk5g500a.contractMonths} 個月牌面 HK$${cmhk5g500a.monthlyFee}、${cmhk5g500b.contractMonths} 個月牌面 HK$${cmhk5g500b.monthlyFee}、${cmhk5g500c.contractMonths} 個月牌面 HK$${cmhk5g500c.monthlyFee}。六張都寫 7 日冷靜期，安裝欄寫免拉線、隨插即用。禮遇寫租借，冇寫送出，亦冇另寫合約期滿要歸還。`,
        },
        { kind: "formula", text: totalFormula(cmhk5g88) },
      ],
      {
        matrix: home5gMatrix(
          cmhk5g,
          `中國移動香港 5G 家居參考計劃（${cmhk5g.length} 張，牌面月費）`,
          "高速數據用完之後跟該卡公平使用。P2P 及 Thunder 下載限速至 128kbps 寫喺每一張卡。",
        ),
        jumps: [
          {
            href: "/plans?cat=home5g&provider=cmhk",
            label: "5G 家居",
            labelEn: "5G home",
          },
        ],
      },
    ),
    section(
      "光纖、村屋同 5G 家居唔好混用",
      [
        {
          kind: "p",
          text: `中國移動香港家居光纖同5G家居係兩套卡，村屋光纖另有HK$${cmhk218.monthlyFee}。`,
        },
        {
          kind: "p",
          text: `公屋、居屋同私樓光纖用同一對 1000M 卡，牌面 HK$${cmhk88.monthlyFee} 同 HK$${cmhk98.monthlyFee}，唔係三個樓類三種光纖價。村屋係另外兩張 1000M 卡，牌面 HK$${cmhk218.monthlyFee} 同 HK$${cmhk378.monthlyFee}。5G 家居各樓類都列，牌面 HK$${cmhk5gMin} 至 HK$${cmhk5gMax}，網絡寫 5G 無線，唔係光纖入屋。`,
        },
      ],
      {
        matrix: {
          caption: "中國移動香港：家居光纖、村屋光纖同 5G 家居",
          keepWords: true,
          headers: ["項目", "公屋／居屋／私樓光纖", "村屋光纖", "5G 家居"],
          rows: [
            [
              "代表卡",
              `${link(cmhk88)}；${link(cmhk98)}`,
              `${link(cmhk218)}；${link(cmhk378)}`,
              link(cmhk5g88),
            ],
            [
              "牌面同合約",
              `HK$${cmhk88.monthlyFee}／${cmhk88.contractMonths} 個月／豁免 ${cmhk88.freeMonths}；HK$${cmhk98.monthlyFee}／${cmhk98.contractMonths} 個月／豁免 ${cmhk98.freeMonths}`,
              `HK$${cmhk218.monthlyFee} 或 HK$${cmhk378.monthlyFee}／${cmhk218.contractMonths} 個月`,
              `350GB HK$${cmhk5g88.monthlyFee}／${cmhk5g88.contractMonths} 個月。全組 ${feeBand(cmhk5g)}`,
            ],
            ["網絡", "光纖入屋，卡名寫 1000M", "光纖入屋，只適用村屋", "5G 無線（Wi-Fi 7），限制寫 100M 至 1000M"],
            ["路由器", "卡上未列型號", "卡上未列型號", cmhkRentRouter],
            ["按金同公平使用", "卡上未寫按金豁免或 P2P 限速", "卡上未寫按金豁免或 P2P 限速", `${cmhkDeposit}。${cmhk5g88.fupNote ?? ""}`],
          ],
        },
      },
    ),
    section("延伸閱讀同官方核對", [
      {
        kind: "p",
        text: "中國移動香港覆蓋同最終合約以電訊商確認為準，並可對照通訊辦。",
      },
      {
        kind: "p",
        text: "系列總表見 [2027 香港電訊及寬頻月費比較](/guides/hk-telecom-broadband-price-comparison)。村屋見[村屋光纖](/guides/village)。5G 家居見 [5G 家居點揀](/guides/home5g)。",
      },
      {
        kind: "ul",
        items: [
          "[2027 香港電訊及寬頻月費比較](/guides/hk-telecom-broadband-price-comparison)",
          "[香港寬頻月費比較](/guides/hkbn-broadband-plans)",
          "[網上行月費比較](/guides/netvigator-broadband-plans)",
          "[HGC 月費比較](/guides/hgc-broadband-plans)",
          "[有線寬頻月費比較](/guides/icable-broadband-plans)",
          "[村屋光纖](/guides/village)",
          "[5G 家居點揀](/guides/home5g)",
          "[合約總成本點計](/guides/broadband-total-cost)",
          "[通訊事務管理局辦公室](https://www.ofca.gov.hk/)",
          "[香港房屋委員會](https://www.housingauthority.gov.hk/)",
          "[香港房屋協會](https://www.hkhs.com/)",
        ],
      },
    ]),
  ];
}

function cmhkBodyEn(): GuideSection[] {
  return [
    section(
      "Plan overview",
      [
        {
          kind: "p",
          text: `This page cites ${cmhkFibre.length} CMHK home-fibre reference plans. The table lists the labelled fee, term and housing.`,
        },
        {
          kind: "p",
          text: `The public fibre filter shows ${cmhkFibreListed} without an address. ${cmhk5g.length} 5G home plans are listed separately and are not folded into the fibre fees.`,
        },
      ],
      {
        matrix: overviewEn(
          cmhkFibre,
          `CMHK home-fibre reference plans cited here (${cmhkFibre.length} cards, labelled fees)`,
          "Two cards share the name 1000M FTTH (36 months). One is labelled HK$88 with 0 waived months. The other is HK$98 with 3 waived months.",
        ),
        jumps: filterJumps("cmhk", true),
      },
    ),
    section("Public, HOS and private 1000M", [
      {
        kind: "p",
        text: `CMHK lists two 1000M fibre cards for public housing, HOS and private buildings, labelled HK$${cmhk88.monthlyFee} and HK$${cmhk98.monthlyFee}.`,
      },
      {
        kind: "p",
        text: `${cardLineEn(cmhk88)} The card is labelled 1000M fibre for 36 months. Waived months are ${cmhk88.freeMonths}, so the catalogue average equals the labelled fee. ${cardLineEn(cmhk98)} It has the same label. The perk waives months 2, 5 and 7. The catalogue average is ${formatFee(averageFee(cmhk98))}.`,
      },
      { kind: "formula", text: averageFormula(cmhk98) },
      { kind: "formula", text: totalFormula(cmhk98) },
      { kind: "formula", text: totalFormula(cmhk88) },
    ]),
    section("Village 1000M", [
      {
        kind: "p",
        text: `CMHK village 1000M has a specified-address card at HK$${cmhk218.monthlyFee} and a list-price card at HK$${cmhk378.monthlyFee}.`,
      },
      { kind: "p", text: VILLAGE_SPECIFIED_ADDRESS_CITE_EN },
      { kind: "formula", text: totalFormula(cmhk218) },
      { kind: "formula", text: totalFormula(cmhk378) },
    ]),
    section("5G home", [
      {
        kind: "p",
        text: `One CMHK 5G home card is 350GB at HK$${cmhk5g88.monthlyFee} for ${cmhk5g88.contractMonths} months, with a rented router.`,
      },
      {
        kind: "p",
        text: `All ${cmhk5g.length} cards say 「${cmhkRentRouter}」 and 「${cmhkDeposit}」. Fair use says P2P and Thunder downloads are limited to 128kbps. The fibre cards do not. The rented-router perk does not add a separate end-of-contract return sentence.`,
      },
      { kind: "formula", text: totalFormula(cmhk5g88) },
    ]),
    section("Do not mix fibre, village and 5G home", [
      {
        kind: "p",
        text: `CMHK home fibre and 5G home are different cards. Village fibre is a third pair, at HK$${cmhk218.monthlyFee} and HK$${cmhk378.monthlyFee}.`,
      },
      {
        kind: "p",
        text: `Public, HOS and private fibre share the HK$${cmhk88.monthlyFee} and HK$${cmhk98.monthlyFee} cards. 5G home runs from HK$${cmhk5gMin} to HK$${cmhk5gMax} and is a wireless plan, not fibre-to-the-home.`,
      },
    ]),
    section("Further reading", [
      {
        kind: "p",
        text: "CMHK coverage and the contract you sign are confirmed by the carrier. OFCA is the official consumer-telecom reference.",
      },
      {
        kind: "ul",
        items: [
          "[2027 Hong Kong telecom fee guide](/guides/hk-telecom-broadband-price-comparison)",
          "[HKBN monthly fees](/guides/hkbn-broadband-plans)",
          "[Netvigator monthly fees](/guides/netvigator-broadband-plans)",
          "[Village fibre](/guides/village)",
          "[5G home](/guides/home5g)",
          "[OFCA](https://www.ofca.gov.hk/)",
        ],
      },
    ]),
  ];
}

function hgcBody(): GuideSection[] {
  return [
    section(
      "計劃總覽",
      [
        {
          kind: "p",
          text: `HGC呢${hgcPlans.length}個家居光纖參考計劃，下表列牌面月費、合約月數同適用樓類。`,
        },
        {
          kind: "p",
          text: `本頁引用 ${hgcPlans.length} 個。公開格價頁唔揀地址時見到 ${hgcListed} 個。新居屋／簡約公屋 2000M 要揀中指定新入伙屋苑先顯示；其餘 ${hgcListed} 個唔使揀地址。公居屋要分開撳公屋同居屋。`,
        },
      ],
      {
        matrix: overview(
          hgcPlans,
          `HGC 家居光纖參考計劃（本頁引用 ${hgcPlans.length} 張，牌面月費）`,
          "括號入面嘅 2000M 唔好同 1000M 牌面加埋當同一個速度。村屋係另一組牌面。",
          "卡上未列路由器型號",
        ),
        jumps: filterJumps("hgc", false),
      },
    ),
    section("公居屋 1000M 牌面 HK$75", [
      {
        kind: "p",
        text: `HGC公居屋1000M轉台卡牌面HK$${hgc75.monthlyFee}、${hgc75.contractMonths}個月，唔揀地址都會列出。`,
      },
      {
        kind: "p",
        text: `${cardLine(hgc75)}速度 1000M，適用公屋同居屋，禮遇寫豁免搬遷費，安裝費欄寫豁免安裝費。豁免月數係 ${hgc75.freeMonths}，目錄平均月費等於牌面。呢張唔使揀地址。`,
      },
    ]),
    section("新居屋同簡約公屋 2000M", [
      {
        kind: "p",
        text: `HGC新居屋及簡約公屋2000M牌面HK$${hgcIntake.monthlyFee}，只限${hgcIntakeCount}個指定新入伙屋苑。`,
      },
      {
        kind: "p",
        text: `${cardLine(hgcIntake)}速度 2000M，卡名寫新居屋／簡約公屋，禮遇寫送指定 Wi-Fi 7 路由器同豁免搬遷費。呢張要揀中指定新入伙屋苑先顯示，唔揀地址唔會出現。上面嗰張公居屋 1000M 牌面同樣 HK$${hgc75.monthlyFee}，但係 1000M，而且唔使揀地址。兩張唔可以當成同一條計劃。`,
      },
    ]),
    section("36 個月同 39 個月", [
      {
        kind: "p",
        text: `HGC公居屋1000M有${hgc75.contractMonths}個月牌面HK$${hgc75.monthlyFee}，同${hgc89Public.contractMonths}個月牌面HK$${hgc89Public.monthlyFee}。`,
      },
      {
        kind: "p",
        text: `${cardLine(hgc89Public)}禮遇寫送指定 TP-Link Wi-Fi 6 路由器、家居電話服務同豁免搬遷費。兩張都係豁免 ${hgc75.freeMonths} 個月，目錄平均月費等於牌面。39 個月嗰張多咗路由器同家居電話，唔好只把兩張牌面相減。合約期牌面合計如下。`,
      },
      { kind: "formula", text: totalFormula(hgc75) },
      { kind: "formula", text: totalFormula(hgc89Public) },
    ]),
    section("私樓 1000M 同 2000M", [
      {
        kind: "p",
        text: `HGC私人樓宇1000M牌面HK$${hgc89Private.monthlyFee}、${hgc89Private.contractMonths}個月，2000M牌面HK$${hgc2000Private.monthlyFee}、${hgc2000Private.contractMonths}個月。`,
      },
      {
        kind: "p",
        text: `${cardLine(hgc89Private)}禮遇同公居屋 39 個月卡一樣，有 TP-Link Wi-Fi 6 同家居電話，但只適用私人樓宇。${cardLine(hgc2000Private)}速度 2000M，禮遇只寫豁免搬遷費，未列路由器型號。${cardLine(hgcStudent)}只適用私人樓宇，12 個月，安裝費欄寫安裝費 HK$180，呢筆唔包喺牌面月費入面。`,
      },
      { kind: "formula", text: totalFormula(hgc89Private) },
      { kind: "formula", text: totalFormula(hgc2000Private) },
      { kind: "formula", text: totalFormula(hgcStudent) },
      {
        kind: "p",
        text: `留學生卡合約期牌面合計係上面第三條。安裝費 HK$180 另計，未加進呢條合計。公居屋 2000M 另有 ${link(hgc2000Public)}，牌面 HK$${hgc2000Public.monthlyFee}、${hgc2000Public.contractMonths} 個月，同樣未列路由器型號。`,
      },
    ]),
    section("村屋", [
      {
        kind: "p",
        text: `HGC村屋光纖牌面由HK$${hgcVillageLo.monthlyFee}至HK$${hgcVillageHi.monthlyFee}，只適用指定村屋地址。`,
      },
      {
        kind: "ul",
        items: hgcVillage.map(cardLine),
      },
      {
        kind: "p",
        text: `六張都寫須預繳 HK$300，限制欄寫僅適用指定村屋地址，不適用公屋、居屋及私人樓宇。預繳冇對應嘅每月回贈，所以唔會拉低牌面月費。目錄平均月費仍然等於各張卡嘅牌面。`,
      },
    ]),
    section(
      "搬遷、光纖入屋同路由器",
      [
        {
          kind: "p",
          text: `HGC呢${hgcPlans.length}張卡網絡欄都寫光纖入屋，2000M卡未列LAN埠速率。`,
        },
        {
          kind: "p",
          text: `${hgcPlans.length} 張卡禮遇都寫豁免搬遷費，冇寫一筆搬遷津貼金額。卡上寫光纖入屋。2000M 卡，包括新居屋嗰張同公居屋、私樓、村屋 2G，都未列 LAN 埠速率，亦未寫要用幾多 Gigabit 先用得盡。新居屋 2000M 寫送指定 Wi-Fi 7 路由器，未寫型號。`,
        },
      ],
      {
        matrix: {
          caption: "HGC 1000M、2000M 同村屋：合約同硬件",
          keepWords: true,
          headers: ["項目", "公居屋 1000M", "新居屋 2000M", "私樓 2000M", "村屋"],
          rows: [
            ["代表卡", `${link(hgc75)}；${link(hgc89Public)}`, link(hgcIntake), link(hgc2000Private), `${link(hgcVillageLo)}；${link(hgcVillageHi)}`],
            [
              "牌面同合約",
              `HK$${hgc75.monthlyFee}／${hgc75.contractMonths} 個月；HK$${hgc89Public.monthlyFee}／${hgc89Public.contractMonths} 個月`,
              `HK$${hgcIntake.monthlyFee}／${hgcIntake.contractMonths} 個月，${hgcIntakeCount} 個指定新入伙屋苑`,
              `HK$${hgc2000Private.monthlyFee}／${hgc2000Private.contractMonths} 個月`,
              `${feeBand(hgcVillage)}／月`,
            ],
            ["顯示", "唔揀地址都會列出", "要揀中指定新入伙屋苑先顯示", "唔揀地址都會列出", "唔揀地址都會列出；地址要核對門牌"],
            ["路由器", "HK$75 未列型號；HK$89 送 TP-Link Wi-Fi 6", "送指定 Wi-Fi 7 路由器，未列型號", "卡上未列路由器型號", "部分卡送 EX141、Wi-Fi 6 或 Wi-Fi 7"],
            ["搬遷", "豁免搬遷費", "豁免搬遷費", "豁免搬遷費", "豁免搬遷費，另須預繳 HK$300"],
          ],
        },
      },
    ),
    section("延伸閱讀同官方核對", [
      {
        kind: "p",
        text: "HGC覆蓋同最終合約以電訊商確認為準，並可對照通訊辦同房委會。",
      },
      {
        kind: "p",
        text: "系列總表見 [2027 香港電訊及寬頻月費比較](/guides/hk-telecom-broadband-price-comparison)。新入伙見 [2027 新入伙收樓時間表](/guides/new-estate-intake-broadband-timeline)。",
      },
      {
        kind: "ul",
        items: [
          "[2027 香港電訊及寬頻月費比較](/guides/hk-telecom-broadband-price-comparison)",
          "[香港寬頻月費比較](/guides/hkbn-broadband-plans)",
          "[網上行月費比較](/guides/netvigator-broadband-plans)",
          "[中國移動香港寬頻比較](/guides/cmhk-broadband-plans)",
          "[有線寬頻月費比較](/guides/icable-broadband-plans)",
          "[新入伙屋苑](/new-intake)",
          "[村屋光纖](/guides/village)",
          "[通訊事務管理局辦公室](https://www.ofca.gov.hk/)",
          "[香港房屋委員會](https://www.housingauthority.gov.hk/)",
          "[香港房屋協會](https://www.hkhs.com/)",
        ],
      },
    ]),
  ];
}

function hgcBodyEn(): GuideSection[] {
  return [
    section(
      "Plan overview",
      [
        {
          kind: "p",
          text: `This page cites ${hgcPlans.length} HGC home-fibre reference plans. The table lists labelled fees, terms and housing.`,
        },
        {
          kind: "p",
          text: `The public filter with no address shows ${hgcListed}. The new-HOS 2000M card appears only after a named new-intake estate is selected.`,
        },
      ],
      {
        matrix: overviewEn(
          hgcPlans,
          `HGC home-fibre reference plans cited here (${hgcPlans.length} cards)`,
          "The 2000M fees in parentheses are a different speed from 1000M. Village fees are a separate band.",
        ),
        jumps: filterJumps("hgc", true),
      },
    ),
    section("Public and HOS 1000M at HK$75", [
      {
        kind: "p",
        text: `HGC’s public and HOS 1000M transfer card is HK$${hgc75.monthlyFee} for ${hgc75.contractMonths} months, and it is listed with no address selected.`,
      },
      { kind: "p", text: `${cardLineEn(hgc75)} The perk waives the relocation fee. Waived months are 0, so the catalogue average equals the labelled fee.` },
    ]),
    section("New HOS and light public housing 2000M", [
      {
        kind: "p",
        text: `HGC’s new-HOS and light-public-housing 2000M card is HK$${hgcIntake.monthlyFee}, limited to ${hgcIntakeCount} named new-intake estates.`,
      },
      {
        kind: "p",
        text: `${cardLineEn(hgcIntake)} It is hidden until one of those estates is selected. The HK$${hgc75.monthlyFee} card above is 1000M and does not need an address. They are not the same plan.`,
      },
    ]),
    section("36 months and 39 months", [
      {
        kind: "p",
        text: `HGC public and HOS 1000M is HK$${hgc75.monthlyFee} for ${hgc75.contractMonths} months, or HK$${hgc89Public.monthlyFee} for ${hgc89Public.contractMonths} months.`,
      },
      {
        kind: "p",
        text: `The ${hgc89Public.contractMonths}-month card adds a TP-Link Wi-Fi 6 router and a home phone. Both waive 0 months. The totals below are labelled fee times term.`,
      },
      { kind: "formula", text: totalFormula(hgc75) },
      { kind: "formula", text: totalFormula(hgc89Public) },
    ]),
    section("Private 1000M and 2000M", [
      {
        kind: "p",
        text: `HGC private 1000M is HK$${hgc89Private.monthlyFee} for ${hgc89Private.contractMonths} months. Private 2000M is HK$${hgc2000Private.monthlyFee} for ${hgc2000Private.contractMonths} months.`,
      },
      {
        kind: "p",
        text: `${cardLineEn(hgcStudent)} Installation is HK$180 and is not inside the monthly fee. The 2000M cards do not list a LAN-port speed.`,
      },
      { kind: "formula", text: totalFormula(hgc2000Private) },
      { kind: "formula", text: totalFormula(hgcStudent) },
    ]),
    section("Village", [
      {
        kind: "p",
        text: `HGC village fibre runs from HK$${hgcVillageLo.monthlyFee} to HK$${hgcVillageHi.monthlyFee}, at specified village addresses only.`,
      },
      {
        kind: "p",
        text: "Each village card says prepay HK$300. None of them lists a monthly credit against that prepayment, so the catalogue average stays on the labelled fee.",
      },
    ]),
    section("Relocation, fibre and routers", [
      {
        kind: "p",
        text: `All ${hgcPlans.length} HGC cards say fibre-to-the-home. The 2000M cards do not list a LAN-port speed.`,
      },
      {
        kind: "p",
        text: "Every cited card waives the relocation fee and does not state a dollar subsidy. The new-intake 2000M card includes an unnamed Wi-Fi 7 router.",
      },
    ]),
    section("Further reading", [
      {
        kind: "p",
        text: "HGC coverage and the signed contract are confirmed by the carrier.",
      },
      {
        kind: "ul",
        items: [
          "[2027 Hong Kong telecom fee guide](/guides/hk-telecom-broadband-price-comparison)",
          "[HKBN monthly fees](/guides/hkbn-broadband-plans)",
          "[OFCA](https://www.ofca.gov.hk/)",
          "[Hong Kong Housing Authority](https://www.housingauthority.gov.hk/)",
          "[Hong Kong Housing Society](https://www.hkhs.com/)",
        ],
      },
    ]),
  ];
}

function icableBody(): GuideSection[] {
  return [
    section(
      "計劃總覽",
      [
        {
          kind: "p",
          text: `有線寬頻呢${icablePlans.length}個家居光纖參考計劃，下表列牌面月費、合約月數同適用樓類。`,
        },
        {
          kind: "p",
          text: `本頁引用 ${icablePlans.length} 個，公開格價頁唔揀地址時見到 ${icableListed} 個。速度有 200M、1000M 同 2000M。**200M** 只得一行，唔好把 HK$${ic200.monthlyFee} 讀成 1000M。`,
        },
      ],
      {
        matrix: mark200(
          icablePlans,
          overview(
            icablePlans,
            `有線寬頻家居光纖參考計劃（本頁引用 ${icablePlans.length} 張，牌面月費）`,
            `**200M** 標註嗰行係 200M 光纖，牌面 HK$${ic200.monthlyFee}，唔計入任何 1000M 牌面區間。`,
            "卡上未列路由器型號",
          ),
        ),
        jumps: filterJumps("icable", false),
      },
    ),
    section("200M", [
      {
        kind: "p",
        text: `有線寬頻200M卡牌面HK$${ic200.monthlyFee}、${ic200.contractMonths}個月，唔計入任何1000M牌面區間。`,
      },
      {
        kind: "p",
        text: `${cardLine(ic200)}速度係 **200M**，適用公屋、居屋及私人樓宇，禮遇寫豁免搬遷費，未列路由器型號。下面 1000M 區間唔包括呢張卡。`,
      },
      { kind: "formula", text: totalFormula(ic200) },
    ]),
    section("指定屋苑 1000M 牌面 HK$58", [
      {
        kind: "p",
        text: `有線寬頻指定屋苑1000M牌面HK$${ic58.monthlyFee}、${ic58.contractMonths}個月，限制欄寫不適用村屋。`,
      },
      {
        kind: "p",
        text: `${cardLine(ic58)}卡名寫指定屋苑，速度 1000M。限制欄寫「${ic58.limits ?? ""}」適用公屋、居屋及私人樓宇。格價頁唔揀地址都睇到呢張卡；卡上冇另附一份屋苑名單，地址仍要電訊商確認。唔適用村屋。`,
      },
    ]),
    section("其餘 1000M", [
      {
        kind: "p",
        text: `有線寬頻其餘1000M卡，公居屋同私樓都有牌面HK$${icPrivate88.monthlyFee}或HK$${icMytv.monthlyFee}，公居屋另有HK$${icPublic36.monthlyFee}。`,
      },
      {
        kind: "ul",
        items: [cardLine(icPrivate88), cardLine(icPublic48), cardLine(icPublic36), cardLine(icMytv)],
      },
      {
        kind: "p",
        text: `${link(icPrivate88)} 只適用私人樓宇，${icPrivate88.contractMonths} 個月，未列路由器。${link(icPublic48)} 同 ${link(icPublic36)} 適用公屋同居屋，都送 TP-Link EX141；一張 ${icPublic48.contractMonths} 個月牌面 HK$${icPublic48.monthlyFee}，一張 ${icPublic36.contractMonths} 個月牌面 HK$${icPublic36.monthlyFee}。${link(icMytv)} 係 1000M 加 myTV Gold，牌面 HK$${icMytv.monthlyFee}，適用公屋、居屋及私人樓宇，禮遇寫豁免首次搬遷費，同其他卡嘅「豁免搬遷費」用字唔同。私樓 2000M 亦係 HK$${ic2000Private.monthlyFee}，但速度係 2000M，唔計入呢段 1000M。`,
      },
    ]),
    section("48 個月長約", [
      {
        kind: "p",
        text: `有線寬頻48個月長約係HK$${ic58.monthlyFee}同公居屋HK$${icPublic48.monthlyFee}，卡上冇寫租住或自住。`,
      },
      {
        kind: "p",
        text: `${link(ic58)} 係 ${ic58.contractMonths} 個月。${link(icPublic48)} 亦係 ${icPublic48.contractMonths} 個月，並送 EX141。卡上冇分開寫租住定自住，亦冇寫提早完約會收幾多。租住如果未住滿 ${ic58.contractMonths} 個月，要向電訊商問提早終止條款。下面係合約期牌面合計，豁免月數都係 0，所以目錄平均月費等於牌面。`,
      },
      { kind: "formula", text: totalFormula(ic58) },
      { kind: "formula", text: totalFormula(icPublic48) },
      { kind: "formula", text: totalFormula(icPublic36) },
      { kind: "formula", text: totalFormula(icPrivate88) },
    ]),
    section(
      "2000M 同光纖入屋",
      [
        {
          kind: "p",
          text: `有線寬頻2000M卡未列LAN埠速率，公居屋牌面HK$${ic2000Public36.monthlyFee}同HK$${ic2000Public24.monthlyFee}。`,
        },
        {
          kind: "p",
          text: `${cardLine(ic2000Private)}只適用私人樓宇。${cardLine(ic2000Public36)}同 ${cardLine(ic2000Public24)} 適用公屋同居屋，都送 TP-Link AX55。三張都寫光纖入屋，都未列 LAN 埠速率。私樓呢張牌面 HK$${ic2000Private.monthlyFee} 同 myTV 1000M 一樣數字，速度先至係 2000M。`,
        },
        { kind: "formula", text: totalFormula(ic2000Private) },
        { kind: "formula", text: totalFormula(ic2000Public36) },
        { kind: "formula", text: totalFormula(ic2000Public24) },
      ],
      {
        matrix: {
          caption: "有線寬頻：200M、指定屋苑 1000M、公居屋 1000M 同 2000M",
          keepWords: true,
          headers: ["項目", "200M", "指定屋苑 1000M", "公居屋 1000M", "公居屋 2000M"],
          rows: [
            ["代表卡", link(ic200), link(ic58), `${link(icPublic48)}；${link(icPublic36)}`, `${link(ic2000Public36)}；${link(ic2000Public24)}`],
            [
              "牌面同合約",
              `HK$${ic200.monthlyFee}／${ic200.contractMonths} 個月`,
              `HK$${ic58.monthlyFee}／${ic58.contractMonths} 個月`,
              `HK$${icPublic48.monthlyFee}／${icPublic48.contractMonths} 個月；HK$${icPublic36.monthlyFee}／${icPublic36.contractMonths} 個月`,
              `HK$${ic2000Public36.monthlyFee}／${ic2000Public36.contractMonths} 個月；HK$${ic2000Public24.monthlyFee}／${ic2000Public24.contractMonths} 個月`,
            ],
            ["路由器", "卡上未列型號", "卡上未列型號", "TP-Link EX141", "TP-Link AX55"],
            ["樓類", "公屋、居屋、私樓", "公屋、居屋、私樓；不適用村屋", "公屋、居屋", "公屋、居屋"],
            ["網絡", "光纖入屋", "光纖入屋", "光纖入屋", "光纖入屋；未列 LAN 埠速率"],
          ],
        },
      },
    ),
    section("延伸閱讀同官方核對", [
      {
        kind: "p",
        text: "有線寬頻覆蓋同最終合約以電訊商確認為準，並可對照通訊辦同房委會。",
      },
      {
        kind: "p",
        text: "系列總表見 [2027 香港電訊及寬頻月費比較](/guides/hk-telecom-broadband-price-comparison)。村屋見[村屋光纖](/guides/village)。",
      },
      {
        kind: "ul",
        items: [
          "[2027 香港電訊及寬頻月費比較](/guides/hk-telecom-broadband-price-comparison)",
          "[香港寬頻月費比較](/guides/hkbn-broadband-plans)",
          "[網上行月費比較](/guides/netvigator-broadband-plans)",
          "[中國移動香港寬頻比較](/guides/cmhk-broadband-plans)",
          "[HGC 月費比較](/guides/hgc-broadband-plans)",
          "[村屋光纖](/guides/village)",
          "[合約總成本點計](/guides/broadband-total-cost)",
          "[月費以外：安裝費、預繳、合約](/guides/contract-fees)",
          "[通訊事務管理局辦公室](https://www.ofca.gov.hk/)",
          "[香港房屋委員會](https://www.housingauthority.gov.hk/)",
          "[香港房屋協會](https://www.hkhs.com/)",
        ],
      },
    ]),
  ];
}

function icableBodyEn(): GuideSection[] {
  return [
    section(
      "Plan overview",
      [
        {
          kind: "p",
          text: `This page cites ${icablePlans.length} i-CABLE home-fibre reference plans. Speeds are 200M, 1000M and 2000M.`,
        },
        {
          kind: "p",
          text: `The row marked 200M is HK$${ic200.monthlyFee}. It is not part of the 1000M band. The public filter shows all ${icableListed} without an address.`,
        },
      ],
      {
        matrix: mark200(
          icablePlans,
          overviewEn(
            icablePlans,
            `i-CABLE home-fibre reference plans cited here (${icablePlans.length} cards)`,
            `The row marked 200M is a 200M plan at HK$${ic200.monthlyFee}. It is outside every 1000M band.`,
          ),
        ),
        jumps: filterJumps("icable", true),
      },
    ),
    section("200M", [
      {
        kind: "p",
        text: `The i-CABLE 200M card is HK$${ic200.monthlyFee} for ${ic200.contractMonths} months, and it is not inside any 1000M band.`,
      },
      { kind: "formula", text: totalFormula(ic200) },
    ]),
    section("Designated-estate 1000M at HK$58", [
      {
        kind: "p",
        text: `The designated-estate 1000M card is HK$${ic58.monthlyFee} for ${ic58.contractMonths} months, and the limits say it is not for village houses.`,
      },
      {
        kind: "p",
        text: `${cardLineEn(ic58)} The name says designated estate. The public compare page lists it with no address selected. The card does not attach a separate estate list. Coverage still has to be confirmed.`,
      },
    ]),
    section("The other 1000M cards", [
      {
        kind: "p",
        text: `Other 1000M cards include HK$${icPrivate88.monthlyFee} and the myTV bundle at HK$${icMytv.monthlyFee}. Public and HOS also have HK$${icPublic36.monthlyFee}.`,
      },
      {
        kind: "p",
        text: `${cardLineEn(icPublic48)} includes a TP-Link EX141. ${cardLineEn(icMytv)} says the first relocation is waived, which is not the same wording as a general relocation waiver. The private 2000M card is also HK$${ic2000Private.monthlyFee}, at 2000M.`,
      },
    ]),
    section("48-month terms", [
      {
        kind: "p",
        text: `The 48-month cards are HK$${ic58.monthlyFee} and public/HOS HK$${icPublic48.monthlyFee}. Neither card splits tenants from owner-occupiers.`,
      },
      {
        kind: "p",
        text: "The cards do not state an early-exit fee. A tenant who may move before month 48 should ask the carrier what ending the contract costs. Waived months are 0, so the catalogue average equals the labelled fee.",
      },
      { kind: "formula", text: totalFormula(ic58) },
      { kind: "formula", text: totalFormula(icPublic48) },
      { kind: "formula", text: totalFormula(icPublic36) },
    ]),
    section("2000M and fibre-to-the-home", [
      {
        kind: "p",
        text: `The 2000M cards do not list a LAN-port speed. Public and HOS are HK$${ic2000Public36.monthlyFee} and HK$${ic2000Public24.monthlyFee}.`,
      },
      {
        kind: "p",
        text: `${cardLineEn(ic2000Public36)} and ${cardLineEn(ic2000Public24)} include a TP-Link AX55. Every cited card says fibre-to-the-home.`,
      },
      { kind: "formula", text: totalFormula(ic2000Public36) },
      { kind: "formula", text: totalFormula(ic2000Public24) },
    ]),
    section("Further reading", [
      {
        kind: "p",
        text: "i-CABLE coverage and the signed contract are confirmed by the carrier.",
      },
      {
        kind: "ul",
        items: [
          "[2027 Hong Kong telecom fee guide](/guides/hk-telecom-broadband-price-comparison)",
          "[Village fibre](/guides/village)",
          "[OFCA](https://www.ofca.gov.hk/)",
          "[Hong Kong Housing Authority](https://www.housingauthority.gov.hk/)",
          "[Hong Kong Housing Society](https://www.hkhs.com/)",
        ],
      },
    ]),
  ];
}

const cmhkFaq = [
  {
    q: "中國移動香港兩張 1000M、36 個月卡有咩分別？",
    a: `兩張卡名都係「1000M 光纖入屋（36 個月）」，適用公屋、居屋及私人樓宇。一張牌面 HK$${cmhk88.monthlyFee}、豁免 ${cmhk88.freeMonths} 個月，禮遇寫豁免安裝費，目錄平均月費等於牌面。另一張牌面 HK$${cmhk98.monthlyFee}、豁免 ${cmhk98.freeMonths} 個月，禮遇寫第 2、第 5 及第 7 個月免月費。算式係 HK$${cmhk98.monthlyFee} × ${paidMonths(cmhk98)} ÷ ${cmhk98.contractMonths}，目錄平均月費係 ${formatFee(averageFee(cmhk98))}。`,
  },
  {
    q: "中國移動香港村屋 HK$218 係咪所有村屋？",
    a: `${VILLAGE_SPECIFIED_ADDRESS_CITE}同系列正價卡牌面 HK$${cmhk378.monthlyFee}、${cmhk378.contractMonths} 個月。兩張都只適用村屋，而且 HGC 已有光纖覆蓋嘅村屋不適用。`,
  },
  {
    q: "公屋、私樓同村屋係咪同一牌面？",
    a: `公屋、居屋同私樓光纖用同一對卡，牌面 HK$${cmhk88.monthlyFee} 同 HK$${cmhk98.monthlyFee}。村屋係另一對，牌面 HK$${cmhk218.monthlyFee} 同 HK$${cmhk378.monthlyFee}。5G 家居又係另一組，牌面 HK$${cmhk5gMin} 至 HK$${cmhk5gMax}，各樓類都列。`,
  },
  {
    q: "5G 家居 HK$88 同光纖 HK$88 係咪同一張卡？",
    a: `唔係。光纖 HK$${cmhk88.monthlyFee} 係 1000M、${cmhk88.contractMonths} 個月、豁免 ${cmhk88.freeMonths} 個月，未列路由器。5G 家居 HK$${cmhk5g88.monthlyFee} 係 350GB、${cmhk5g88.contractMonths} 個月，禮遇寫租借 Wi-Fi 7 路由器。合約期牌面合計分別係 HK$${cmhk88.monthlyFee} × ${cmhk88.contractMonths} 同 HK$${cmhk5g88.monthlyFee} × ${cmhk5g88.contractMonths}。`,
  },
  {
    q: "信用卡自動轉賬豁免按金 HK$1,500 同 P2P 128kbps 寫喺邊張卡？",
    a: `寫喺 ${cmhk5g.length} 張 5G 家居卡，唔寫喺家居光纖卡。禮遇寫「${cmhkDeposit}」。公平使用寫 P2P 及 Thunder 下載限速至 128kbps。光纖卡未寫按金豁免，亦未寫 P2P 限速。`,
  },
  {
    q: "5G 家居路由器完約要唔要還？",
    a: `${cmhk5g.length} 張卡禮遇都寫「${cmhkRentRouter}」，冇寫送出，亦冇另寫一句合約期滿要歸還。家居光纖卡未列路由器型號。還機細節以電訊商合約為準。`,
  },
];

const cmhkFaqEn = [
  {
    q: "What is the difference between the two CMHK 1000M, 36-month cards?",
    a: `Both cards are labelled 1000M fibre for 36 months, for public housing, HOS and private buildings. One is labelled HK$${cmhk88.monthlyFee} with ${cmhk88.freeMonths} waived months. The other is HK$${cmhk98.monthlyFee} with ${cmhk98.freeMonths} waived months, in months 2, 5 and 7. Its catalogue average is ${formatFee(averageFee(cmhk98))}.`,
  },
  {
    q: "Is CMHK village HK$218 every village house?",
    a: `${VILLAGE_SPECIFIED_ADDRESS_CITE_EN} The list-price card is HK$${cmhk378.monthlyFee} for ${cmhk378.contractMonths} months. Both are village only.`,
  },
  {
    q: "Do public, private and village use the same labelled fee?",
    a: `Public, HOS and private fibre share the HK$${cmhk88.monthlyFee} and HK$${cmhk98.monthlyFee} cards. Village fibre is HK$${cmhk218.monthlyFee} and HK$${cmhk378.monthlyFee}. 5G home is HK$${cmhk5gMin} to HK$${cmhk5gMax}.`,
  },
  {
    q: "Is 5G home at HK$88 the same card as fibre at HK$88?",
    a: `No. Fibre at HK$${cmhk88.monthlyFee} is 1000M for ${cmhk88.contractMonths} months and does not name a router. 5G home at HK$${cmhk5g88.monthlyFee} is 350GB for ${cmhk5g88.contractMonths} months and rents a Wi-Fi 7 router.`,
  },
  {
    q: "Which cards waive the HK$1,500 deposit and limit P2P to 128kbps?",
    a: `The ${cmhk5g.length} 5G home cards do. The fibre cards do not. The perk is credit-card autopay waiving the HK$1,500 deposit. Fair use limits P2P and Thunder downloads to 128kbps.`,
  },
  {
    q: "Do you return the 5G home router at the end of the contract?",
    a: `The cards say the Wi-Fi 7 router is rented. They do not say it is a gift, and they do not add a separate end-of-contract return sentence. The fibre cards do not name a router. The carrier’s contract is what you sign.`,
  },
];

const hgcFaq = [
  {
    q: "HGC 兩張 HK$75 有咩分別？",
    a: `公居屋轉台 1000M 牌面 HK$${hgc75.monthlyFee}、${hgc75.contractMonths} 個月，速度 1000M，唔揀地址都會列出。新居屋／簡約公屋 2000M 牌面同樣 HK$${hgcIntake.monthlyFee}、${hgcIntake.contractMonths} 個月，但係 2000M，只限 ${hgcIntakeCount} 個指定新入伙屋苑，要揀中地址先顯示，並寫送指定 Wi-Fi 7 路由器。`,
  },
  {
    q: "HGC 36 個月同 39 個月點計合約合計？",
    a: `兩張都豁免 0 個月，目錄平均月費等於牌面。公居屋 1000M 牌面 HK$${hgc75.monthlyFee} 乘 ${hgc75.contractMonths} 個月。公居屋 1000M 連 Wi-Fi 6 同家居電話牌面 HK$${hgc89Public.monthlyFee} 乘 ${hgc89Public.contractMonths} 個月。39 個月嗰張多咗路由器同電話，唔好只把牌面相減。`,
  },
  {
    q: "HGC 村屋預繳 HK$300 會唔會拉低月費？",
    a: `六張村屋卡都寫須預繳 HK$300。預繳冇對應嘅每月回贈，所以唔會拉低牌面月費。村屋牌面由 HK$${hgcVillageLo.monthlyFee} 至 HK$${hgcVillageHi.monthlyFee}，只適用指定村屋地址。`,
  },
  {
    q: "HGC 係咪每張卡都豁免搬遷費？",
    a: `本頁 ${hgcPlans.length} 張卡禮遇都寫豁免搬遷費，冇寫一筆搬遷津貼金額。村屋卡另外寫須預繳 HK$300。`,
  },
  {
    q: "HGC 2000M 有冇寫 LAN 埠速率？",
    a: "未寫。新居屋 2000M、公居屋 2000M、私樓 2000M 同村屋 2G 都未列 LAN 埠速率，亦未寫要用幾多 Gigabit 先用得盡。新居屋嗰張寫送指定 Wi-Fi 7 路由器，未寫型號。卡上寫光纖入屋。",
  },
  {
    q: "HGC 留學生卡安裝費係幾多？",
    a: `留學生 1000M 牌面 HK$${hgcStudent.monthlyFee}、${hgcStudent.contractMonths} 個月，只適用私人樓宇。安裝費欄寫安裝費 HK$180，呢筆唔包喺牌面月費入面。合約期牌面合計係牌面乘 ${hgcStudent.contractMonths} 個月，未加安裝費。`,
  },
];

const hgcFaqEn = [
  {
    q: "What is the difference between the two HGC HK$75 cards?",
    a: `Public and HOS 1000M is HK$${hgc75.monthlyFee} for ${hgc75.contractMonths} months and is listed with no address. New HOS and light public housing 2000M is also HK$${hgcIntake.monthlyFee} for ${hgcIntake.contractMonths} months, but it is 2000M, limited to ${hgcIntakeCount} named new-intake estates, and it includes a Wi-Fi 7 router.`,
  },
  {
    q: "How do the 36-month and 39-month HGC totals compare?",
    a: `Both waive 0 months, so the catalogue average equals the labelled fee. HK$${hgc75.monthlyFee} times ${hgc75.contractMonths} months, beside HK$${hgc89Public.monthlyFee} times ${hgc89Public.contractMonths} months. The longer card adds a Wi-Fi 6 router and a home phone.`,
  },
  {
    q: "Does the HGC village HK$300 prepayment lower the monthly fee?",
    a: `The village cards say prepay HK$300. They do not list a monthly credit against it, so the catalogue average stays on the labelled fee. Village fees run from HK$${hgcVillageLo.monthlyFee} to HK$${hgcVillageHi.monthlyFee}.`,
  },
  {
    q: "Does every HGC card waive the relocation fee?",
    a: `All ${hgcPlans.length} cards cited here say the relocation fee is waived. They do not state a dollar subsidy. Village cards also say prepay HK$300.`,
  },
  {
    q: "Do the HGC 2000M cards list a LAN-port speed?",
    a: "No. The new-intake, public, private and village 2000M cards do not list a LAN-port speed. The new-intake card includes an unnamed Wi-Fi 7 router. The cards say fibre-to-the-home.",
  },
  {
    q: "What is the installation fee on the HGC student card?",
    a: `The student card is HK$${hgcStudent.monthlyFee} for ${hgcStudent.contractMonths} months, private buildings only. Installation is HK$180 and is not inside the labelled monthly fee.`,
  },
];

const icFaq = [
  {
    q: "有線寬頻 HK$58 係幾多個月，適唔適用村屋？",
    a: `指定屋苑 1000M 牌面 HK$${ic58.monthlyFee}、${ic58.contractMonths} 個月。卡名寫指定屋苑。限制欄寫適用公屋、居屋及私人樓宇，不適用村屋。格價頁唔揀地址都睇到呢張卡。`,
  },
  {
    q: "有線寬頻 HK$68 係咪 1000M？",
    a: `唔係。呢張係 200M，牌面 HK$${ic200.monthlyFee}、${ic200.contractMonths} 個月，適用公屋、居屋及私人樓宇。唔計入任何 1000M 牌面區間。1000M 牌面係 ${feeBand(ic1000)}／月。`,
  },
  {
    q: "有線寬頻 48 個月同 36 個月點計？",
    a: `豁免月數都係 0，目錄平均月費等於牌面。指定屋苑 HK$${ic58.monthlyFee} 乘 ${ic58.contractMonths} 個月。公居屋 HK$${icPublic48.monthlyFee} 乘 ${icPublic48.contractMonths} 個月，並送 TP-Link EX141。公居屋 HK$${icPublic36.monthlyFee} 乘 ${icPublic36.contractMonths} 個月。卡上冇寫租住定自住，亦冇寫提早終止收費。`,
  },
  {
    q: "有線寬頻邊張卡送路由器？",
    a: `公居屋 1000M 兩張，${icPublic48.contractMonths} 個月同 ${icPublic36.contractMonths} 個月，都送 TP-Link EX141。公居屋 2000M 兩張送 TP-Link AX55。指定屋苑 HK$${ic58.monthlyFee}、200M HK$${ic200.monthlyFee}、私樓 1000M HK$${icPrivate88.monthlyFee} 同私樓 2000M 都未列路由器型號。`,
  },
  {
    q: "有線寬頻有冇村屋卡？",
    a: "本頁引用嘅有線寬頻家居光纖卡冇村屋。指定屋苑 1000M 同 myTV 組合都寫不適用村屋。村屋要睇其他電訊商嘅村屋卡。",
  },
  {
    q: "私樓 1000M HK$88 同公居屋 HK$88 係咪同一張？",
    a: `唔係。私人樓宇 1000M 係 ${icPrivate88.contractMonths} 個月，未列路由器。公居屋 1000M 牌面 HK$${icPublic48.monthlyFee} 係 ${icPublic48.contractMonths} 個月，送 TP-Link EX141。兩張牌面一樣，合約月數同樓類唔同。`,
  },
];

const icFaqEn = [
  {
    q: "How long is the i-CABLE HK$58 card, and does it cover village houses?",
    a: `The designated-estate 1000M card is HK$${ic58.monthlyFee} for ${ic58.contractMonths} months. The limits say public housing, HOS and private buildings, not village houses. It is listed with no address selected.`,
  },
  {
    q: "Is the i-CABLE HK$68 card 1000M?",
    a: `No. It is 200M, labelled HK$${ic200.monthlyFee} for ${ic200.contractMonths} months. It is outside every 1000M band. The 1000M band is ${feeBandEn(ic1000)}/month.`,
  },
  {
    q: "How do the 48-month and 36-month i-CABLE totals compare?",
    a: `Waived months are 0, so the catalogue average equals the labelled fee. HK$${ic58.monthlyFee} times ${ic58.contractMonths}, HK$${icPublic48.monthlyFee} times ${icPublic48.contractMonths}, and HK$${icPublic36.monthlyFee} times ${icPublic36.contractMonths}. The cards do not split tenants from owner-occupiers and do not state an early-exit fee.`,
  },
  {
    q: "Which i-CABLE cards include a router?",
    a: `The two public/HOS 1000M cards include a TP-Link EX141. The two public/HOS 2000M cards include a TP-Link AX55. The HK$${ic58.monthlyFee}, 200M, private 1000M and private 2000M cards do not name a router.`,
  },
  {
    q: "Does i-CABLE have a village card on this page?",
    a: "No cited i-CABLE home-fibre card is for village houses. The designated-estate 1000M card and the myTV bundle both say they are not for village houses.",
  },
  {
    q: "Are the private HK$88 and public HK$88 cards the same?",
    a: `No. Private 1000M is ${icPrivate88.contractMonths} months and names no router. Public and HOS 1000M at HK$${icPublic48.monthlyFee} is ${icPublic48.contractMonths} months and includes a TP-Link EX141.`,
  },
];

export const CARRIER_PLAN_GUIDES: Guide[] = [
  {
    slug: "hkbn-broadband-plans",
    minutes: 16,
    category: "fiber",
    seoTitle: HKBN_GUIDE_TITLE,
    h1: HKBN_VISIBLE_TITLE,
    title: HKBN_VISIBLE_TITLE,
    description: hkbnDescription,
    excerpt: hkbnDescription,
    titleEn: "2027 HKBN monthly fees: 1000M, dual 1000M and 2500M terms",
    h1En: "2027 HKBN monthly fees: 1000M, dual 1000M and 2500M terms",
    excerptEn: `HKBN home fibre is split by public housing, HOS, private buildings and village houses. This page cites ${hkbnCount} reference plans. New-intake public housing and HOS are labelled HK$${intake75.monthlyFee}/month, general public housing, HOS and private are labelled HK$${dual98.monthlyFee}/month, and selected village is labelled HK$${village229.monthlyFee}/month. The HK$${flash36.monthlyFee} flash price requires successful registration by 15 December 2026. Use the plan card.`,
    descriptionEn: `HKBN home fibre is split by public housing, HOS, private buildings and village houses. This page cites ${hkbnCount} reference plans. New-intake public housing and HOS are labelled HK$${intake75.monthlyFee}/month, general public housing, HOS and private are labelled HK$${dual98.monthlyFee}/month, and selected village is labelled HK$${village229.monthlyFee}/month. The HK$${flash36.monthlyFee} flash price requires successful registration by 15 December 2026. Use the plan card.`,
    published: UPDATED,
    modified: UPDATED,
    plansOnlyCta: true,
    compliance: {
      updated: UPDATED,
      position: POSITION_ZH,
      sales: MESSAGES.zh.hkbnStaffNote,
      remuneration: REMUN_ZH,
    },
    complianceEn: {
      updated: UPDATED,
      position: POSITION_EN,
      sales: MESSAGES.en.hkbnStaffNote,
      remuneration: REMUN_EN,
    },
    opening: [
      { text: HKBN_START_LINE },
      {
        text: `本頁引用 ${hkbnCount} 個香港寬頻家居光纖參考計劃。公開格價頁唔揀屋苑時篩到 ${hkbnListed} 個；其餘 ${hkbnCount - hkbnListed} 個要指定屋苑或新入伙先顯示。速度由 1000M 去到 10000M，唔係 1000M 單一價。`,
      },
      {
        text: `限時快閃兩張牌面 HK$${flash36.monthlyFee} 嘅 1000M 卡，要喺 2026-09-22 至 2026-12-15 成功登記。36 個月豁免 ${flash36.freeMonths} 個月，24 個月豁免 ${flash24.freeMonths} 個月，目錄平均月費都係 ${formatFee(averageFee(flash36))}。36 個月卡附 BE220；24 個月卡禮遇未寫路由器型號，合約較短。`,
      },
      {
        text: `指定新入伙有 HK$${intake75.monthlyFee} 雙 1000M、HK$${intake99.monthlyFee} 連 OTT、HK$${intake149a.monthlyFee} 2500M，可延遲生效最長 365 日。常規同娛樂組合例子牌面由 HK$${regular109.monthlyFee} 至 HK$${entertain178.monthlyFee}。特選村屋 2000M 牌面 HK$${village229.monthlyFee}、${village229.contractMonths} 個月。多張卡預繳 HK$200，首 4 個月每月回贈 HK$50。`,
      },
    ],
    openingEn: [
      {
        text: `New-intake public housing and HOS are labelled HK$${intake75.monthlyFee}/month. General public housing, HOS and private are labelled HK$${dual98.monthlyFee}/month. Selected village is labelled HK$${village229.monthlyFee}/month.`,
      },
      {
        text: `This page cites ${hkbnCount} HKBN home-fibre reference plans. The public filter with no estate shows ${hkbnListed}; the other ${hkbnCount - hkbnListed} need a named estate or the new-intake list. Speeds run from 1000M to 10000M, so this is not one 1000M price.`,
      },
      {
        text: `The two HK$${flash36.monthlyFee} 1000M flash cards must be registered from 22 September to 15 December 2026. Waived months are ${flash36.freeMonths} on the 36-month card and ${flash24.freeMonths} on the 24-month card. The catalogue average is ${formatFee(averageFee(flash36))} for both. Only the 36-month card names the BE220.`,
      },
    ],
    disclaimer: DISCLAIMER_ZH,
    disclaimerEn: DISCLAIMER_EN,
    faqLead: hkbnFaqLead,
    faqLeadEn: "The answers below use only the labelled fee, term and waived months on the HKBN cards.",
    faq: hkbnFaq,
    faqEn: hkbnFaqEn,
    plans: [
      {
        href: "/plans?cat=broadband&provider=hkbn",
        label: "睇香港寬頻光纖計劃",
        labelEn: "See HKBN fibre plans",
      },
    ],
    body: hkbnBody(),
    bodyEn: hkbnBodyEn(),
  },
  {
    slug: "netvigator-broadband-plans",
    minutes: 15,
    category: "fiber",
    seoTitle: NETVIGATOR_GUIDE_TITLE,
    h1: NETVIGATOR_VISIBLE_TITLE,
    title: NETVIGATOR_VISIBLE_TITLE,
    description: nvDescription,
    excerpt: nvDescription,
    titleEn: "2027 Netvigator monthly fees: 1000M, 2500M and village fibre",
    h1En: "2027 Netvigator monthly fees: 1000M, 2500M and village fibre",
    excerptEn: `Netvigator home fibre is split by public housing, HOS, private buildings and village houses. The December 2026 catalogue lists ${nvCount} reference plans. One public, HOS and private 1000M card with a phone and Wi-Fi 7 is HK$${nv108.monthlyFee} for ${nv108.contractMonths} months. Village 1000M is HK$${nvVillage1000b.monthlyFee} and village 2500M is HK$${nvVillage2500b.monthlyFee}, each with a 24-month and a 36-month card. Use the plan card.`,
    descriptionEn: `Netvigator home fibre is split by public housing, HOS, private buildings and village houses. The December 2026 catalogue lists ${nvCount} reference plans. One public, HOS and private 1000M card with a phone and Wi-Fi 7 is HK$${nv108.monthlyFee} for ${nv108.contractMonths} months. Village 1000M is HK$${nvVillage1000b.monthlyFee} and village 2500M is HK$${nvVillage2500b.monthlyFee}, each with a 24-month and a 36-month card. Use the plan card.`,
    published: UPDATED,
    modified: UPDATED,
    plansOnlyCta: true,
    compliance: {
      updated: UPDATED,
      position: POSITION_ZH,
      sales: MESSAGES.zh.hktStaffNote,
      remuneration: REMUN_ZH,
    },
    complianceEn: {
      updated: UPDATED,
      position: POSITION_EN,
      sales: MESSAGES.en.hktStaffNote,
      remuneration: REMUN_EN,
    },
    opening: [
      { text: nvOpen },
      {
        text: `據齊Quote 2026年12月目錄統計，站內共收錄 ${nvCount} 個網上行家居光纖參考計劃。上面先列 1000M 至 2500M。括號入面嘅 10000M 係另一條速度，唔好當成公屋或居屋 1000M 嘅牌面。`,
      },
      {
        text: `公屋、居屋同私樓 1000M 連家居電話同 Wi-Fi 7，牌面 HK$${nv108.monthlyFee}、${nv108.contractMonths} 個月。村屋 1000M 兩張卡都係 HK$${nvVillage1000b.monthlyFee}，分 ${nvVillage1000a.contractMonths} 個月同 ${nvVillage1000b.contractMonths} 個月。村屋 2500M 兩張卡都係 HK$${nvVillage2500b.monthlyFee}，同樣分 24 個月同 36 個月。`,
      },
      {
        text: "部分卡寫搬遷費津貼 HK$1,000，部分卡寫豁免搬遷費。部分卡可先安裝、最長 365 日後先啟動。轉台仍然要新線測好先停舊線。",
      },
    ],
    openingEn: [
      {
        text: `Public, HOS and private 1000M–2500M are labelled HK$${nvMidMin} to HK$${nvMidMax}/month (plus a 10000M plan at HK$${nvFlag?.monthlyFee ?? ""}). Village is labelled HK$${nvVillageMin} to HK$${nvVillageMax}/month.`,
      },
      {
        text: `ChaiQuote’s December 2026 catalogue lists ${nvCount} Netvigator home-fibre reference plans. The 10000M plan sits beside the 1000M–2500M band. It is not the public or HOS 1000M fee.`,
      },
      {
        text: `Village 1000M is HK$${nvVillage1000b.monthlyFee} on both a ${nvVillage1000a.contractMonths}-month and a ${nvVillage1000b.contractMonths}-month card. Village 2500M is HK$${nvVillage2500b.monthlyFee} on both terms.`,
      },
    ],
    disclaimer: DISCLAIMER_ZH,
    disclaimerEn: DISCLAIMER_EN,
    faqLead: nvFaqLead,
    faqLeadEn: "The answers below use only the labelled fee, term and housing on the Netvigator cards.",
    faq: nvFaq,
    faqEn: nvFaqEn,
    plans: [
      {
        href: "/plans?cat=broadband&provider=netvigator",
        label: "睇網上行光纖計劃",
        labelEn: "See Netvigator fibre plans",
      },
    ],
    body: nvBody(),
    bodyEn: nvBodyEn(),
  },
  {
    slug: "cmhk-broadband-plans",
    minutes: 14,
    category: "fiber",
    seoTitle: CMHK_GUIDE_TITLE,
    h1: CMHK_VISIBLE_TITLE,
    title: CMHK_VISIBLE_TITLE,
    description: cmhkDescription,
    excerpt: cmhkDescription,
    titleEn: "2027 CMHK broadband: home fibre, village HK$218 and 5G home",
    h1En: "2027 CMHK broadband: home fibre, village HK$218 and 5G home",
    excerptEn: `CMHK home fibre and 5G home are different plans. Public, HOS and private 1000M are labelled HK$${cmhk88.monthlyFee} to HK$${cmhk98.monthlyFee}/month. Village 1000M is HK$${cmhk218.monthlyFee} and HK$${cmhk378.monthlyFee}/month. One 5G home card is 350GB at HK$${cmhk5g88.monthlyFee} for ${cmhk5g88.contractMonths} months. The December 2026 catalogue lists ${cmhkFibre.length} fibre and ${cmhk5g.length} 5G home reference plans. Use the plan card.`,
    descriptionEn: `CMHK home fibre and 5G home are different plans. Public, HOS and private 1000M are labelled HK$${cmhk88.monthlyFee} to HK$${cmhk98.monthlyFee}/month. Village 1000M is HK$${cmhk218.monthlyFee} and HK$${cmhk378.monthlyFee}/month. One 5G home card is 350GB at HK$${cmhk5g88.monthlyFee} for ${cmhk5g88.contractMonths} months. The December 2026 catalogue lists ${cmhkFibre.length} fibre and ${cmhk5g.length} 5G home reference plans. Use the plan card.`,
    published: UPDATED,
    modified: UPDATED,
    plansOnlyCta: true,
    compliance: { updated: UPDATED, position: POSITION_ZH, remuneration: REMUN_ZH },
    complianceEn: { updated: UPDATED, position: POSITION_EN, remuneration: REMUN_EN },
    opening: [
      { text: cmhkOpen },
      {
        text: `據齊Quote 2026年12月目錄統計，站內共收錄 ${cmhkFibre.length} 個中國移動香港家居光纖參考計劃，另有 ${cmhk5g.length} 個 5G 家居參考計劃。括號入面嘅 5G 家居唔係光纖牌面。`,
      },
      {
        text: `公屋、居屋同私樓光纖係同一對 1000M 卡。村屋 1000M 係 HK$${cmhk218.monthlyFee} 同 HK$${cmhk378.monthlyFee}。5G 家居 350GB、${cmhk5g88.contractMonths} 個月牌面 HK$${cmhk5g88.monthlyFee}，寫租借 Wi-Fi 7 同信用卡自動轉賬可豁免按金 HK$1,500。`,
      },
    ],
    openingEn: [
      {
        text: `Public, HOS and private 1000M are labelled HK$${cmhk88.monthlyFee} to HK$${cmhk98.monthlyFee}/month. Village 1000M is HK$${cmhk218.monthlyFee} to HK$${cmhk378.monthlyFee}/month (plus 5G home at HK$${cmhk5gMin} to HK$${cmhk5gMax}/month).`,
      },
      {
        text: `The December 2026 catalogue lists ${cmhkFibre.length} CMHK home-fibre reference plans and ${cmhk5g.length} 5G home reference plans.`,
      },
    ],
    disclaimer: DISCLAIMER_ZH,
    disclaimerEn: DISCLAIMER_EN,
    faqLead: cmhkFaqLead,
    faqLeadEn: "The answers below use only the labelled fee, term and speed on the CMHK cards.",
    faq: cmhkFaq,
    faqEn: cmhkFaqEn,
    plans: [
      {
        href: "/plans?cat=broadband&provider=cmhk",
        label: "睇中國移動香港光纖計劃",
        labelEn: "See CMHK fibre plans",
      },
    ],
    body: cmhkBody(),
    bodyEn: cmhkBodyEn(),
  },
  {
    slug: "hgc-broadband-plans",
    minutes: 15,
    category: "fiber",
    seoTitle: HGC_GUIDE_TITLE,
    h1: HGC_VISIBLE_TITLE,
    title: HGC_VISIBLE_TITLE,
    description: hgcDescription,
    excerpt: hgcDescription,
    titleEn: "2027 HGC monthly fees: private 1000M, new HOS 2000M and village plans",
    h1En: "2027 HGC monthly fees: private 1000M, new HOS 2000M and village plans",
    excerptEn: `HGC home fibre is split by housing type. Public, HOS and private 1000M are labelled ${feeBandEn(hgc1000Urban)}/month. 2000M is a separate band. Village is ${feeBandEn(hgcVillage)}/month. The December 2026 catalogue lists ${hgcPlans.length} reference plans. Use the plan card.`,
    descriptionEn: `HGC home fibre is split by housing type. Public, HOS and private 1000M are labelled ${feeBandEn(hgc1000Urban)}/month. 2000M is a separate band. Village is ${feeBandEn(hgcVillage)}/month. The December 2026 catalogue lists ${hgcPlans.length} reference plans. Use the plan card.`,
    published: UPDATED,
    modified: UPDATED,
    plansOnlyCta: true,
    compliance: { updated: UPDATED, position: POSITION_ZH, remuneration: REMUN_ZH },
    complianceEn: { updated: UPDATED, position: POSITION_EN, remuneration: REMUN_EN },
    opening: [
      { text: hgcOpen },
      {
        text: `據齊Quote 2026年12月目錄統計，站內共收錄 ${hgcPlans.length} 個 HGC 家居光纖參考計劃。括號入面嘅 2000M 係另一個速度。其中牌面 HK$${hgcIntake.monthlyFee} 嗰張 2000M 只限 ${hgcIntakeCount} 個指定新入伙屋苑，同唔使揀地址嘅 1000M HK$${hgc75.monthlyFee} 唔係同一張卡。`,
      },
      {
        text: `私樓 1000M 例子係 HK$${hgc89Private.monthlyFee}、${hgc89Private.contractMonths} 個月。村屋由 HK$${hgcVillageLo.monthlyFee} 至 HK$${hgcVillageHi.monthlyFee}，而且要預繳 HK$300。`,
      },
    ],
    openingEn: [
      {
        text: `Public, HOS and private 1000M are labelled ${feeBandEn(hgc1000Urban)}/month (plus 2000M at ${feeBandEn(hgc2000Urban)}/month). Village is ${feeBandEn(hgcVillage)}/month.`,
      },
      {
        text: `The December 2026 catalogue lists ${hgcPlans.length} HGC home-fibre reference plans. The HK$${hgcIntake.monthlyFee} 2000M card is limited to ${hgcIntakeCount} named new-intake estates.`,
      },
    ],
    disclaimer: DISCLAIMER_ZH,
    disclaimerEn: DISCLAIMER_EN,
    faqLead: hgcFaqLead,
    faqLeadEn: "The answers below use only the labelled fee, term and housing on the HGC cards.",
    faq: hgcFaq,
    faqEn: hgcFaqEn,
    plans: [
      { href: "/plans?cat=broadband&provider=hgc", label: "睇 HGC 光纖計劃", labelEn: "See HGC fibre plans" },
    ],
    body: hgcBody(),
    bodyEn: hgcBodyEn(),
  },
  {
    slug: "icable-broadband-plans",
    minutes: 14,
    category: "fiber",
    seoTitle: ICABLE_GUIDE_TITLE,
    h1: ICABLE_VISIBLE_TITLE,
    title: ICABLE_VISIBLE_TITLE,
    description: icDescription,
    excerpt: icDescription,
    titleEn: "2027 i-CABLE monthly fees: designated-estate HK$58 fibre, private plans and long contracts",
    h1En: "2027 i-CABLE monthly fees: designated-estate HK$58 fibre, private plans and long contracts",
    excerptEn: `i-CABLE home fibre is split by speed and housing. Public, HOS and private 1000M are labelled ${feeBandEn(ic1000)}/month. The designated-estate card is HK$${ic58.monthlyFee} for ${ic58.contractMonths} months and is not for village houses. 200M at HK$${ic200.monthlyFee}/month is outside the 1000M band. The December 2026 catalogue lists ${icablePlans.length} reference plans. Use the plan card.`,
    descriptionEn: `i-CABLE home fibre is split by speed and housing. Public, HOS and private 1000M are labelled ${feeBandEn(ic1000)}/month. The designated-estate card is HK$${ic58.monthlyFee} for ${ic58.contractMonths} months and is not for village houses. 200M at HK$${ic200.monthlyFee}/month is outside the 1000M band. The December 2026 catalogue lists ${icablePlans.length} reference plans. Use the plan card.`,
    published: UPDATED,
    modified: UPDATED,
    plansOnlyCta: true,
    compliance: { updated: UPDATED, position: POSITION_ZH, remuneration: REMUN_ZH },
    complianceEn: { updated: UPDATED, position: POSITION_EN, remuneration: REMUN_EN },
    opening: [
      { text: icOpen },
      {
        text: `據齊Quote 2026年12月目錄統計，站內共收錄 ${icablePlans.length} 個有線寬頻家居光纖參考計劃。HK$${ic200.monthlyFee} 係 200M，唔計入上面嘅 1000M 牌面。村屋冇列出有線寬頻家居光纖卡。`,
      },
      {
        text: `指定屋苑 1000M 牌面 HK$${ic58.monthlyFee}、${ic58.contractMonths} 個月，限制寫不適用村屋。私樓 1000M 另有 ${icPrivate88.contractMonths} 個月牌面 HK$${icPrivate88.monthlyFee}。`,
      },
    ],
    openingEn: [
      {
        text: `Public, HOS and private 1000M are labelled ${feeBandEn(ic1000)}/month (plus a 200M plan at HK$${ic200.monthlyFee}/month and 2000M at ${feeBandEn(ic2000)}/month).`,
      },
      {
        text: `The December 2026 catalogue lists ${icablePlans.length} i-CABLE home-fibre reference plans. HK$${ic200.monthlyFee} is 200M and is outside the 1000M band. No cited card is for village houses.`,
      },
    ],
    disclaimer: DISCLAIMER_ZH,
    disclaimerEn: DISCLAIMER_EN,
    faqLead: icFaqLead,
    faqLeadEn: "The answers below use only the labelled fee, term and housing on the i-CABLE cards.",
    faq: icFaq,
    faqEn: icFaqEn,
    plans: [
      {
        href: "/plans?cat=broadband&provider=icable",
        label: "睇有線寬頻光纖計劃",
        labelEn: "See i-CABLE fibre plans",
      },
    ],
    body: icableBody(),
    bodyEn: icableBodyEn(),
  },
];
