import type { Inquiry } from "./desk.ts";
import { GUIDE_ARTICLES } from "./guide-articles.ts";
import { GUIDE_2027 } from "./guide-2027.ts";
import { DISTRICT_GUIDES } from "./district-guides.ts";
import { VILLAGE_SPECIFIED_ADDRESS_CITE, linkCmhkVillageAmounts } from "./site.ts";
import { salesQuoteMessage } from "./whatsapp.ts";

export type GuideFlowBlock =
  | { kind: "p"; text: string }
  | { kind: "h3"; text: string }
  | { kind: "ul"; items: string[] }
  | { kind: "ol"; items: string[] }
  /** Formula reflow. `text` is the formula; lines join back to that string. */
  | { kind: "formula"; text: string }
  /** Worked-example clauses. `items` join back to the sentence. */
  | { kind: "rows"; items: string[] };

export type GuideSection = {
  heading: string;
  paragraphs: string[];
  /** Richer body (subheads and lists). When set, the article page renders this instead of `paragraphs`. */
  flow?: GuideFlowBlock[];
  table?: GuideTable;
  /** Multi-column HTML table. Used when a two-column card list is not enough to extract. */
  matrix?: GuideMatrix;
  /** Pre-filter links rendered immediately after this section's table. */
  jumps?: GuideLink[];
};
export type GuideCategory = "fiber" | "home5g" | "mobile" | "business";

export type GuideCta = {
  lead: string;
  leadEn: string;
  button: string;
  buttonEn: string;
  waText: string;
  waTextEn: string;
};

export type GuideLink = { href: string; label: string; labelEn?: string };

/** One citable line under the H1. `caveat` stays in that same line, in quieter type. */
export type GuideOpeningLine = {
  text: string;
  caveat?: string;
};

/** Top-of-page compliance bar. One place for the update date, independence, sales note, and remuneration. */
export type GuideCompliance = {
  updated: string;
  position: string;
  sales?: string;
  remuneration: string;
};

/** Scannable answer placed above the long article: short lead, cite sentence, housing-fee table. */
export type GuideAnswer = {
  lead: string[];
  cite: string;
  /** Prose after the cite and before the table, when the cite must stay the first body paragraph. */
  afterCite?: string[];
  table: {
    caption: string;
    headers: readonly string[];
    rows: readonly (readonly string[])[];
    notes?: string[];
  };
};

export type GuideFaq = { q: string; a: string };

export type GuideTableRow = { label: string; value: string; href: string };

export type GuideTable = {
  caption: string;
  headers: [string, string];
  rows: GuideTableRow[];
};

export type GuideMatrix = {
  caption: string;
  headers: string[];
  rows: string[][];
  notes?: string[];
  /** Keep Chinese words intact and scroll, even when the column count would not. */
  keepWords?: boolean;
};

export type Guide = {
  slug: string;
  minutes: number;
  category: GuideCategory;
  seoTitle: string;
  h1: string;
  description: string;
  title: string;
  excerpt: string;
  /** Short citable lines under the H1. Not shown on guide cards. */
  opening?: GuideOpeningLine[];
  body: GuideSection[];
  titleEn: string;
  excerptEn: string;
  h1En?: string;
  descriptionEn?: string;
  bodyEn: GuideSection[];
  related?: string[];
  plans?: GuideLink[];
  estates?: GuideLink[];
  inquiry?: Partial<Inquiry>;
  cta?: GuideCta;
  faq?: GuideFaq[];
  faqEn?: GuideFaq[];
  published?: string;
  modified?: string;
  /** Cite + fee table rendered before the TOC and the long body. */
  answer?: GuideAnswer;
  answerEn?: GuideAnswer;
  /** English article opening. Chinese stays on `opening`. */
  openingEn?: GuideOpeningLine[];
  /** Top compliance bar. Remuneration stays here, not in the body. */
  compliance?: GuideCompliance;
  complianceEn?: GuideCompliance;
  /** First sentence under the FAQ heading. */
  faqLead?: string;
  faqLeadEn?: string;
  /** One closing note. Not repeated through the body. */
  disclaimer?: string;
  disclaimerEn?: string;
  /** End card is a single plan button. No WhatsApp button beside it. */
  plansOnlyCta?: boolean;
  /** Show this many estate chips, then a link to /estates. Skips the full estate crawl. */
  estateChipLimit?: number;
};

export const CORE_GUIDES: Guide[] = [
  {
    slug: "port-in",
    minutes: 4,
    category: "mobile",
    seoTitle: "攜號轉台點樣做｜齊Quote",
    h1: "攜號轉台點樣做，先唔會斷線",
    description: "留舊號碼轉去新電訊商：行政費、幾時生效，同寬頻轉台有咩分別。實際以電訊商確認為準。",
    title: "攜號轉台點樣做，先唔會斷線",
    excerpt: "留舊號碼轉去新電訊商：行政費、幾時生效，同寬頻轉台有咩分別。",
    opening: [
      { text: "留舊號碼轉去新電訊商：行政費、幾時生效，同寬頻轉台有咩分別。" },
      { text: "攜號轉台係手機留舊號碼轉去新電訊商，唔係 5G 家居寬頻，亦唔係寬頻轉台。" },
      { text: "邊間適合要睇生效日、行政費同舊約條款，唔可以只憑牌面月費斷定；實際以電訊商確認為準。" },
    ],
    titleEn: "How to port your number without losing service",
    excerptEn: "Keep your number when you switch. Admin fees, when it takes effect, and how broadband switching is different.",
    published: "2026-09-05",
    modified: "2026-11-24",
    body: [
      {
        heading: "手機：先申請、後停舊台",
        paragraphs: [
          "帶身分證明同舊台月結單，向新台申請攜號轉台。新 SIM 未生效前，舊卡仍然用得。",
          "一般 1 至 2 個工作天。生效嗰下舊台就停，所以唔好提早自己取消舊合約——未約滿可能要俾提早終止費。",
        ],
      },
      {
        heading: "隧道費同行政費",
        paragraphs: [
          "市場上轉台成日豁免行政費／隧道費。齊Quote 會標有轉台優惠嘅計劃，實際以申請時確認為準。",
        ],
      },
      {
        heading: "寬頻轉台",
        paragraphs: [
          "寬頻唔能夠「攜號」過台，而係新台上門安裝。先約安裝日，新線測好先取消舊台，避免屋企無網。",
          "部分供應商合約期內包一次免費搬遷；如果就嚟搬家，先問清楚再簽約。",
        ],
      },
    ],
    bodyEn: [
      {
        heading: "Mobile: apply first, then stop the old plan",
        paragraphs: [
          "Bring ID and a recent bill from your current carrier and apply for number porting with the new one. The old SIM still works until the new SIM is active.",
          "It usually takes 1–2 working days. The old plan stops the moment porting completes, so do not cancel early — you may pay an early-termination fee.",
        ],
      },
      {
        heading: "Admin and tunnel fees",
        paragraphs: [
          "Port-in offers often waive admin / tunnel fees. ChaiQuote flags those plans; the actual waiver is confirmed at application.",
        ],
      },
      {
        heading: "Switching broadband",
        paragraphs: [
          "Broadband cannot “port a number”. A technician installs the new line. Book the install, test the new line, then cancel the old one so you are not left without internet.",
          "Some contracts include one free relocation. If you are moving soon, ask before you sign.",
        ],
      },
    ],
    faq: [
      {
        q: "攜號轉台點樣比較，先唔會斷線？",
        a: "向新台申請攜號轉台，新 SIM 未生效前，舊卡仍然用得；唔好提早自己取消舊約。行政費是否豁免，以申請時電訊商確認為準。呢頁講手機攜號，唔係 5G 家居寬頻，亦唔係寬頻轉台。",
      },
    ],
    related: ["mobile", "gba-mobile", "switch-broadband"],
    plans: [{ href: "/plans?cat=mobile", label: "去手機格價" }],
    estates: [
      { href: "/estates", label: "屋苑目錄" },
      { href: "/guides/mobile", label: "手機月費攻略" },
    ],
  },
  {
    slug: "fiber-vs-5g",
    minutes: 7,
    category: "fiber",
    seoTitle: "5G家居定光纖｜幾時先值得拉線｜齊Quote",
    h1: "5G家居定光纖",
    description: "可以拉光纖就優先光纖。拉唔到、租樓或者村屋未有線，先睇 5G 家居。村屋光纖唔等於私樓價。",
    title: "5G家居定光纖",
    excerpt: "可以拉光纖就優先光纖。拉唔到或者村屋未有線，先睇 5G 家居。",
    titleEn: "5G home or fibre: when a line is worth pulling",
    excerptEn: "Pull fibre if you can. Use 5G home when you cannot, or while waiting.",
    descriptionEn:
      "Choose fibre when a line can be pulled. Use 5G home for rentals, waits, and village houses with no fibre. Village fibre is not a private-estate price.",
    h1En: "5G home or fibre",
    published: "2026-09-05",
    modified: "2026-11-14",
    body: [
      {
        heading: "點揀",
        paragraphs: [
          "可以拉光纖就優先光纖。拉唔到或者村屋未有線，先睇 5G 家居。租約短都係同一個次序。村屋要另外對 [村屋光纖](/guides/village)，唔好用私樓月費去估。",
        ],
        matrix: {
          caption: "光纖入屋同 5G 家居對照。月費係 2026-11-05 站內入門參考，以電訊商確認為準。",
          headers: ["項目", "光纖入屋", "5G 家居寬頻"],
          rows: [
            ["點樣裝", "穿牆拉線、預約師傅；舊樓／業主唔同意可能裝唔到", "路由器插電即用"],
            ["速度體感", "常見由 1000M 起；延遲低，啱上傳／多路 4K／開會", "站內例標示約 100M–1000M，視訊號、裝置、擺位"],
            ["用量", "跟該光纖合約條款", "多數有高速數據上限；用完降速／降優先權"],
            [
              "站內入門例（2026-11-05）",
              "例子 [HK$58／月](/plans/icable-ftth-1000-48m-58)（指定屋苑 1000M／48 個月）",
              "例子 [HK$88／月](/plans/cmhk-home5g-350-48-88)（350GB／48 個月，租借 Wi-Fi 7）",
            ],
            ["適合", "長住、要穩、要上傳", "租樓、等光纖、未有線、即日上網"],
            [
              "村屋",
              `分開計劃。${linkCmhkVillageAmounts(VILLAGE_SPECIFIED_ADDRESS_CITE)}唔等於公屋價`,
              "可作未有光纖時選項；繁忙時間可能慢",
            ],
            [
              "查計劃",
              "[指定屋苑 1000M](/plans/icable-ftth-1000-48m-58) 同 [光纖格價](/plans?cat=broadband)",
              "[5G 家居 350GB](/plans/cmhk-home5g-350-48-88) 同 [5G 家居格價](/plans?cat=home5g)",
            ],
          ],
        },
      },
      {
        heading: "光纖入屋",
        paragraphs: [
          "用光纖入屋，速度由 1000M 起跳，延遲低，啱雲端備份、幾路 4K、在家開會。",
          "要穿牆拉線同預約師傅，舊樓或者業主唔同意可能裝唔到。",
        ],
      },
      {
        heading: "5G 家居寬頻",
        paragraphs: [
          "路由器插電就用，啱村屋、租樓、等光纖期間嘅後備。",
          "多數計劃有高速數據上限，之後會降速或者降低優先權；附近人多，繁忙時間會慢啲。",
        ],
      },
      {
        heading: "一個簡單法則",
        paragraphs: [
          "可以拉光纖就優先光纖。拉唔到、要即日上網，先睇 5G 家居。預算夠可以兩條線：光纖主用、5G 後備。",
        ],
      },
      {
        heading: "適用情境",
        paragraphs: [
          "長住、要穩、要上傳：優先光纖。租樓、等安裝、未有光纖：先睇 5G 家居。村屋兩條路都可能要問，唔好假設一定有線。",
          "要即日上網或者業主唔批准拉線，5G 家居先有機會；但繁忙時間同室內擺位都會影響，唔好當固定光纖。",
        ],
      },
      {
        heading: "數據上限",
        paragraphs: [
          "5G 家居好多時有高速數據用量，用完會降速或降低優先權。光纖入屋通常按該計劃條款提供本地用量，細節以合約為準。",
          "站內例：[5G 家居 350GB（48 個月，租借 Wi-Fi 7）](/plans/cmhk-home5g-350-48-88) 標示高速數據 350GB，用完跟該計劃公平使用條款。",
        ],
      },
      {
        heading: "村屋／未有光纖",
        paragraphs: [
          "村屋光纖唔等於公屋價，亦唔等於一定拉到。現場環境、村路、入線都要電訊商確認。可以同 5G 家居一齊比較，需要就約視察。見 [村屋光纖](/guides/village)、[實地視察同測 5G](/guides/village-onsite)。",
          "實際覆蓋、安裝期同月費以電訊商確認為準。",
        ],
      },
    ],
    bodyEn: [
      {
        heading: "How to choose",
        paragraphs: [
          "Pull fibre if you can. If you cannot, or a village house has no line yet, look at 5G home. A short rental uses the same order. Village fibre is a separate page: [village fibre](/guides/village). Do not reuse a private-estate fee.",
        ],
        matrix: {
          caption: "Fibre and 5G home compared. Fees are on-site entry references as of 2026-11-05. The carrier confirms.",
          headers: ["Item", "Fibre to the home", "5G home broadband"],
          rows: [
            ["How it is installed", "A technician runs a line through the wall. An older building or a landlord can block it.", "Plug in a router."],
            ["How speed feels", "Often from 1000M, with low latency. Suits uploads, several 4K streams and calls.", "Listed examples are about 100M–1000M, depending on signal, devices and placement."],
            ["Usage", "Follows that fibre contract.", "Most plans cap high-speed data, then slow down or lose priority."],
            [
              "On-site entry example (2026-11-05)",
              "Example: [HK$58/month](/plans/icable-ftth-1000-48m-58) (designated-estate 1000M, 48 months)",
              "Example: [HK$88/month](/plans/cmhk-home5g-350-48-88) (350GB, 48 months, Wi-Fi 7 rental)",
            ],
            ["Fits", "Long stay, stability, uploads", "Renting, waiting for fibre, no line yet, internet today"],
            [
              "Village house",
              "Separate plans. Village houses from a specified-address promo of [HK$218/month](/plans/cmhk-ftth-1000-village-24m-218) (CMHK village 1000M, 24 months, installation waived from HK$680) are not that price at every village house; the list price in the same series is [HK$378](/plans/cmhk-ftth-1000-village-24m-378). Not a public-housing price.",
              "An option where fibre is not in. Busy hours can be slower.",
            ],
            [
              "See plans",
              "[Designated-estate 1000M](/plans/icable-ftth-1000-48m-58) and [fibre compare](/plans?cat=broadband)",
              "[5G home 350GB](/plans/cmhk-home5g-350-48-88) and [5G home compare](/plans?cat=home5g)",
            ],
          ],
        },
      },
      {
        heading: "Fibre to the home",
        paragraphs: [
          "FTTH starts from 1000M with low latency. It suits cloud backup, several 4K streams and video calls from home.",
          "A technician has to run a line through walls. Older buildings or a landlord who says no can block install.",
        ],
      },
      {
        heading: "5G home broadband",
        paragraphs: [
          "Plug in a router. Useful for village houses, rentals, and as a backup while you wait for fibre.",
          "Most plans have a high-speed data cap, then slow down or deprioritise. Busy cells nearby can be slower at peak hours.",
        ],
      },
      {
        heading: "A simple rule",
        paragraphs: [
          "If fibre can be installed, pick fibre. If it cannot, or you need internet today, look at 5G home. If budget allows, use fibre as primary and 5G as backup.",
        ],
      },
      {
        heading: "When to use which",
        paragraphs: [
          "Long-term home, need stability and upload: fibre first. Renting, waiting for install, or no fibre yet: look at 5G home. Village houses may need both checked — do not assume a line exists.",
          "If you need internet today or the landlord will not allow cabling, 5G home is the option that can work the same day. Peak hours and indoor placement still matter; do not treat it as fixed fibre.",
        ],
      },
      {
        heading: "Data caps",
        paragraphs: [
          "5G home often has a high-speed data cap, then slows down or is deprioritised. Fibre to the home usually follows that plan’s local-usage terms. Details are in the contract.",
          "On-site example: [5G home 350GB (48 months, Wi-Fi 7 rental)](/plans/cmhk-home5g-350-48-88) lists 350GB of high-speed data, then follows that plan’s fair-use terms.",
        ],
      },
      {
        heading: "Village houses / no fibre yet",
        paragraphs: [
          "Village fibre is not a public-housing fee, and it is not guaranteed. The site, village roads and the pull path have to be confirmed by the carrier. Compare 5G home at the same time, and book a visit if needed. See [village broadband](/guides/village) and [on-site check and 5G test](/guides/village-onsite).",
          "Coverage, install dates and fees are confirmed by the carrier.",
        ],
      },
    ],
    related: ["fiber", "home5g", "village"],
    faq: [
      {
        q: "香港應該揀光纖定 5G 家居？",
        a: "可以拉光纖就優先光纖。拉唔到或者村屋未有線，先睇 5G 家居。村屋要另外對 [村屋光纖](/guides/village)，唔好用公屋或私樓價去估。",
      },
      {
        q: "光纖同 5G 家居站內入門參考大約幾錢？",
        a: "2026-11-05 站內有一條有線指定屋苑例子 [HK$58／月](/plans/icable-ftth-1000-48m-58)（1000M／48 個月）；5G 家居有一條例子 [HK$88／月](/plans/cmhk-home5g-350-48-88)（350GB／48 個月，租借 Wi-Fi 7）。僅供參考，以電訊商確認為準。",
      },
      {
        q: "村屋一定有光纖嗎？",
        a: `唔一定。${linkCmhkVillageAmounts(VILLAGE_SPECIFIED_ADDRESS_CITE)}要核對門牌，唔等於公屋價。未有光纖可以比較 5G 家居。實際覆蓋以電訊商確認為準。`,
      },
    ],
    faqEn: [
      {
        q: "Should I choose fibre or 5G home in Hong Kong?",
        a: "Pull fibre if you can. If you cannot, or the village house has no line yet, look at 5G home. Compare village fibre separately. Do not reuse a public-housing or private-estate fee.",
      },
      {
        q: "What are the on-site entry references for fibre and 5G home?",
        a: "On 2026-11-05 the on-site references are about HK$58/month for fibre (designated-estate 1000M, 48 months) and about HK$88/month for 5G home (350GB, 48 months, Wi-Fi 7 rental). For reference only; the carrier confirms.",
      },
      {
        q: "Does every village house have fibre?",
        a: "Not necessarily. Coverage has to be checked against the address. Village houses from a specified-address promo of HK$218/month (CMHK village 1000M, 24 months, installation waived from HK$680) are not that price at every village house; the list price in the same series is HK$378. That is not a public-housing price. Where there is no fibre, compare 5G home. The carrier confirms coverage.",
      },
    ],
    plans: [
      { href: "/plans?cat=broadband", label: "去光纖格價" },
      { href: "/plans?cat=home5g", label: "去 5G 家居格價" },
    ],
    estates: [
      { href: "/estates", label: "屋苑目錄" },
      { href: "/guides/village", label: "村屋點算" },
    ],
  },
  {
    slug: "village",
    minutes: 8,
    category: "fiber",
    seoTitle: "村屋光纖點算｜邊間有、參考月費｜齊Quote",
    h1: "村屋光纖點算：邊間有、幾多錢",
    description:
      "村屋有指定地址優惠 HK$218／月（中國移動香港村屋 1000M、24 個月，豁免安裝費原價 HK$680），唔等於所有村屋都係呢個價；同系列正價為 HK$378。唔好用太古城、嘉湖或公屋價去估。有冇線睇條村、條街，列出嘅月費係參考例子。覆蓋要填完整地址。",
    title: "村屋光纖點算：邊間有、幾多錢",
    excerpt:
      `${linkCmhkVillageAmounts("村屋有指定地址優惠 HK$218／月（中國移動香港村屋 1000M、24 個月，豁免安裝費原價 HK$680），唔等於所有村屋都係呢個價；同系列正價為 HK$378。")}唔好用私樓或公屋價。有冇線睇條村、條街，列出嘅月費係參考例子。四間固網商牌面月費見本頁「站內參考月費」。`,
    titleEn: "Village fibre: who offers it, and the listed fees",
    excerptEn:
      "Village houses have a specified-address promo of [HK$218/month](/plans/cmhk-ftth-1000-village-24m-218) (CMHK village 1000M, 24 months, installation waived from HK$680). That promo is not the price at every village house; the list price in the same series is [HK$378](/plans/cmhk-ftth-1000-village-24m-378). Do not reuse a private-estate or public-housing fee. A line depends on the village and the street; listed fees are examples. The four-carrier table is on this page.",
    descriptionEn:
      "Village houses have a specified-address promo of HK$218/month (CMHK village 1000M, 24 months, installation waived from HK$680). That promo is not the price at every village house; the list price in the same series is HK$378. Do not reuse Taikoo Shing, Kingswood or public-housing fees. Coverage needs the full address. Listed fees are examples, not a promise for every village.",
    h1En: "Village fibre: who offers it, and what it costs",
    published: "2026-09-05",
    modified: "2026-11-20",
    body: [
      {
        heading: "邊間有村屋光纖",
        paragraphs: [
          "站內列出嘅村屋光纖計劃，包括中國移動香港、香港寬頻、網上行同 HGC。有線同數碼通嘅家居光纖計劃唔適用村屋。",
          "有冇線唔係「新界村屋一律有」，而係睇你條村、條街，甚至左右鄰。同一條村兩邊，可能一邊拉到、一邊要另計路經。下面月費係站內列出嘅參考例子，唔等於新界每條村都裝到，亦唔等於你個地址一定用到同一檔指定地址優惠。覆蓋、上門安裝同最終月費，要填完整地址，以電訊商確認為準。",
          "如果你而家轉台，要先查舊約完約日，再約新線；做法係先裝後停，見[轉台寬頻](/guides/switch-broadband)。",
        ],
      },
      {
        heading: "站內參考月費",
        matrix: {
          caption:
            "四間固網商村屋光纖牌面月費。指定地址優惠唔等於每條村都係呢個價。覆蓋同安裝以電訊商確認為準。",
          headers: ["固網商", "計劃", "牌面月費", "合約"],
          rows: [
            ["中國移動香港（指定地址）", "村屋 1000M 光纖", "HK$218／月", "24 個月"],
            ["中國移動香港（正價）", "村屋 1000M 光纖", "HK$378／月", "24 個月"],
            ["香港寬頻", "特選村屋 2000M 光纖", "HK$229／月", "24 個月"],
            ["網上行", "村屋 1000M 光纖計劃", "HK$278／月", "36 個月"],
            ["網上行", "村屋 2500M 光纖計劃", "HK$376／月", "24 個月／36 個月"],
            ["HGC", "村屋 1G 連電話", "HK$319／月", "24 個月"],
          ],
        },
        paragraphs: [
          `${linkCmhkVillageAmounts("村屋有指定地址優惠 HK$218／月（中國移動香港村屋 1000M、24 個月，豁免安裝費原價 HK$680），唔等於所有村屋都係呢個價；同系列正價為 HK$378。")}香港寬頻特選村屋 2000M（24 個月）HK$229。網上行村屋 1000M（36 個月）HK$278。網上行村屋 2500M HK$376（24 個月同 36 個月）。HGC 村屋 1G 連電話（24 個月）HK$319。四間固網商牌面月費見上面個表。`,
          "以上都係計劃卡上嘅牌面月費；合約期以各計劃為準，唔好當成一律 24 個月（網上行村屋 1000M 為 36 個月）。HK$218 只係中國移動香港村屋 1000M 嘅指定地址優惠，同一系列正價係 HK$378；你個地址計唔計到優惠，要電訊商用完整地址確認。比較計劃時用牌面月費；免月費、回贈、預繳同安裝費要另外計真實平均月費，見[寬頻合約總成本點計](/guides/broadband-total-cost)。真實平均月費只供自己判斷，站內列出嘅係牌面月費。",
          "太古城、嘉湖山莊、沙田第一城同 YOHO 係私樓，見[太古城寬頻](/estates/taikoo-shing)、[嘉湖山莊寬頻](/estates/kingswood-villas)、[沙田第一城寬頻](/estates/city-one)、[YOHO寬頻](/estates/yoho)。嗰啲月費唔可以搬去村屋。公屋批量價同樣唔適用，見[公屋居屋寬頻分別](/guides/public-vs-hos)。",
        ],
      },
      {
        heading: "拉唔到點算",
        paragraphs: [
          "拉線路經、井蓋、天台機位，網上相睇唔晒。需要就約實地視察同現場測 5G。",
          "未有光纖可以一併睇 [5G 家居](/guides/home5g)。5G 家居速度同穩定度視現場訊號，唔好當固定光纖替代。實際覆蓋、安裝期同月費以電訊商確認為準。",
          "以上僅供參考，唔係排名，亦唔保證你座村屋一定有線；實際覆蓋、安裝期、月費同合約，一律以電訊商確認為準。",
        ],
      },
    ],
    bodyEn: [
      {
        heading: "Who lists village fibre",
        paragraphs: [
          "Village fibre on this site includes CMHK, HKBN, Netvigator and HGC. i-Cable and SmarTone home-fibre plans are not for village houses.",
          "Whether a line exists depends on the village and the street. The fees below are listed examples, not a promise for every village.",
        ],
      },
      {
        heading: "Listed reference fees",
        matrix: {
          caption:
            "Listed village-fibre fees from the four fixed-line carriers. A specified-address promo is not the price at every village. The carrier confirms coverage and installation.",
          headers: ["Carrier", "Plan", "Listed fee", "Contract"],
          rows: [
            ["CMHK (specified address)", "Village 1000M fibre", "HK$218/month", "24 months"],
            ["CMHK (list price)", "Village 1000M fibre", "HK$378/month", "24 months"],
            ["HKBN", "Selected village 2000M fibre", "HK$229/month", "24 months"],
            ["Netvigator", "Village 1000M fibre", "HK$278/month", "36 months"],
            ["Netvigator", "Village 2500M fibre", "HK$376/month", "24 months / 36 months"],
            ["HGC", "Village 1G with phone", "HK$319/month", "24 months"],
          ],
        },
        paragraphs: [
          "Village houses have a specified-address promo of [HK$218/month](/plans/cmhk-ftth-1000-village-24m-218) (CMHK village 1000M, 24 months, installation waived from HK$680). That promo is not the price at every village house; the list price in the same series is [HK$378](/plans/cmhk-ftth-1000-village-24m-378). HKBN selected village 2000M (24 months) is HK$229. Netvigator village 1000M (36 months) is HK$278. Netvigator village 2500M is HK$376 for both 24 and 36 months. HGC village 1G with a phone line (24 months) is HK$319. The four-carrier table is above.",
          "Taikoo Shing, Kingswood Villas, City One and YOHO are private estates. Those fees do not carry over to a village house. Public-housing bulk prices do not either.",
        ],
      },
      {
        heading: "If fibre cannot be pulled",
        paragraphs: [
          "The pull path, manhole and rooftop position rarely show up in photos. Book an on-site visit or a 5G test if needed.",
          "Where there is no fibre, compare [5G home](/guides/home5g). Speed depends on the signal. Do not treat it as a fixed fibre line. Coverage, install dates and fees are confirmed by the carrier.",
        ],
      },
    ],
    faq: [
      {
        q: "村屋光纖月費係咪一律 HK$218？",
        a: "村屋有指定地址優惠 HK$218／月（中國移動香港村屋 1000M、24 個月，豁免安裝費原價 HK$680），唔等於所有村屋都係呢個價；同系列正價為 HK$378。有冇線睇條村、條街，列出嘅月費係參考例子。覆蓋要填完整地址，以電訊商確認為準。",
      },
    ],
    related: ["fiber", "fiber-vs-5g", "estate-filter", "home-broadband-2026"],
    plans: [
      { href: "/plans?cat=broadband&housing=village", label: "村屋光纖計劃" },
      { href: "/plans?cat=home5g", label: "5G 家居格價" },
    ],
    estates: [
      { href: "/estates", label: "屋苑目錄" },
    ],
  },
  {
    slug: "village-onsite",
    minutes: 4,
    category: "fiber",
    seoTitle: "村屋寬頻實地視察同測 5G｜齊Quote",
    h1: "村屋寬頻：實地視察同現場測 5G",
    description: "村屋光纖好唔好裝、5G 家居夠唔夠穩，可約落場睇或測訊號。建議只供參考，以電訊商確認為準。",
    title: "村屋寬頻：實地視察同現場測 5G",
    excerpt: "村屋光纖好唔好裝、5G 家居夠唔夠穩——可約落場睇，或帶路由器去地址測訊號，再俾建議。",
    titleEn: "Village broadband: on-site fibre check and 5G signal test",
    excerptEn:
      "Not sure whether fibre is worth installing at a village house, or whether 5G home is stable enough? We can visit, or bring a router to test the signal, then advise.",
    published: "2026-09-07",
    modified: "2026-11-16",
    related: ["village", "fiber-vs-5g"],
    plans: [{ href: "/plans?cat=broadband&housing=village", label: "村屋光纖計劃" }],
    estates: [
      { href: "/estates", label: "屋苑目錄" },
      { href: "/guides/village", label: "村屋點算" },
    ],
    cta: {
      lead: "僅供參考。想約視察或測 5G，用 WhatsApp 查核報價／約時間。",
      leadEn: "For reference only. To book a visit or 5G test, WhatsApp us to check the quote and arrange a time.",
      button: "WhatsApp 約視察／測訊號",
      buttonEn: "WhatsApp to book a visit / 5G test",
      waText: salesQuoteMessage({
        serviceType: "光纖寬頻",
        housing: "村屋",
        special: "約村屋實地視察／現場測 5G",
        source: "filter",
      }),
      waTextEn: salesQuoteMessage({
        serviceType: "光纖寬頻",
        housing: "村屋",
        special: "約村屋實地視察／現場測 5G",
        source: "filter",
      }),
    },
    body: [
      {
        heading: "點解要落場",
        paragraphs: [
          "村、街、甚至左右鄰都可以唔同，網上好難一次講死覆蓋。",
          "有需要就約去地址睇，再按現場俾建議。",
        ],
      },
      {
        heading: "光纖視察",
        paragraphs: [
          "約現場睇入線路經同環境，之後講觀察同建議下一步。",
          "站內計劃只當參考，實際以查核報價／申請為準。",
        ],
      },
      {
        heading: "5G 測訊號",
        paragraphs: [
          "帶 5G 家居路由器去你地址開機，睇表現同擺位；再按結果建議主用定後備。",
          "現場測試同樣只係參考。",
        ],
      },
      {
        heading: "視察同測訊號之後",
        paragraphs: [
          "視察／測訊號後只係**建議**；實際安裝同申請結果**以電訊商確認為準**；月費／覆蓋繼續「參考＋查核報價」。",
        ],
      },
      {
        heading: "點約",
        paragraphs: [
          "WhatsApp 報完整地址＋想視察光纖／測 5G／兩樣。",
          "可先睇 [村屋光纖點算](/guides/village)，村屋建議查核／視察定案。",
        ],
      },
    ],
    bodyEn: [
      {
        heading: "Why visit",
        paragraphs: [
          "The village, the street, even the house next door can be different. It is hard to settle this online in one go.",
          "If needed, we book a visit and advise from what we see on site.",
        ],
      },
      {
        heading: "Fibre inspection",
        paragraphs: [
          "We look at the route and the site. Afterwards we share what we observed and suggest the next step.",
          "Plans on the site are for reference; confirmation and application decide.",
        ],
      },
      {
        heading: "5G signal test",
        paragraphs: [
          "We bring a 5G home router to your address, power it up, and check performance and placement. From the result we advise whether to use it as primary or backup.",
          "The test is also for reference.",
        ],
      },
      {
        heading: "After the visit",
        paragraphs: [
          "A visit or signal test is **advice** only. Actual installation and application results are **confirmed by the carrier**. Fees and coverage stay “reference + check quote”.",
        ],
      },
      {
        heading: "How to book",
        paragraphs: [
          "WhatsApp us the full address and whether you want a fibre inspection, a 5G test, or both.",
          "You can browse [village fibre](/guides/village) first; for village houses we suggest confirming with a coverage check or an on-site visit.",
        ],
      },
    ],
  },
];

export const GUIDES: Guide[] = [...CORE_GUIDES, ...GUIDE_ARTICLES, ...GUIDE_2027, ...DISTRICT_GUIDES];


export function getGuide(slug: string) {
  return GUIDES.find((g) => g.slug === slug);
}

/** Article dates only. Never fall back to SITE.updated. */
export function guideManuscriptDates(guide: Pick<Guide, "published" | "modified">): { published?: string; modified?: string } {
  const published = guide.published ?? guide.modified;
  const modified =
    guide.modified && guide.published && guide.modified !== guide.published ? guide.modified : undefined;
  return { published, modified };
}

/** Card blurbs stay plain. Article openings may use the same markdown links as the body. */
export function guidePlainText(text: string) {
  return text.replace(/\[([^\]]+)\]\([^)]+\)/g, "$1").replace(/\*\*([^*]+)\*\*/g, "$1");
}

export function guideCopy(guide: Guide, locale: "zh" | "en") {
  if (locale === "en") {
    return {
      title: guide.titleEn,
      h1: guide.h1En ?? guide.titleEn,
      excerpt: guide.excerptEn,
      description: guide.descriptionEn ?? guide.excerptEn,
      body: guide.bodyEn,
      answer: guide.answerEn,
      disclaimer: guide.disclaimerEn,
      ctaLead: guide.cta?.leadEn,
      ctaButton: guide.cta?.buttonEn,
      waText: guide.cta?.waTextEn,
      faq: guide.faqEn ?? [],
      opening: guide.openingEn,
      compliance: guide.complianceEn,
      faqLead: guide.faqLeadEn,
    };
  }
  return {
    title: guide.title,
    h1: guide.h1,
    excerpt: guide.excerpt,
    description: guide.description,
    body: guide.body,
    answer: guide.answer,
    opening: guide.opening,
    disclaimer: guide.disclaimer,
    ctaLead: guide.cta?.lead,
    ctaButton: guide.cta?.button,
    waText: guide.cta?.waText,
    faq: guide.faq ?? [],
    compliance: guide.compliance,
    faqLead: guide.faqLead,
  };
}

/** Split a formula on its operators. Joining the lines returns `text`. */
export function formulaLines(text: string): string[] {
  const parts = text.split(/(＋|−|÷)/);
  const lines: string[] = [];
  for (let i = 0; i < parts.length; i += 1) {
    const part = parts[i] ?? "";
    if (part === "＋" || part === "−" || part === "÷") {
      lines.push(part + (parts[i + 1] ?? ""));
      i += 1;
    } else if (part) {
      lines.push(part);
    }
  }
  return lines;
}

/** Drop sentence punctuation that only joined the worked-example row. Words and figures stay. */
export function rowDisplayText(text: string): string {
  return text.replace(/[、，。：]+$/u, "");
}

/** Pull a trailing price onto its own column. Returns null unless the words stay intact. */
export function splitTrailingFigure(text: string): { label: string; value: string } | null {
  const match = /^(.*\S) (\*\*(?:HK\$[\d,.]+)\*\*(?:／月)?[、：，。]?)$/.exec(text);
  if (!match) return null;
  const label = match[1] ?? "";
  const value = match[2] ?? "";
  if (`${label} ${value}` !== text) return null;
  return { label, value };
}

export function splitGuideTitle(
  h1: string,
): { title: string; mark: string; subtitle: string } | null {
  const full = h1.indexOf("：");
  if (full > 0) return { title: h1.slice(0, full), mark: "：", subtitle: h1.slice(full + 1) };
  const ascii = h1.indexOf(": ");
  if (ascii > 0) return { title: h1.slice(0, ascii), mark: ": ", subtitle: h1.slice(ascii + 2) };
  return null;
}

/**
 * Chinese manuscript length for the default page, rounded up.
 * 300 characters a minute is the round pace of /guides/fiber
 * (that page’s rendered Chinese is about 280 characters a minute).
 * Not a marketing duration. Other guides keep the minutes stored on the article.
 */
export const GUIDE_READING_CHARS_PER_MINUTE = 300;

function flowBlockText(block: GuideFlowBlock): string {
  if (block.kind === "p" || block.kind === "h3" || block.kind === "formula") return block.text;
  return block.items.join("");
}

export function guideReadingMinutes(
  guide: Pick<Guide, "h1" | "excerpt" | "body" | "faq" | "disclaimer">,
): number {
  const chunks: string[] = [guide.h1, guide.excerpt];
  if (guide.disclaimer) chunks.push(guide.disclaimer);
  for (const section of guide.body) {
    chunks.push(section.heading);
    if (section.flow?.length) chunks.push(...section.flow.map(flowBlockText));
    else chunks.push(...section.paragraphs);
  }
  for (const item of guide.faq ?? []) chunks.push(item.q, item.a);
  const chars = [...guidePlainText(chunks.join("")).replace(/\s+/g, "")].length;
  return Math.max(1, Math.ceil(chars / GUIDE_READING_CHARS_PER_MINUTE));
}
