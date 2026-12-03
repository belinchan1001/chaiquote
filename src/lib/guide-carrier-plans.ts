import type { Guide, GuideFlowBlock, GuideLink, GuideMatrix, GuideSection } from "./guides.ts";
import { MESSAGES } from "./messages.ts";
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

export function carrierBroadbandReferencePlans(providerId: "hkbn" | "netvigator"): Plan[] {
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

function faceSpan(plans: Plan[], housing: Housing, label: string): string {
  const fees = plans
    .filter((plan) => plan.housing === "all" || plan.housing.includes(housing))
    .map((plan) => plan.monthlyFee);
  return `${label}HK$${Math.min(...fees)}至${Math.max(...fees)}`;
}

function catalogueSentence(plans: Plan[], carrier: string): string {
  const spans = (["public", "hos", "private", "village"] as const)
    .map((housing) => faceSpan(plans, housing, HOUSING_ZH[housing]))
    .join("、");
  return `據齊Quote 2026年12月目錄統計，站內共收錄${plans.length}個${carrier}家居光纖參考計劃：${spans}。`;
}

function catalogueSentenceEn(plans: Plan[], carrier: string): string {
  const spans = (["public", "hos", "private", "village"] as const)
    .map((housing) => {
      const fees = plans
        .filter((plan) => plan.housing === "all" || plan.housing.includes(housing))
        .map((plan) => plan.monthlyFee);
      return `${HOUSING_EN[housing]} HK$${Math.min(...fees)}–${Math.max(...fees)}`;
    })
    .join(", ");
  return `ChaiQuote’s December 2026 catalogue lists ${plans.length} ${carrier} home-fibre reference plans: ${spans}.`;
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

function filterJumps(provider: "hkbn" | "netvigator", english: boolean): GuideLink[] {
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

const hkbnPlans = carrierBroadbandReferencePlans("hkbn");
const nvPlans = carrierBroadbandReferencePlans("netvigator");
const hkbnListed = filterPlans({ cat: "broadband", provider: "hkbn" }).length;
const nvListed = filterPlans({ cat: "broadband", provider: "netvigator" }).length;
const nvStaff = PLANS.filter(
  (plan) => plan.providerId === "netvigator" && plan.category === "broadband" && plan.staffOffer && !plan.unpublished,
).length;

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
const zeroFlash = must("hkbn-ftth-1000-24m-0-flash");
const flash63 = must("hkbn-ftth-1000-36m-63-flash");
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

const hkbnCount = hkbnPlans.length;
const nvCount = nvPlans.length;
const hkbnOpen = catalogueSentence(hkbnPlans, "香港寬頻");
const nvOpen = catalogueSentence(nvPlans, "網上行");

const DISCLAIMER_ZH =
  "以上只供參考，唔係排名。實際覆蓋、安裝期、月費、合約同路由器條款，一律以電訊商確認為準。";
const DISCLAIMER_EN =
  "For reference only. This is not a ranking. The carrier confirms coverage, install timing, fees, the contract and router terms.";

const hkbnDescription = `香港寬頻家居光纖要分公屋、居屋、私樓同村屋。2026年12月目錄收錄 ${hkbnCount} 個參考計劃，牌面月費因速度、合約同係咪指定屋苑而不同。限時快閃牌面 HK$${flash36.monthlyFee} 要喺 2026-12-15 前成功登記。以計劃卡為準。`;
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
          text: `公開格價頁唔揀屋苑時篩到 ${hkbnListed} 個。其餘 ${hkbnCount - hkbnListed} 個要指定屋苑或新入伙先顯示，但仍係上面 ${hkbnCount} 個入面。公居屋要分開撳公屋同居屋，因為篩選一次只揀一個樓類。`,
        },
      ],
      {
        matrix: overview(
          hkbnPlans,
          `香港寬頻家居光纖參考計劃（2026年12月目錄，共 ${hkbnCount} 張，牌面月費）`,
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
        text: `兩張卡都係牌面 HK$${flash36.monthlyFee}。36 個月實付 ${paidMonths(flash36)} 個月，24 個月實付 ${paidMonths(flash24)} 個月。未四捨五入都係 ${rawAverage(flash36)}，目錄平均月費（一位小數）都係 ${formatFee(averageFee(flash36))}。預繳回贈冇計入呢個平均數，因為卡上冇填回贈金額。`,
      },
      { kind: "formula", text: `HK$${flash36.monthlyFee} × ${paidMonths(flash36)} ÷ ${flash36.contractMonths}` },
      { kind: "formula", text: `HK$${flash24.monthlyFee} × ${paidMonths(flash24)} ÷ ${flash24.contractMonths}` },
      {
        kind: "p",
        text: `公屋同居屋牌面最低嘅 HK$${zeroFlash.monthlyFee} 係 ${link(zeroFlash)}，24 個月，只限指定屋苑，適用公屋同居屋，送 myTV SUPER 智能電視版 12 個月，限制欄寫不須預繳 HK$780。私樓牌面最低嘅 HK$${flash63.monthlyFee} 係 ${link(flash63)}，適用公屋、居屋同私樓，同樣只限指定屋苑。呢張卡禮遇寫「${flash63.perks[0] ?? ""}」，但用來計平均月費嘅豁免月數係 ${flash63.freeMonths}，所以本頁唔另計一個平均數。兩張都唔係一般登記嘅 HK$${flash36.monthlyFee} 快閃。`,
      },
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
        text: `呢個跨度只係下面呢幾張卡嘅牌面，唔係成個目錄嘅最低同最高。目錄仲有 HK$${zeroFlash.monthlyFee}、HK$${intake75.monthlyFee}、HK$${flash36.monthlyFee}、HK$${village229.monthlyFee} 同 10000M 嘅 HK$998。`,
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
        text: `${link(flash36)} 嘅預繳欄寫「${flash36.prepaid ?? ""}」。HK$50 乘 4 個月等於預繳 HK$200，呢筆預繳回贈淨額係 HK$0。目錄平均月費只減卡上嘅回贈金額；呢張卡冇填回贈金額，所以 ${formatFee(averageFee(flash36))} 冇再減呢 HK$200。`,
      },
      { kind: "formula", text: "HK$50 × 4 = HK$200" },
      {
        kind: "p",
        text: `${link(dual98)} 同 ${link(flash63)} 嘅限制欄寫「本計劃為自動續約」。寫有呢句先當會自動續；冇寫就唔好套落其他卡。${link(zeroFlash)} 嘅限制欄冇寫自動續約。續約價以電訊商確認為準。`,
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
          text: `HKBN has ${hkbnCount} home-fibre reference plans in this catalogue. The table lists the labelled fee, term and housing on each card.`,
        },
        {
          kind: "p",
          text: `The public filter with no estate selected shows ${hkbnListed}. The other ${hkbnCount - hkbnListed} appear only for a named estate or new-intake list.`,
        },
      ],
      {
        matrix: overviewEn(
          hkbnPlans,
          `HKBN home-fibre reference plans (December 2026 catalogue, ${hkbnCount} cards, labelled fees)`,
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
        text: `Unrounded, both quotients are ${rawAverage(flash36)}. The catalogue average, rounded to one decimal, is ${formatFee(averageFee(flash36))} for both. The prepaid rebate is not inside that average.`,
      },
      { kind: "formula", text: `HK$${flash36.monthlyFee} × ${paidMonths(flash36)} ÷ ${flash36.contractMonths}` },
      { kind: "formula", text: `HK$${flash24.monthlyFee} × ${paidMonths(flash24)} ÷ ${flash24.contractMonths}` },
      {
        kind: "p",
        text: `${cardLineEn(zeroFlash)} is a named-estate card, not the general HK$${flash36.monthlyFee} registration price. ${cardLineEn(flash63)} has a perk that says three months are waived, while the waived-month field is ${flash63.freeMonths}, so this page does not invent an average for it.`,
      },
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
        text: `The prepaid line on the HK$${flash36.monthlyFee} flash card says: ${flash36.prepaid ?? ""}. HK$50 times 4 equals the HK$200 prepaid, so the net of that line is HK$0. The catalogue average does not subtract it again.`,
      },
      { kind: "formula", text: "HK$50 × 4 = HK$200" },
      {
        kind: "p",
        text: `${link(dual98)} and ${link(flash63)} say 「本計劃為自動續約」 in their limits. Only a card whose limits contain that sentence should be read that way. The named-estate HK$${zeroFlash.monthlyFee} card does not use that sentence. The renewal fee is whatever the carrier charges then.`,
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
          text: `呢 ${nvCount} 個都喺公開格價頁，唔揀屋苑時篩到 ${nvListed} 個。目錄另有 ${nvStaff} 張員工優惠家居光纖卡，唔計入呢 ${nvCount} 個，亦唔喺公開格價頁顯示。公開參考計劃入面冇新入伙卡；撳「新入伙」會去現有篩選。`,
        },
      ],
      {
        matrix: overview(
          nvPlans,
          `網上行家居光纖參考計劃（2026年12月目錄，共 ${nvCount} 張，牌面月費）`,
          "牌面月費以卡為準。網址編號入面嘅數字如果同牌面唔同，用牌面月費。",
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
      { kind: "formula", text: `HK$${nv108.monthlyFee} × ${nv108.contractMonths} ÷ ${nv108.contractMonths}` },
      {
        kind: "p",
        text: `同牌面 HK$${nvPublic108.monthlyFee} 仲有兩張，唔好同 Wi-Fi 7 嗰張混埋。${cardLine(nvPublic108)} 路由器係 Linksys EA9350 Wi-Fi 6，禮遇寫豁免搬遷費，適用公屋同居屋。${cardLine(nvPrivate108)} 同樣係 EA9350 同豁免搬遷費，只適用私樓。呢張卡網址編號寫住 118，牌面月費係 HK$${nvPrivate108.monthlyFee}。`,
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
        text: `${link(nv2500Public)} 適用公屋同居屋，禮遇有 12 個月 HBO Max、Wi-Fi 7 路由器、家居固網電話、搬遷費津貼 HK$1,000，同 Now TV 體驗組合或國際新聞組合。${link(nv2500Private)} 只適用私樓，牌面 HK$${nv2500Private.monthlyFee}，禮遇寫包 Wi-Fi 7 二合一路由器、12 個月 HBO Max、Now TV 頻道同豁免搬遷費。網址編號寫住 176，唔好用 176 當月費。卡未列二合一嘅型號或埠速。`,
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
      { kind: "formula", text: `HK$${nvVillage1000a.monthlyFee} × ${nvVillage1000a.contractMonths}` },
      { kind: "formula", text: `HK$${nvVillage1000b.monthlyFee} × ${nvVillage1000b.contractMonths}` },
      { kind: "formula", text: `HK$${nvVillage2500a.monthlyFee} × ${nvVillage2500a.contractMonths}` },
      { kind: "formula", text: `HK$${nvVillage2500b.monthlyFee} × ${nvVillage2500b.contractMonths}` },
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
          text: `All ${nvListed} appear on the public filter. Another ${nvStaff} staff-offer home-fibre cards are not in this ${nvCount} and are not on the public filter. The public set has no new-intake card.`,
        },
      ],
      {
        matrix: overviewEn(
          nvPlans,
          `Netvigator home-fibre reference plans (December 2026 catalogue, ${nvCount} cards, labelled fees)`,
          "Use the labelled fee. If the URL id contains a different number, the labelled fee is the one to cite.",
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
      { kind: "formula", text: `HK$${nv108.monthlyFee} × ${nv108.contractMonths} ÷ ${nv108.contractMonths}` },
      {
        kind: "p",
        text: `${cardLineEn(nvPublic108)} uses a Linksys EA9350 Wi-Fi 6 router and says the relocation fee is waived. ${cardLineEn(nvPrivate108)} is the same router and waiver, private buildings only. Its URL id contains 118; the labelled fee is HK$${nvPrivate108.monthlyFee}.`,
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
        text: `${link(nv2500Private)} includes a Wi-Fi 7 2-in-1 router, 12 months of HBO Max and a Now TV channel, and waives the relocation fee. The URL id contains 176; the labelled fee is HK$${nv2500Private.monthlyFee}. The card does not name a model or a port speed. ${cardLineEn(nv10000)} is the top of the public, HOS and private face range, with a first-install fee of HK$480.`,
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
      { kind: "formula", text: `HK$${nvVillage1000a.monthlyFee} × ${nvVillage1000a.contractMonths}` },
      { kind: "formula", text: `HK$${nvVillage2500b.monthlyFee} × ${nvVillage2500b.contractMonths}` },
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
    a: "卡寫須預繳 HK$200，服務開始計起第 1 至第 4 個月每月回贈 HK$50。HK$50 × 4 等於 HK$200，呢筆預繳回贈淨額係 HK$0。目錄平均月費冇再減呢筆。",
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
    a: `常規卡「${dual98.name}」牌面 HK$${dual98.monthlyFee}、${dual98.contractMonths} 個月，同指定屋苑卡「${flash63.name}」牌面 HK$${flash63.monthlyFee}，限制欄寫本計劃為自動續約。寫有呢句先當會自動續；冇寫就唔好套落其他卡。指定屋苑 HK$${zeroFlash.monthlyFee}、${zeroFlash.contractMonths} 個月嗰張卡嘅限制欄冇寫自動續約。完約後月費以電訊商當時條款為準。`,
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
    a: "The card says prepay HK$200, then receive HK$50 back in each of the first four months. HK$50 × 4 equals HK$200, so the net of that line is HK$0. The catalogue average does not subtract it again.",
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
    a: `The regular card “${dual98.name}”, labelled HK$${dual98.monthlyFee} for ${dual98.contractMonths} months, and the named-estate card “${flash63.name}”, labelled HK$${flash63.monthlyFee}, say the plan auto-renews. Only a card whose limits contain that sentence should be read that way. The named-estate HK$${zeroFlash.monthlyFee} card does not. The renewal fee is whatever the carrier charges then.`,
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
    a: `牌面 HK$${nv2500Private.monthlyFee}、${nv2500Private.contractMonths} 個月嗰張卡寫包 Wi-Fi 7 二合一路由器，同時寫 12 個月 HBO Max 同 Now TV 頻道。卡未列路由器型號或埠速。呢張卡嘅網址編號含 176，牌面月費係 HK$${nv2500Private.monthlyFee}。`,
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
    a: `The card labelled HK$${nv2500Private.monthlyFee} for ${nv2500Private.contractMonths} months says it includes a Wi-Fi 7 2-in-1 router, 12 months of HBO Max and a Now TV channel. It does not name a router model or a port speed. The URL id contains 176; the labelled fee is HK$${nv2500Private.monthlyFee}.`,
  },
  {
    q: "What has to be checked before a Netvigator village install?",
    a: "Village cards apply to specified village houses and tong lau, and coverage has to be checked against the exact address. Public, HOS and private plans do not apply. Coverage at the village entrance does not mean the fibre can be routed into the house. The carrier confirms that route.",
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
    excerptEn: `HKBN home fibre is split by public housing, HOS, private buildings and village houses. The December 2026 catalogue lists ${hkbnCount} reference plans. The HK$${flash36.monthlyFee} flash price requires successful registration by 15 December 2026. Use the plan card.`,
    descriptionEn: `HKBN home fibre is split by public housing, HOS, private buildings and village houses. The December 2026 catalogue lists ${hkbnCount} reference plans. The HK$${flash36.monthlyFee} flash price requires successful registration by 15 December 2026. Use the plan card.`,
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
      { text: hkbnOpen },
      {
        text: `上面係各樓類全部家居光纖卡由最低一張計到最高一張，速度由 1000M 去到 10000M，唔係 1000M 單一價。公屋同居屋嘅 HK$${zeroFlash.monthlyFee}、私樓嘅 HK$${flash63.monthlyFee}，都係指定屋苑卡。公開格價頁唔揀屋苑時篩到 ${hkbnListed} 個；其餘 ${hkbnCount - hkbnListed} 個要指定屋苑或新入伙先顯示。`,
      },
      {
        text: `限時快閃兩張牌面 HK$${flash36.monthlyFee} 嘅 1000M 卡，要喺 2026-09-22 至 2026-12-15 成功登記。36 個月豁免 ${flash36.freeMonths} 個月，24 個月豁免 ${flash24.freeMonths} 個月，目錄平均月費都係 ${formatFee(averageFee(flash36))}。36 個月卡附 BE220；24 個月卡禮遇未寫路由器型號，合約較短。`,
      },
      {
        text: `指定新入伙有 HK$${intake75.monthlyFee} 雙 1000M、HK$${intake99.monthlyFee} 連 OTT、HK$${intake149a.monthlyFee} 2500M，可延遲生效最長 365 日。常規同娛樂組合例子牌面由 HK$${regular109.monthlyFee} 至 HK$${entertain178.monthlyFee}。特選村屋 2000M 牌面 HK$${village229.monthlyFee}、${village229.contractMonths} 個月。多張卡預繳 HK$200，首 4 個月每月回贈 HK$50。`,
      },
    ],
    openingEn: [
      { text: catalogueSentenceEn(hkbnPlans, "HKBN") },
      {
        text: `Those spans mix speeds from 1000M to 10000M. HK$${zeroFlash.monthlyFee} on public housing and HOS, and HK$${flash63.monthlyFee} on private buildings, are named-estate cards. The public filter with no estate shows ${hkbnListed}; the other ${hkbnCount - hkbnListed} need a named estate or the new-intake list.`,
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
        text: `上面係各樓類全部家居光纖卡由最低一張計到最高一張，速度由 1000M 去到 10000M。HK$${nv108.monthlyFee} 係 1000M 連電話及 Wi-Fi 7 嗰張卡嘅牌面，HK$${nv10000.monthlyFee} 係 10000M 卡，唔係 1000M 單一價。`,
      },
      {
        text: `公屋、居屋同私樓 1000M 連家居電話同 Wi-Fi 7，牌面 HK$${nv108.monthlyFee}、${nv108.contractMonths} 個月。村屋 1000M 兩張卡都係 HK$${nvVillage1000b.monthlyFee}，分 ${nvVillage1000a.contractMonths} 個月同 ${nvVillage1000b.contractMonths} 個月。村屋 2500M 兩張卡都係 HK$${nvVillage2500b.monthlyFee}，同樣分 24 個月同 36 個月。`,
      },
      {
        text: "部分卡寫搬遷費津貼 HK$1,000，部分卡寫豁免搬遷費。部分卡可先安裝、最長 365 日後先啟動。轉台仍然要新線測好先停舊線。",
      },
    ],
    openingEn: [
      { text: catalogueSentenceEn(nvPlans, "Netvigator") },
      {
        text: `The spans mix 1000M through 10000M. HK$${nv108.monthlyFee} is the 1000M phone and Wi-Fi 7 card. HK$${nv10000.monthlyFee} is the 10000M card.`,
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
];
