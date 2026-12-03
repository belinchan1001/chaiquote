import type { Guide } from "./guides.ts";
import { CARRIER_PLAN_GUIDES } from "./guide-carrier-plans.ts";
import {
  FEE_RANGE_ANSWER,
  FEE_RANGE_ANSWER_EN,
  FEE_RANGE_QUESTION,
  FEE_RANGE_QUESTION_EN,
  VILLAGE_CMHK_OPENING,
  VILLAGE_CMHK_OPENING_EN,
  VILLAGE_SPECIFIED_ADDRESS_CITE,
  VILLAGE_SPECIFIED_ADDRESS_CITE_EN,
  CATALOGUE_CONTENT_STAMP,
  fillSiteTemplate,
  linkCmhkVillageAmounts,
} from "./site.ts";
import { salesQuoteMessage } from "./whatsapp.ts";

const DISCLAIMER =
  "以上只供參考。實際覆蓋、安裝期、月費、合約同路由器條款，一律以電訊商確認為準，唔好假設一定有線或者一定裝到。";

const DISCLAIMER_EN =
  "The above is for reference only. Coverage, install dates, fees, contracts and router terms are confirmed by the carrier. Do not assume a line exists or that it can be installed.";

export const GUIDE_ARTICLES: Guide[] = [
  {
    slug: "fiber",
    minutes: 8,
    category: "fiber",
    seoTitle: "香港光纖點揀｜公屋居屋私樓村屋＋1000M月費｜齊Quote",
    h1: "香港光纖點揀：先分樓類，再睇月費",
    description:
      "香港光纖唔係一張價。先分公屋、居屋、私樓定村屋，再對 1000M／2500M 參考月費。價錢同覆蓋以電訊商確認為準。",
    title: "香港光纖點揀：先分樓類，再睇月費",
    excerpt: "同一句「1000M」，公屋同村屋見到嘅價通常唔同。下面教你按樓類收窄，再去格價。",
    titleEn: "Hong Kong fibre: sort the housing type, then the monthly fee",
    excerptEn:
      "The same “1000M” is usually a different price in public housing and a village house. Narrow it by housing type, then compare.",
    descriptionEn:
      "Hong Kong fibre is not one price. Sort public housing, HOS, private or village first, then compare 1000M and 2500M reference fees. The carrier confirms the price and coverage.",
    h1En: "Hong Kong fibre: sort the housing type, then the monthly fee",
    published: "2026-09-09",
    modified: "2026-11-24",
    plansOnlyCta: true,
    estateChipLimit: 4,
    answer: {
      lead: [
        "電訊商多數按**樓類**同屋苑入線路經報價。公屋、居屋、私樓、村屋，同一句「1000M」都可以差好遠，所以要先分樓類，再睇月費。",
      ],
      cite: `香港光纖冇全港劃一價，要先分公屋、居屋、私樓定村屋。1000M 站內參考：公居屋約 HK$58–98／月、私樓約 HK$88–109／月、${VILLAGE_SPECIFIED_ADDRESS_CITE}一般家用 1000M 多數夠，人多或常上傳先睇 2500M。月費同覆蓋以電訊商確認為準。`,
      table: {
        caption: "樓類同 1000M 站內參考月費",
        headers: ["樓類", "1000M 參考月費", "備註"],
        rows: [
          [
            "[公屋／居屋](/guides/public-hos-fees)",
            "約 HK$58–98／月",
            "有線指定屋苑例子 HK$58／月（48 個月）；HKBN 約 $98（36 個月）",
          ],
          [
            "[私樓](/guides/private-1000-fees)",
            "約 HK$88–109／月",
            "有線私人樓宇例子 HK$88／月；HKBN 約 $109（24 個月）",
          ],
          [
            "[村屋](/guides/village)",
            "指定地址優惠 HK$218／月；正價 HK$378",
            "唔等於所有村屋。見 [中國移動香港村屋 1000M](/guides/village)。",
          ],
        ],
      },
    },
    answerEn: {
      lead: [
        "Carriers usually quote by **housing type** and how the line enters the estate. The same “1000M” can be far apart for public housing, HOS, private and village homes, so sort the housing type before the monthly fee.",
      ],
      cite: `Hong Kong fibre has no territory-wide price. Sort public housing, HOS, private or village first. Listed 1000M reference fees: public / HOS about HK$58–98/month, private about HK$88–109/month. ${VILLAGE_SPECIFIED_ADDRESS_CITE_EN} 1000M is enough for most homes; look at 2500M if many people share the line or you upload often. The carrier confirms the fee and coverage.`,
      table: {
        caption: "Housing type and listed 1000M reference fees",
        headers: ["Housing", "1000M reference fee", "Note"],
        rows: [
          [
            "[Public / HOS](/guides/public-hos-fees)",
            "about HK$58–98/month",
            "Example: HK$58/month (i-Cable designated estate, 48 months); HKBN about $98 (36 months)",
          ],
          [
            "[Private](/guides/private-1000-fees)",
            "about HK$88–109/month",
            "Example: HK$88/month (i-Cable private buildings); HKBN about $109 (24 months)",
          ],
          [
            "[Village](/guides/village)",
            "specified-address promo HK$218/month; list price HK$378",
            "Not every village house. See [CMHK village 1000M](/guides/village).",
          ],
        ],
      },
    },
    disclaimer:
      "以上月費同例子來自齊Quote 站內列出計劃，僅供參考，唔係排名，亦唔保證你座樓一定有；實際覆蓋、安裝期、月費、合約同路由器條款，一律以電訊商確認為準。",
    disclaimerEn:
      "The fees and examples above are plans listed on ChaiQuote. They are a reference, not a ranking, and they do not mean your building has them. The carrier confirms coverage, install timing, the fee, the contract and router terms.",
    related: [
      "home-broadband-2026",
      "public-hos-fees",
      "private-1000-fees",
      "village",
      "public-vs-hos",
      "fiber-vs-5g",
      "1000m-or-2500m",
      "switch-broadband",
      "contract-fees",
      "broadband-total-cost",
      "estate-filter",
      "tin-shui-wai",
      "sha-tin",
      "tseung-kwan-o",
    ],
    plans: [
      {
        href: "/plans?cat=broadband",
        label: "按樓類睇光纖計劃",
        labelEn: "Compare fibre by housing type",
      },
    ],
    estates: [
      { href: "/estates/tin-yiu", label: "天耀邨", labelEn: "Tin Yiu Estate" },
      { href: "/estates/taikoo-shing", label: "太古城", labelEn: "Taikoo Shing" },
    ],
    body: [
      {
        heading: "點解要先分樓類",
        paragraphs: [
          "如果你用私樓價去估公屋，或者用公屋批量價去估村屋，好易估錯預算。",
          "公屋同居屋好多時有批量合約或者指定計劃，選擇相對集中。私樓計劃組合通常密啲（合約期、路由器、家居電話）。村屋係另一套：入線睇條村、條街，月費同完工期都可以同屋邨差好遠。",
          "所以齊Quote 會叫你**先揀樓類**，再睇計劃卡——而唔係丟一張「全港 1000M 劃一價」。",
          "想一次過睇六大電訊 1000M 區間，可以開 [2026 家居寬頻 1000M 比較表](/guides/home-broadband-2026)。完整公居屋例子表喺 [公屋／居屋 1000M 參考月費](/guides/public-hos-fees)；私樓例子表喺 [私樓 1000M 參考月費](/guides/private-1000-fees)。",
        ],
      },
      {
        heading: "公屋、居屋、私樓、村屋點睇",
        paragraphs: [
          "多數會唔同價，唔好當同一張表。批量合約同計劃代碼可以分開，所以篩選時要揀啱「公屋」或「居屋」。",
          "站內列出嘅 1000M 例子，公居屋有一條有線指定屋苑 48 個月計劃 **HK$58／月**，亦有約 **HK$98／月** 一類（例如香港寬頻 36 個月）。呢啲係站內列出參考，唔保證你個邨一定有。",
          "想知點解要分開報，可以睇 [公屋同居屋寬頻有咩分別](/guides/public-vs-hos)。屋苑例子例如 [天耀邨](/estates/tin-yiu)：用公屋表，唔好用嘉湖私樓價去估。",
          "選擇通常多啲。站內列出嘅私樓 1000M 例子大約 **HK$88–109／月**（例如有一條有線私人樓宇 36 個月例子 HK$88／月；香港寬頻 24 個月 HK$109）。部分計劃卡會標明同時適用公屋／居屋——以計劃卡為準，唔好反過來用公居屋最低價估所有私樓。",
          "屋苑例子例如 [太古城](/estates/taikoo-shing)：先確認樓類係私樓，再對計劃。",
          `${VILLAGE_SPECIFIED_ADDRESS_CITE}香港寬頻特選村屋 2000M 約 **HK$229／月**係另一個例子，表上可以去到約 **HK$376／月**；供應商同覆蓋要因應地址再問。`,
          "你如果住新界村屋，應該先睇 [中國移動香港村屋 1000M](/guides/village)、[村屋光纖點算](/guides/village) 同 [村屋光纖月費表](/guides/village)。拉唔到線，或者想同無線方案一齊比較，可以再睇 [光纖定 5G 家居](/guides/fiber-vs-5g)。",
        ],
        flow: [
          { kind: "h3", text: "公屋／居屋" },
          {
            kind: "p",
            text: "多數會唔同價，唔好當同一張表。批量合約同計劃代碼可以分開，所以篩選時要揀啱「公屋」或「居屋」。",
          },
          {
            kind: "p",
            text: "站內列出嘅 1000M 例子，公居屋有一條有線指定屋苑 48 個月計劃 **HK$58／月**，亦有約 **HK$98／月** 一類（例如香港寬頻 36 個月）。呢啲係站內列出參考，唔保證你個邨一定有。",
          },
          {
            kind: "p",
            text: "想知點解要分開報，可以睇 [公屋同居屋寬頻有咩分別](/guides/public-vs-hos)。屋苑例子例如 [天耀邨](/estates/tin-yiu)：用公屋表，唔好用嘉湖私樓價去估。",
          },
          { kind: "h3", text: "私樓" },
          {
            kind: "p",
            text: "選擇通常多啲。站內列出嘅私樓 1000M 例子大約 **HK$88–109／月**（例如有一條有線私人樓宇 36 個月例子 HK$88／月；香港寬頻 24 個月 HK$109）。部分計劃卡會標明同時適用公屋／居屋——以計劃卡為準，唔好反過來用公居屋最低價估所有私樓。",
          },
          {
            kind: "p",
            text: "屋苑例子例如 [太古城](/estates/taikoo-shing)：先確認樓類係私樓，再對計劃。",
          },
          { kind: "h3", text: "村屋／丁屋" },
          {
            kind: "p",
            text: `${VILLAGE_SPECIFIED_ADDRESS_CITE}香港寬頻特選村屋 2000M 約 **HK$229／月**係另一個例子，表上可以去到約 **HK$376／月**；供應商同覆蓋要因應地址再問。`,
          },
          {
            kind: "p",
            text: "你如果住新界村屋，應該先睇 [中國移動香港村屋 1000M](/guides/village)、[村屋光纖點算](/guides/village) 同 [村屋光纖月費表](/guides/village)。拉唔到線，或者想同無線方案一齊比較，可以再睇 [光纖定 5G 家居](/guides/fiber-vs-5g)。",
          },
        ],
      },
      {
        heading: "1000M 定 2500M",
        paragraphs: [
          "多數家庭——上網、視像會議、一兩路 4K——**1000M 已經夠用**。",
          "你先要考慮 2500M，通常係呢啲情況：屋企好多人同時用，而且成日下載／上傳大檔；有 NAS、雲端備份或者創作上傳；已經確認屋苑有 2500M 覆蓋，再比較總成本後仍然覺得差價合理。",
          "標示速度唔等於體感。舊路由器、Wi-Fi 擺位、牆身，好多時先係瓶頸。加速度之前，可以先問而家 Wi-Fi 係咪已經用盡 1000M。",
          "更細嘅場景同總成本比較，見 [1000M 同 2500M 點揀](/guides/1000m-or-2500m)。未諗到 10G 之前，多數人唔使跳過呢一步。",
        ],
        flow: [
          {
            kind: "p",
            text: "多數家庭——上網、視像會議、一兩路 4K——**1000M 已經夠用**。",
          },
          { kind: "p", text: "你先要考慮 2500M，通常係呢啲情況：" },
          {
            kind: "ul",
            items: [
              "屋企好多人同時用，而且成日下載／上傳大檔",
              "有 NAS、雲端備份或者創作上傳",
              "已經確認屋苑有 2500M 覆蓋，再比較總成本後仍然覺得差價合理",
            ],
          },
          {
            kind: "p",
            text: "標示速度唔等於體感。舊路由器、Wi-Fi 擺位、牆身，好多時先係瓶頸。加速度之前，可以先問而家 Wi-Fi 係咪已經用盡 1000M。",
          },
          {
            kind: "p",
            text: "更細嘅場景同總成本比較，見 [1000M 同 2500M 點揀](/guides/1000m-or-2500m)。未諗到 10G 之前，多數人唔使跳過呢一步。",
          },
        ],
      },
      {
        heading: "轉台前問清楚四件事",
        paragraphs: [
          "寬頻**唔能夠**好似手機咁攜號過台。實務上要：**新線裝好、測穩，先停舊台**，先少斷網。",
          "簽約或者轉台前，建議你問清：舊約完約日、新線安裝期、安裝費豁免、路由器係送出、包用定合約後要還。",
          "月費以外仲有預繳、回贈、免月費月數；標示月費唔等於整段合約嘅實際平均。步驟可以跟 [轉寬頻點樣減少斷網](/guides/switch-broadband)；條款同雜費見 [月費以外：安裝費、預繳、合約](/guides/contract-fees)；點計實際平均見 [寬頻合約總成本](/guides/broadband-total-cost)。",
        ],
        flow: [
          {
            kind: "p",
            text: "寬頻**唔能夠**好似手機咁攜號過台。實務上要：**新線裝好、測穩，先停舊台**，先少斷網。",
          },
          { kind: "p", text: "簽約或者轉台前，建議你問清：" },
          {
            kind: "ol",
            items: [
              "**舊約完約日**——提早停會唔會罰",
              "**新線安裝期**——同舊約點樣銜接",
              "**安裝費豁免**——邊啲條件先免",
              "**路由器**——送出、包用，定合約後要還",
            ],
          },
          {
            kind: "p",
            text: "月費以外仲有預繳、回贈、免月費月數；標示月費唔等於整段合約嘅實際平均。步驟可以跟 [轉寬頻點樣減少斷網](/guides/switch-broadband)；條款同雜費見 [月費以外：安裝費、預繳、合約](/guides/contract-fees)；點計實際平均見 [寬頻合約總成本](/guides/broadband-total-cost)。",
          },
        ],
      },
      {
        heading: "下一步：對自己地址格價",
        paragraphs: [
          "睇完樓類同速度，下一步係對**你個地址**有邊啲計劃，而唔係再掃多幾篇近似攻略。",
          "開 [光纖格價](/plans?cat=broadband)，揀啱樓類。或者喺首頁輸入屋苑；唔知點用可以睇 [齊Quote 點用屋苑篩](/guides/estate-filter)。計劃卡對完月費、合約同適用樓類，再向電訊商確認覆蓋同安裝期。",
          "地區想再收窄，可以睇例如 [天水圍寬頻](/guides/tin-shui-wai)、[沙田寬頻](/guides/sha-tin)、[將軍澳寬頻](/guides/tseung-kwan-o)——記住仍然係先分樓類。",
        ],
        flow: [
          {
            kind: "p",
            text: "睇完樓類同速度，下一步係對**你個地址**有邊啲計劃，而唔係再掃多幾篇近似攻略。",
          },
          {
            kind: "ol",
            items: [
              "開 [光纖格價](/plans?cat=broadband)，揀啱樓類",
              "或者喺首頁輸入屋苑；唔知點用可以睇 [齊Quote 點用屋苑篩](/guides/estate-filter)",
              "計劃卡對完月費、合約同適用樓類，再向電訊商確認覆蓋同安裝期",
            ],
          },
          {
            kind: "p",
            text: "地區想再收窄，可以睇例如 [天水圍寬頻](/guides/tin-shui-wai)、[沙田寬頻](/guides/sha-tin)、[將軍澳寬頻](/guides/tseung-kwan-o)——記住仍然係先分樓類。",
          },
        ],
      },
    ],
    bodyEn: [
      {
        heading: "Why housing type comes first",
        paragraphs: [
          "Use a private-estate price to guess a public-estate fee, or a public bulk rate to guess a village house, and the budget is easy to get wrong.",
          "Public housing and HOS often sit on bulk contracts or named plans, so the choice is narrower. Private plans are usually denser (contract length, router, home phone). A village house is another set: the line depends on the village and the street, and both the fee and the install wait can be far from an estate.",
          "That is why ChaiQuote asks you to **pick the housing type** before the plan card — not a single “territory-wide 1000M price”.",
          "For all six carriers’ 1000M bands, open the [2026 home broadband 1000M table](/guides/home-broadband-2026). Public / HOS examples: [public / HOS 1000M reference fees](/guides/public-hos-fees). Private examples: [private 1000M reference fees](/guides/private-1000-fees).",
        ],
      },
      {
        heading: "Public, HOS, private and village",
        paragraphs: [
          "They are often different prices. Do not treat them as one table. Bulk contracts and plan codes can be separate, so filter “public” or “HOS” on purpose.",
          "Listed 1000M examples for public / HOS include an i-Cable designated-estate 48-month plan at **HK$58/month** and also around **HK$98/month** (for example HKBN, 36 months). These are listed references. They do not mean your estate has them.",
          "Why the quotes are separate: [public vs HOS broadband](/guides/public-vs-hos). Example estate: [Tin Yiu Estate](/estates/tin-yiu). Use the public-housing table. Do not estimate it with a Kingswood Villas private-estate price.",
          "There are usually more choices. Listed private 1000M examples are about **HK$88–109/month** (for example, one i-Cable private-building example is HK$88/month for 36 months; HKBN, 24 months, HK$109). Some plan cards say they also apply to public housing or HOS — follow the plan card. Do not use the lowest public / HOS price for every private flat.",
          "Example estate: [Taikoo Shing](/estates/taikoo-shing). Confirm it is private, then compare plans.",
          `${VILLAGE_SPECIFIED_ADDRESS_CITE_EN} HKBN selected village 2000M at about **HK$229/month** is another example, and the table goes up to about **HK$376/month**. The provider and coverage still depend on the address.`,
          "If you live in a New Territories village house, start with [CMHK village 1000M](/guides/village), [village fibre](/guides/village) and the [village fibre fee table](/guides/village). If a line cannot be pulled, or you want a wireless option beside it, see [fibre or 5G home](/guides/fiber-vs-5g).",
        ],
        flow: [
          { kind: "h3", text: "Public / HOS" },
          {
            kind: "p",
            text: "They are often different prices. Do not treat them as one table. Bulk contracts and plan codes can be separate, so filter “public” or “HOS” on purpose.",
          },
          {
            kind: "p",
            text: "Listed 1000M examples for public / HOS include an i-Cable designated-estate 48-month plan at **HK$58/month** and also around **HK$98/month** (for example HKBN, 36 months). These are listed references. They do not mean your estate has them.",
          },
          {
            kind: "p",
            text: "Why the quotes are separate: [public vs HOS broadband](/guides/public-vs-hos). Example estate: [Tin Yiu Estate](/estates/tin-yiu). Use the public-housing table. Do not estimate it with a Kingswood Villas private-estate price.",
          },
          { kind: "h3", text: "Private" },
          {
            kind: "p",
            text: "There are usually more choices. Listed private 1000M examples are about **HK$88–109/month** (for example, one i-Cable private-building example is HK$88/month for 36 months; HKBN, 24 months, HK$109). Some plan cards say they also apply to public housing or HOS — follow the plan card. Do not use the lowest public / HOS price for every private flat.",
          },
          {
            kind: "p",
            text: "Example estate: [Taikoo Shing](/estates/taikoo-shing). Confirm it is private, then compare plans.",
          },
          { kind: "h3", text: "Village house" },
          {
            kind: "p",
            text: `${VILLAGE_SPECIFIED_ADDRESS_CITE_EN} HKBN selected village 2000M at about **HK$229/month** is another example, and the table goes up to about **HK$376/month**. The provider and coverage still depend on the address.`,
          },
          {
            kind: "p",
            text: "If you live in a New Territories village house, start with [CMHK village 1000M](/guides/village), [village fibre](/guides/village) and the [village fibre fee table](/guides/village). If a line cannot be pulled, or you want a wireless option beside it, see [fibre or 5G home](/guides/fiber-vs-5g).",
          },
        ],
      },
      {
        heading: "1000M or 2500M",
        paragraphs: [
          "For most homes — browsing, video calls, one or two 4K streams — **1000M is already enough**.",
          "Look at 2500M when several people are online and often download or upload large files; when you have a NAS, cloud backup or creative uploads; or when the estate has 2500M coverage and the total cost still looks reasonable.",
          "The labelled speed is not how it feels. An old router, Wi-Fi placement and walls are often the bottleneck. Before you pay for more speed, ask whether the Wi-Fi is already using the 1000M.",
          "Scenarios and total cost: [1000M or 2500M](/guides/1000m-or-2500m). Most people do not need to skip this step on the way to 10G.",
        ],
        flow: [
          {
            kind: "p",
            text: "For most homes — browsing, video calls, one or two 4K streams — **1000M is already enough**.",
          },
          { kind: "p", text: "Look at 2500M in cases like these:" },
          {
            kind: "ul",
            items: [
              "Several people online at once, often downloading or uploading large files",
              "A NAS, cloud backup, or creative uploads",
              "The estate has 2500M coverage, and the total cost still looks reasonable after you compare it",
            ],
          },
          {
            kind: "p",
            text: "The labelled speed is not how it feels. An old router, Wi-Fi placement and walls are often the bottleneck. Before you pay for more speed, ask whether the Wi-Fi is already using the 1000M.",
          },
          {
            kind: "p",
            text: "Scenarios and total cost: [1000M or 2500M](/guides/1000m-or-2500m). Most people do not need to skip this step on the way to 10G.",
          },
        ],
      },
      {
        heading: "Four things to ask before you switch",
        paragraphs: [
          "Broadband **cannot** port a number the way a mobile plan can. In practice: **install the new line, test that it is stable, then stop the old one**, so the gap is short.",
          "Before you sign or switch, ask about the old contract end date, the new install window, when the install fee is waived, and whether the router is a gift, included, or returned after the contract.",
          "Beyond the monthly fee there can be prepay, rebates and free months. The labelled fee is not the real average over the contract. Steps: [switching broadband with less downtime](/guides/switch-broadband). Extras: [beyond the monthly fee](/guides/contract-fees). The average: [broadband contract total cost](/guides/broadband-total-cost).",
        ],
        flow: [
          {
            kind: "p",
            text: "Broadband **cannot** port a number the way a mobile plan can. In practice: **install the new line, test that it is stable, then stop the old one**, so the gap is short.",
          },
          { kind: "p", text: "Before you sign or switch, ask:" },
          {
            kind: "ol",
            items: [
              "**Old contract end date** — is there a penalty for stopping early?",
              "**New install window** — how it lines up with the old contract",
              "**Install-fee waiver** — which conditions waive it",
              "**Router** — a gift, included, or returned after the contract",
            ],
          },
          {
            kind: "p",
            text: "Beyond the monthly fee there can be prepay, rebates and free months. The labelled fee is not the real average over the contract. Steps: [switching broadband with less downtime](/guides/switch-broadband). Extras: [beyond the monthly fee](/guides/contract-fees). The average: [broadband contract total cost](/guides/broadband-total-cost).",
          },
        ],
      },
      {
        heading: "Next: compare plans for your address",
        paragraphs: [
          "Once you know the housing type and the speed, the next step is which plans exist for **your address**, not another near-duplicate guide.",
          "Open [fibre compare](/plans?cat=broadband) and pick the housing type. Or type the estate on the home page. How the filter works: [how to use the estate filter](/guides/estate-filter). On the plan card, check the fee, the contract and which housing types apply, then confirm coverage and install with the carrier.",
          "To narrow by district, see for example [Tin Shui Wai](/guides/tin-shui-wai), [Sha Tin](/guides/sha-tin) and [Tseung Kwan O](/guides/tseung-kwan-o) — still sort the housing type first.",
        ],
        flow: [
          {
            kind: "p",
            text: "Once you know the housing type and the speed, the next step is which plans exist for **your address**, not another near-duplicate guide.",
          },
          {
            kind: "ol",
            items: [
              "Open [fibre compare](/plans?cat=broadband) and pick the housing type",
              "Or type the estate on the home page. How the filter works: [how to use the estate filter](/guides/estate-filter)",
              "On the plan card, check the fee, the contract and which housing types apply, then confirm coverage and install with the carrier",
            ],
          },
          {
            kind: "p",
            text: "To narrow by district, see for example [Tin Shui Wai](/guides/tin-shui-wai), [Sha Tin](/guides/sha-tin) and [Tseung Kwan O](/guides/tseung-kwan-o) — still sort the housing type first.",
          },
        ],
      },
    ],
    faq: [
      {
        q: "香港光纖有冇一條全港劃一價？",
        a: "冇。公屋、居屋、私樓、村屋通常分開報。上面樓類表同 [六大電訊 1000M 表](/guides/home-broadband-2026) 係站內列出參考，唔係你地址嘅確認價。",
      },
      {
        q: "公屋同居屋月費會唔會唔同？",
        a: "好多時會。批量合約同計劃代碼可以唔同，篩選時分開揀。詳情見 [公屋同居屋分別](/guides/public-vs-hos) 同 [公居屋 1000M 表](/guides/public-hos-fees)。",
      },
      {
        q: "一般家庭 1000M 夠唔夠？",
        a: "多數夠。人多、成日上傳大檔，先比較 2500M。見 [1000M 同 2500M 點揀](/guides/1000m-or-2500m)。",
      },
      {
        q: "村屋有冇光纖？",
        a: "有指定計劃，但唔等於公屋價，亦唔等於一定拉到。先睇 [村屋光纖點算](/guides/village)；月費例子見 [村屋光纖月費](/guides/village)。",
      },
      {
        q: "轉台會唔會斷網？",
        a: "寬頻唔能夠攜號。新線裝好先停舊台，通常最穩陣。步驟見 [轉寬頻點樣減少斷網](/guides/switch-broadband)。",
      },
      {
        q: "點查自己屋苑？",
        a: "去 [光纖格價](/plans?cat=broadband) 揀樓類，或者按 [屋苑篩說明](/guides/estate-filter) 輸入屋苑。覆蓋同最終月費以電訊商確認為準。",
      },
      {
        q: "家居寬頻邊間好？",
        a: "唔可以一句話斷定邊間好。電訊商多數按樓類同屋苑入線路經報價；要先分公屋、居屋、私樓定村屋，再用同一樓類、同一速率嘅牌面月費並排。呢頁唔係全港排名，亦唔保證邊間適合你個地址。價錢同覆蓋以電訊商確認為準。",
      },
    ],
    faqEn: [
      {
        q: "Is there one territory-wide fibre price?",
        a: "No. Public housing, HOS, private and village are usually quoted separately. The housing table above and the [six-carrier 1000M table](/guides/home-broadband-2026) are listed references, not a confirmed price for your address.",
      },
      {
        q: "Can public housing and HOS fees differ?",
        a: "Often, yes. Bulk contracts and plan codes can differ, so filter them separately. See [public vs HOS](/guides/public-vs-hos) and the [public / HOS 1000M table](/guides/public-hos-fees).",
      },
      {
        q: "Is 1000M enough for a typical home?",
        a: "Usually, yes. Compare 2500M if many people share the line or you upload large files often. See [1000M or 2500M](/guides/1000m-or-2500m).",
      },
      {
        q: "Do village houses have fibre?",
        a: "There are named plans. That is not a public-housing price, and it does not mean a line can be pulled. Start with [village fibre](/guides/village). Fee examples: [village fibre fees](/guides/village).",
      },
      {
        q: "Will switching cut the connection?",
        a: "Broadband cannot port a number. Installing the new line before you stop the old one is usually the steadier path. Steps: [switching broadband](/guides/switch-broadband).",
      },
      {
        q: "How do I check my estate?",
        a: "Open [fibre compare](/plans?cat=broadband) and pick the housing type, or type the estate as described in the [estate filter](/guides/estate-filter). The carrier confirms coverage and the final fee.",
      },
    ],
  },
  {
    slug: "home5g",
    minutes: 8,
    category: "home5g",
    seoTitle: "5G家居寬頻點揀｜免拉線月費同覆蓋注意｜齊Quote",
    h1: "香港 5G 家居點揀：免拉線，速度視現場",
    description:
      "2026年10月可以比較5G家居寬頻月費。免拉線、隨插即用，啱未有光纖、租樓、村屋，唔好當固定光纖替代。想知適唔適合，先查覆蓋。數據上限同訊號以電訊商確認為準。",
    title: "香港 5G 家居點揀：免拉線，速度視現場",
    excerpt: "插電路由器就用。啱未有光纖、租樓或者趕時間；唔好當固定光纖替代。",
    titleEn: "Hong Kong 5G home: no cabling, speed depends on the site",
    excerptEn: "Plug in a router. Useful when fibre is not ready. Not a guaranteed fixed line.",
    descriptionEn:
      "Hong Kong 5G home uses a mobile network for Wi-Fi. Fast to install, but speed depends on the signal and some plans have a data cap. Confirm with the carrier.",
    h1En: "Hong Kong 5G home: no cabling, speed depends on the site",
    published: "2026-09-09",
    modified: "2026-11-29",
    opening: [
      {
        text: "5G 家居寬頻邊間好，唔可以一句話斷定；要先查你個地址嘅覆蓋同訊號，再對計劃卡嘅牌面月費、合約同數據上限。",
      },
      {
        text: "呢頁講 5G 家居寬頻（免拉線、插電路由器），唔係手機 5G 上台，亦唔好當固定光纖替代。",
      },
      {
        text: "數據上限同覆蓋要以電訊商確認為準；用量用完之後點算，見 [5G 家居數據上限同公平使用](/guides/home5g-data-cap)。",
      },
      { text: "插電路由器就用。啱未有光纖、租樓或者趕時間；唔好當固定光纖替代。" },
      {
        text: "齊Quote 唔係電訊商官網、附屬機構或官方客服；用公開市場資料、按同一標準整理，用家自己比較、自己揀計劃。經本站查詢或轉介申請唔會另收費；報酬披露見頁尾。所列月費、數據上限同合約條款僅供參考，一律以電訊商公佈及你同電訊商簽署嘅合約為準。",
      },
    ],
    related: [
      "home5g-data-cap",
      "fiber-vs-5g",
      "village",
      "fiber",
      "is-1000m-enough",
      "hk-telecom-broadband-price-comparison",
      "new-estate-intake-broadband-timeline",
    ],
    plans: [
      { href: "/plans?cat=home5g", label: "去 5G 家居格價" },
      { href: "/plans?cat=broadband", label: "去光纖格價" },
    ],
    estates: [
      { href: "/estates", label: "屋苑目錄" },
      { href: "/guides/village", label: "村屋點算" },
    ],
    body: [
      {
        heading: "5G 家居唔係光纖",
        paragraphs: [
          "5G 家居用流動網絡開家用 Wi-Fi：插電、擺好路由器，就開到熱點。唔使穿牆拉線，安裝通常快過等師傅。速度同穩定度跟現場訊號、室內擺位、附近用量走，而唔係跟一條固定光纖。",
          "報價時仍然要填屋苑或者街道。訊號同可唔可以申請，都視現場，唔好假設全港每個地址都一樣。想兩邊對，見 [光纖同 5G 家居點揀](/guides/fiber-vs-5g)。",
        ],
      },
      {
        heading: "適合邊種情況",
        paragraphs: [
          "未有光纖、租樓、趕住上網，或者等光纖期間當後備，5G 家居先有機會。村屋／丁屋如果入線困難，亦常見一齊比較。長住、要穩定上傳、長開鏡頭開會，仍然優先問光纖——如果現場裝到。",
        ],
        table: {
          caption: "邊種情況先睇 5G 家居",
          headers: ["情況", "點揀"],
          rows: [
            {
              label: "租樓／趕時間",
              value: "插電就用，唔使等穿牆。業主唔批准拉線時常見選擇。",
              href: "/guides/fiber-vs-5g",
            },
            {
              label: "未有光纖／等安裝",
              value: "可以當過渡。有光纖之後，多數人會轉返固定線。",
              href: "/guides/fiber",
            },
            {
              label: "村屋／丁屋",
              value: "入線視現場。光纖同 5G 家居一齊問，需要就約視察。",
              href: "/guides/village",
            },
            {
              label: "長住要穩",
              value: "優先問光纖。5G 家居適合後備，唔好當固定線替代。",
              href: "/guides/fiber",
            },
          ],
        },
      },
      {
        heading: "數據上限同速度",
        paragraphs: [
          "部分計劃有高速數據上限，用完會降速或者降低優先權。繁忙時間、附近用戶多、室內擺位差，體感都會變。廣告上嘅「最高速度」唔等於你屋企每個鐘都係嗰個數。",
          "比較時一齊睇：月費、合約、高速數據用量、包定租路由器、冷靜期。詳情見 [月費以外](/guides/contract-fees)。五間電訊商各一張代表計劃卡，同計劃卡同一行，見 [5G 家居數據上限同公平使用](/guides/home5g-data-cap)。",
        ],
      },
      {
        heading: "2027 格價時要分清嘅幾件事",
        paragraphs: [
          "5G 家居免拉線、插電就用，啱未有光纖、租樓、趕時間，或者等固網期間做後備；速度同穩定性視現場訊號，唔好當固定光纖替代。格價時唔好只睇牌面一個月費數字：同一電訊商可以同時有淨 SIM（自備 Router）同包機／租機計劃，合約期亦常見 24 至 48 個月，唔係無合約月費。高速數據上限、用完之後點算，見 [5G 家居數據上限同公平使用](/guides/home5g-data-cap)。比較牌面月費、合約同包機條件，開 [5G 家居格價](/plans?cat=home5g)；若單位有機會拉光纖，一併睇 [香港光纖點揀](/guides/fiber) 同 [光纖格價](/plans?cat=broadband)。",
          "5G 家居計劃要並排睇牌面月費、合約期、高速數據上限、Router 係自備、租借定送出、同用完之後點寫。齊Quote 計劃卡用牌面月費做引用；免月費、回贈、預繳要另外計真實平均月費，見 [寬頻合約總成本點計](/guides/broadband-total-cost)，平均月費唔取代站內引用。",
          "站內可見嘅牌面例子（唔係全港劃一價，亦唔係排行）：[中國移動香港 HK$88／48 個月／350GB](/plans/cmhk-home5g-350-48-88)，各樓類可用；[3香港 HK$138／48 個月真無限](/plans/three-home5g-unlimited-48-138-public)，只限公屋／居屋，唔適用私人樓宇及村屋；[3香港 HK$158／30 個月真無限](/plans/three-home5g-b-158)，各樓類可用。完整檔位以 [5G 家居格價](/plans?cat=home5g) 當時目錄為準。系列總樞紐見 [2027 香港電訊及寬頻月費比較](/guides/hk-telecom-broadband-price-comparison)。",
        ],
      },
      {
        heading: "淨 SIM、包機，同完約要唔要還 Router",
        flow: [
          {
            kind: "p",
            text: "市場上主要有三類，簽約前要喺計劃卡同合約對清楚，唔好只睇一個月費數字：",
          },
          {
            kind: "ul",
            items: [
              "**淨 SIM：** 月費通常唔包 5G Router，要自備合規格機。目錄可見例如數碼通齋 SIM 計劃；唔好把淨 SIM 價理解成已經包機。",
              "**租借／包機、完約或須歸還：** 月費已包指定 Router，但完約可能要連配件一齊還。中國移動香港多檔寫「租借 Wi-Fi 7 路由器」。遺失或損壞點計、要唔要賠償，以該份合約為準。",
              "**送機、計劃標明免還：** 個別計劃寫「送指定路由器」或「免還機」，例如目錄可見部分 3香港 48 個月計劃。係咪真係免還，仍以合約原文為準。",
            ],
          },
          {
            kind: "p",
            text: "自備機、租機同送機嘅實際開支可以差一截；差幾多要按你揀嗰張計劃卡計，並以電訊商確認為準。",
          },
        ],
        paragraphs: [],
      },
      {
        heading: "合約期唔係無合約：唔好用嚟頂一兩個月",
        paragraphs: [
          "主流 5G 家居計劃有固定合約期，目錄可見 12、24、30、36、48 個月等，並非無合約月費。若只係裝修或者等師傅上門嗰一兩個月，先問有冇無合約預付數據卡或者其他短期方法，唔好為咗過渡而簽一張長年期 5G 家居合約。",
          "若你係等新屋入伙先裝固網，可先睇 [新入伙屋苑寬頻](/new-intake)。收樓時間表見 [2027 新入伙屋苑寬頻](/guides/new-estate-intake-broadband-timeline)。",
        ],
      },
      {
        heading: "搬屋帶走部機之前，先問地址點改",
        paragraphs: [
          "帶走部機唔等於地址登記自動跟住走。簽約前問：可唔可以改使用地址、有冇次數限制、固網嗰種搬遷費係咪適用。部分 3香港計劃卡寫「不鎖定地區，可隨時搬遷」，仍然以該份合約為準。村屋兩邊一齊比較，見[村屋光纖點算](/guides/village)。",
        ],
      },
      {
        heading: "簽約前喺擺機位置試繁忙時段訊號",
        paragraphs: [
          "流動網絡受基站距離、樓層、室內擺位同繁忙程度影響，同一個屋苑唔同朝向都可以差好遠。簽約前最好喺部 Router 準備擺嘅位置，揀附近用量較高嘅時段（例如平日夜晚）試訊號；一次測試只係參考，唔保證之後每個鐘都一樣。要唔要先達某個下載速度先簽約，由你同現場情況決定，並以你同電訊商確認嘅條款為準。",
          "「冷靜期」同「免費試用」唔係同一句。目錄可見部分計劃寫 7 日或 14 日冷靜期；香港寬頻 5G 家居計劃卡另有「7 日免費試用」字樣。有冇試用、點先算訊號欠佳、可唔可以退，要以該計劃條款為準，唔好假設所有 5G 家居都有 7 日試用退款。",
        ],
      },
      {
        heading: "同光纖點揀",
        paragraphs: [
          "可以拉光纖就優先光纖。拉唔到、要即日上網，先睇 5G 家居。預算夠可以兩條線：光纖主用、5G 後備。村屋兩邊都可能要問，見 [村屋寬頻點算](/guides/village)、[實地視察同測 5G](/guides/village)。",
        ],
        table: {
          caption: "光纖 vs 5G 家居",
          headers: ["方案", "重點"],
          rows: [
            {
              label: "光纖",
              value: "固定線、延遲低。要穿牆同預約師傅，舊樓或業主唔同意可能裝唔到。",
              href: "/guides/fiber",
            },
            {
              label: "5G 家居",
              value: "免拉線、安裝快。速度視訊號，部分計劃有高速數據上限。",
              href: "/guides/fiber-vs-5g",
            },
          ],
        },
      },
      {
        heading: "下一步",
        paragraphs: [
          "開 [5G 家居格價](/plans?cat=home5g)，填地址對牌面月費、合約、數據上限同 Router 條款，再用 WhatsApp 6309 9966 查核你個地址嘅覆蓋同條款原文。可以拉線就一併睇 [光纖格價](/plans?cat=broadband)。若要用 WhatsApp，講低地區、屋苑或街道、樓類，同埋你想對比嘅合約期、係咪需要包 Router，就得。電郵：info@chaiquote.hk。",
          "延伸閱讀：[寬頻合約總成本點計](/guides/broadband-total-cost)、[5G 家居數據上限同公平使用](/guides/home5g-data-cap)、[5G家居定光纖](/guides/fiber-vs-5g)、[村屋光纖點算](/guides/village)、[新入伙屋苑寬頻](/new-intake)、[2027 新入伙收樓時間表](/guides/new-estate-intake-broadband-timeline)、[2027 電訊及寬頻月費比較](/guides/hk-telecom-broadband-price-comparison)。",
          DISCLAIMER,
        ],
      },
    ],
    bodyEn: [
      {
        heading: "5G home is not fibre",
        paragraphs: [
          "5G home is a plug-in router on the mobile network. Install is usually faster than waiting for a technician, but speed follows the local signal.",
        ],
      },
      {
        heading: "When it fits",
        paragraphs: [
          "Useful for rentals, sites without fibre, and as a stopgap. Village houses often compare both. For a long stay with stable uploads, ask about fibre first.",
        ],
        table: {
          caption: "When to look at 5G home",
          headers: ["Situation", "How to choose"],
          rows: [
            {
              label: "Rental / in a hurry",
              value: "Plug in. Common when the landlord will not allow cabling.",
              href: "/guides/fiber-vs-5g",
            },
            {
              label: "No fibre yet",
              value: "A stopgap. Many people switch to a fixed line later.",
              href: "/guides/fiber",
            },
            {
              label: "Village house",
              value: "Coverage is site-by-site. Compare fibre and 5G home together.",
              href: "/guides/village",
            },
            {
              label: "Long stay, need stability",
              value: "Ask for fibre first. Treat 5G home as backup.",
              href: "/guides/fiber",
            },
          ],
        },
      },
      {
        heading: "Data caps and speed",
        paragraphs: [
          "Some plans cap high-speed data, then slow down or deprioritise. Peak hours and indoor placement also change the feel.",
        ],
      },
      {
        heading: "What to separate when you compare in 2027",
        paragraphs: [
          "This is not a fully verified price table.",
          "ChaiQuote is not a carrier website, subsidiary or official customer service. It arranges public market information to one standard so you can compare and choose. Enquiries and referred applications through this site are not charged an extra fee; remuneration disclosure is in the footer. Listed fees, data caps and contract terms are for reference only. The carrier’s notice and the contract you sign prevail.",
          "5G home needs no cable and works when you plug it in. It fits where fibre is not ready, for a rental, when you are in a hurry, or as a backup while you wait. Speed depends on the signal on site. It is not a substitute for fixed fibre. The same carrier can offer a SIM-only plan and a router bundle, and terms of 24 to 48 months are common. It is not a no-contract monthly fee. Data caps: [5G home data cap and fair use](/guides/home5g-data-cap). Compare labelled fees on [5G home plans](/plans?cat=home5g). If a line can be pulled in, also see [how to choose fibre](/guides/fiber) and [fibre plans](/plans?cat=broadband).",
          "Read the labelled fee, the term, the high-speed allowance, whether the router is yours, rented or gifted, and what the contract says after the allowance. Plan cards quote the labelled fee. Free months, rebates and prepayment go into your own average on [total contract cost](/guides/broadband-total-cost). That average does not replace the labelled fee.",
          "Published examples to re-check before citing, not a territory-wide price and not a ranking: [CMHK HK$88 / 48 months / 350GB](/plans/cmhk-home5g-350-48-88), all housing types; [3 Hong Kong unlimited HK$138 / 48 months](/plans/three-home5g-unlimited-48-138-public), public housing and HOS only, not private buildings or village houses; [3 Hong Kong unlimited HK$158 / 30 months](/plans/three-home5g-b-158), all housing types. The full list is the [5G home catalogue](/plans?cat=home5g). Series hub: [2027 fee comparison](/guides/hk-telecom-broadband-price-comparison).",
        ],
      },
      {
        heading: "SIM-only, a bundled router, and whether you return it",
        paragraphs: [
          "Three kinds show up. Read the plan card and the contract. Do not stop at one monthly figure.",
          "SIM-only: the fee usually does not include a 5G router. You bring a compatible one. The catalogue includes a SmarTone SIM-only plan. Do not read a SIM-only fee as if a router were included.",
          "Rented or bundled, and you may have to return it: the fee includes a named router, and the contract may require the accessories back. Several CMHK plans say “rent a Wi-Fi 7 router”. Loss and damage follow that contract. This page states no flat compensation amount.",
          "Gifted, or the plan says you do not return it: some plans say “router included” or “no return”, including some 3 Hong Kong 48-month plans in the catalogue. Whether that is really no-return follows the contract.",
          "Bringing your own router, renting one, or receiving one can change what you spend. The gap depends on the card you pick. This page states no flat monthly difference and no router street price.",
        ],
      },
      {
        heading: "There is a contract term: do not use it for a month or two",
        paragraphs: [
          "Mainstream 5G home plans have a fixed term. The catalogue shows 12, 24, 30, 36 and 48 months, among others. It is not a no-contract monthly fee. If you only need a month or two while decorating or waiting for a technician, ask about a no-contract prepaid data SIM. Do not sign a long 5G home contract as a bridge.",
          "If you are waiting to move into a new estate before fibre is installed, start with [new-intake estates](/new-intake). The handover timeline is [2027 new-estate broadband](/guides/new-estate-intake-broadband-timeline).",
        ],
      },
      {
        heading: "Before you take the router to a new address, ask how the address is updated",
        paragraphs: [
          "Taking the router with you does not mean the registered address follows automatically. Ask whether the service address can be changed, whether there is a limit on how often, and whether a fibre-style relocation fee applies. Some 3 Hong Kong plan cards say the area is not locked and you can move. The contract still prevails. Compare village fibre as well: [village broadband](/guides/village).",
        ],
      },
      {
        heading: "Test the signal where the router will sit, at a busy hour",
        paragraphs: [
          "Mobile coverage changes with distance from the site, the floor, indoor placement and how busy the network is. Two flats in the same estate can differ. Before you sign, test where the router will sit, at a busy time such as a weekday evening. One test is a reference. It does not guarantee every hour afterwards. This page sets no speed threshold you must hit before signing.",
          "A cooling-off period and a free trial are not the same sentence. Some catalogue plans write a 7-day or 14-day cooling-off period. The HKBN 5G home card also says “7-day free trial”. Whether a trial exists, what counts as a poor signal, and whether you can return the service follow that plan. Do not assume every 5G home plan has a 7-day refund trial.",
        ],
      },
      {
        heading: "Fibre or 5G home",
        paragraphs: [
          "If fibre can be installed, pick fibre. If not, or you need internet today, look at 5G home. See [fibre vs 5G home](/guides/fiber-vs-5g).",
        ],
        table: {
          caption: "Fibre vs 5G home",
          headers: ["Option", "Notes"],
          rows: [
            {
              label: "Fibre",
              value: "Fixed line, low latency. Needs a technician and building access.",
              href: "/guides/fiber",
            },
            {
              label: "5G home",
              value: "No cabling. Speed depends on signal; some plans have a data cap.",
              href: "/guides/fiber-vs-5g",
            },
          ],
        },
      },
      {
        heading: "Next step",
        paragraphs: [
          "Open [5G home plans](/plans?cat=home5g), enter the address, and check the labelled fee, the term, the data cap and the router clause on WhatsApp 6309 9966. If a line can be pulled in, also see [fibre plans](/plans?cat=broadband). Say the district, estate or street, housing type, the term you want, and whether you need a router. Email: info@chaiquote.hk.",
          "Further reading: [total contract cost](/guides/broadband-total-cost), [data caps](/guides/home5g-data-cap), [fibre or 5G home](/guides/fiber-vs-5g), [village broadband](/guides/village), [new-intake estates](/new-intake), [2027 intake timeline](/guides/new-estate-intake-broadband-timeline), [2027 fee hub](/guides/hk-telecom-broadband-price-comparison).",
        ],
      },
    ],
    faq: [
      {
        q: "5G 家居同光纖有咩分別？",
        a: "光纖係固定線，延遲低，要穿牆同預約師傅。5G 家居用流動網絡，插電就用，速度視現場訊號。可以拉光纖就優先光纖。詳見 [光纖同 5G 家居點揀](/guides/fiber-vs-5g)。",
      },
      {
        q: "5G 家居有冇數據上限？",
        a: "部分計劃有高速數據用量，用完會降速或降低優先權。比較時一齊睇月費、合約同路由器係包定租。實際條款以電訊商確認為準。",
      },
      {
        q: "村屋可唔可以申請 5G 家居？",
        a: "好多時可以問，但訊號同可唔可以申請都視現場，唔好假設條村一定得。光纖同 5G 家居一齊比較，需要就約視察。見 [村屋寬頻點算](/guides/village)。",
      },
      {
        q: "5G 家居速度穩唔穩？",
        a: "繁忙時間、附近用戶多、室內擺位差，速度同穩定度都會變。長開鏡頭開會或者大量上傳，優先仍然係光纖（如果裝到）。",
      },
      {
        q: "點樣查核 5G 家居報價？",
        a: "喺齊Quote 填地址，開 [5G 家居格價](/plans?cat=home5g)，再用 WhatsApp 查核。覆蓋、數據上限同月費以電訊商確認為準。",
      },
      {
        q: "5G 家居寬頻幾錢？邊間好？",
        a: "唔可以一句話斷定邊間好，亦唔好用一張全港劃一價去估。要先查你個地址嘅覆蓋同訊號，再對計劃卡嘅牌面月費、合約同數據上限。呢頁講 5G 家居寬頻，唔係手機 5G 上台。數據上限同覆蓋要以電訊商確認為準。用量用完之後點算，見 [5G 家居數據上限同公平使用](/guides/home5g-data-cap)。",
      },
      {
        q: "5G 家居寬頻有冇合約期？可唔可以只用一兩個月就停？",
        a: "主流 5G 家居計劃設有固定合約期，目錄可見 12 至 48 個月等，並非無合約月費計劃。若只係等固網安裝嗰一兩個月，應先問短期或者無合約方法，唔好為過渡而簽長年期合約。實際合約期同提前終止條款，以電訊商確認為準。",
      },
      {
        q: "簽 5G 家居寬頻包唔包 5G 路由器？完約後要唔要還機？",
        a: "視乎計劃而定，主要分三類：淨 SIM（須自備合規格 5G Router）；租借或包機（完約可能要歸還，以合約為準）；送機或計劃標明免還。比較時一齊睇牌面月費同 Router 條款，唔好只睇一個月費數字。實際以計劃卡同電訊商合約為準。",
      },
      {
        q: "租樓搬屋用 5G 家居寬頻，搬去新地址要唔要收搬遷費？",
        a: "5G 家居免拉光纖入屋，搬屋時好多時可以帶走路由器插電再用，同固網要重新拉線唔同。部分計劃會登記使用地址，或者限制更改次數，搬前要核對條款。有冇搬遷費、點更新地址，以電訊商確認為準。",
      },
    ],
    faqEn: [
      {
        q: "How is 5G home different from fibre?",
        a: "Fibre is a fixed line. 5G home is wireless. If fibre can be installed, pick fibre. See [fibre vs 5G home](/guides/fiber-vs-5g).",
      },
      {
        q: "Does 5G home have a data cap?",
        a: "Some plans cap high-speed data, then slow down. Confirm the contract with the carrier.",
      },
      {
        q: "Can a village house apply?",
        a: "Often you can ask, but signal is site-by-site. See [village broadband](/guides/village).",
      },
      {
        q: "Is the speed stable?",
        a: "Peak hours and indoor placement change it. For stable uploads, ask about fibre first.",
      },
      {
        q: "How do I check a quote?",
        a: "Open the [5G home compare page](/plans?cat=home5g) and confirm on WhatsApp.",
      },
      {
        q: "How much is 5G home broadband, and which one is right?",
        a: "No single sentence can say which plan is right, and there is no territory-wide price to estimate from. Check coverage and signal at your address, then the labelled fee, the term and the data cap on the plan card. This page is 5G home broadband, not a mobile 5G plan. The carrier confirms the data cap and coverage. What happens after the allowance is on the [5G home data-cap guide](/guides/home5g-data-cap).",
      },
      {
        q: "Does 5G home broadband have a contract term? Can I stop after a month or two?",
        a: "Mainstream 5G home plans have a fixed term. The catalogue shows 12 to 48 months, among others. They are not no-contract monthly plans. If you are only waiting a month or two for fibre, ask about a short-term or no-contract option. Do not sign a long contract as a bridge. The term and any early-exit clause are confirmed by the carrier.",
      },
      {
        q: "Does a 5G home plan include a router, and do I return it?",
        a: "It depends on the plan. Three kinds: SIM-only (you bring a compatible 5G router); rented or bundled (you may have to return it; follow the contract); gifted, or the plan says you do not return it. Compare the labelled fee and the router clause together. The plan card and the carrier’s contract prevail.",
      },
      {
        q: "If I rent and later move, does 5G home charge a relocation fee?",
        a: "5G home does not pull fibre into the flat. You can often take the router and plug it in at the new address, which is different from recabling a fixed line. Some plans register a service address or limit how often you can change it. Whether there is a relocation fee, and how the address is updated, is confirmed by the carrier.",
      },
    ],
  },
  {
    slug: "mobile",
    minutes: 8,
    category: "mobile",
    seoTitle: "香港手機月費攻略｜4G 5G 大灣區轉台｜齊Quote",
    h1: "香港手機月費點揀：先分本地、5G、大灣區",
    description:
      "香港手機月費唔好一睇標價。先分本地數據、4G／5G，再決定大灣區同轉台。攜號轉台唔好提早取消舊約。實際月費、數據、轉台優惠同生效日以電訊商確認為準。",
    title: "香港手機月費點揀：先分本地、5G、大灣區",
    excerpt: "本地夠用先加漫遊或者大灣區。轉台見攜號轉台攻略。",
    titleEn: "Hong Kong mobile plans: local, 5G, then Greater Bay Area",
    excerptEn: "Cover local data first, then roaming or GBA. See the port-in guide to switch numbers.",
    descriptionEn:
      "Compare local data, 4G/5G, Greater Bay Area usage and port-in notes. Real plans are on the mobile compare page. The carrier confirms fees and activation.",
    h1En: "Hong Kong mobile plans: local data first, then 5G and GBA",
    published: "2026-09-09",
    modified: "2026-11-24",
    opening: [
      { text: "呢頁講手機 5G／4G 上台同月費點揀，唔係 5G 家居寬頻。" },
      {
        text: "5G 上台優惠要先睇本地數據、合約期、行政費，同你部手機係唔係支援 5G，再對計劃卡；實際月費、數據同優惠以電訊商確認為準。",
      },
      {
        text: "攜號轉台要問生效日同行政費，唔好提早自己取消舊約；流程見[攜號轉台點樣做](/guides/port-in)。",
      },
      { text: "本地夠用先加漫遊或者大灣區。轉台見攜號轉台攻略。" },
    ],
    related: ["port-in", "gba-mobile", "contract-fees", "fiber-vs-5g"],
    plans: [{ href: "/plans?cat=mobile", label: "去手機格價" }],
    estates: [
      { href: "/estates", label: "屋苑目錄" },
      { href: "/guides/port-in", label: "攜號轉台" },
    ],
    body: [
      {
        heading: "先睇本地夠唔夠",
        paragraphs: [
          "揀手機月費，第一步係本地數據同網絡世代（4G／5G），而唔係先加一堆漫遊。日常通勤、短片、地圖，多數人用本地用量就處理到。用量好大、成日出外，先考慮更高本地 GB 或者 5G 優先。",
          "實際計劃見 [手機格價](/plans?cat=mobile)。月費以外仲有行政費、預繳、合約，見 [月費以外](/guides/contract-fees)。",
        ],
      },
      {
        heading: "4G 同 5G 點分",
        paragraphs: [
          "5G 喺覆蓋得到嘅地方，下載同低延遲通常好過 4G，但月費同手機都要支援。覆蓋唔到 5G 嘅地方，張卡會跌返 4G。唔好只睇「5G」兩個字，要問實際覆蓋同本地 GB。",
        ],
        table: {
          caption: "4G 同 5G",
          headers: ["網絡", "點揀"],
          rows: [
            {
              label: "4G／4.5G",
              value: "日常短片、地圖、通訊夠用。月費通常較入門。",
              href: "/plans?cat=mobile",
            },
            {
              label: "5G",
              value: "覆蓋得到先有體感分別。用量大、要低延遲先值得加。",
              href: "/plans?cat=mobile",
            },
          ],
        },
      },
      {
        heading: "大灣區同漫遊",
        paragraphs: [
          "大灣區、內地數據係額外一層：邊度用、點計額度、會唔會另收費，要睇條款，唔好當「無限中國」。本地 GB 同跨境 GB 好多時分開計。詳情見 [大灣區手機計劃要注意咩](/guides/gba-mobile)。",
        ],
        table: {
          caption: "本地、大灣區、轉台",
          headers: ["項目", "重點"],
          rows: [
            {
              label: "本地數據",
              value: "日常用量嘅底。先夠本地，先加跨境。",
              href: "/plans?cat=mobile",
            },
            {
              label: "大灣區",
              value: "指定區域同額度，用完可能降速或另收費。",
              href: "/guides/gba-mobile",
            },
            {
              label: "攜號轉台",
              value: "留舊號碼轉去新台。唔好提早自己取消舊約。",
              href: "/guides/port-in",
            },
          ],
        },
      },
      {
        heading: "轉台",
        paragraphs: [
          "想留舊號碼，用攜號轉台，而唔好自己提早取消舊約。新 SIM 未生效前，舊卡仍然用得。流程、生效同行政費見 [攜號轉台點樣做](/guides/port-in)。",
          "寬頻轉台同手機唔同：寬頻唔能夠攜號過台，見 [轉寬頻點樣減少斷網](/guides/switch-broadband)。",
        ],
      },
      {
        heading: "下一步",
        paragraphs: [
          "開 [手機格價](/plans?cat=mobile)，用 WhatsApp 查核報價。實際月費、數據同轉台優惠以電訊商確認為準。",
        ],
      },
    ],
    bodyEn: [
      {
        heading: "Local data first",
        paragraphs: [
          "Cover local 4G/5G usage first, then add Greater Bay Area or roaming if you need it.",
        ],
      },
      {
        heading: "4G vs 5G",
        paragraphs: [
          "5G is faster where coverage exists. The phone must support it. Outside 5G areas the SIM falls back to 4G.",
        ],
        table: {
          caption: "4G and 5G",
          headers: ["Network", "How to choose"],
          rows: [
            {
              label: "4G / 4.5G",
              value: "Enough for clips, maps and chat. Usually the cheaper start.",
              href: "/plans?cat=mobile",
            },
            {
              label: "5G",
              value: "Worth it for heavy use and lower latency, where coverage exists.",
              href: "/plans?cat=mobile",
            },
          ],
        },
      },
      {
        heading: "Greater Bay Area and roaming",
        paragraphs: [
          "Local and GBA quotas are often separate. Do not treat it as unlimited China data. See [GBA mobile](/guides/gba-mobile).",
        ],
        table: {
          caption: "Local, GBA, port-in",
          headers: ["Item", "Notes"],
          rows: [
            {
              label: "Local data",
              value: "The base. Cover local use before adding cross-border data.",
              href: "/plans?cat=mobile",
            },
            {
              label: "Greater Bay Area",
              value: "A defined zone and quota. Extra fees may apply after the cap.",
              href: "/guides/gba-mobile",
            },
            {
              label: "Port-in",
              value: "Keep your number. Do not cancel the old contract early.",
              href: "/guides/port-in",
            },
          ],
        },
      },
      {
        heading: "Switching",
        paragraphs: [
          "Use number porting to keep your number. See [port-in](/guides/port-in).",
        ],
      },
      {
        heading: "Next step",
        paragraphs: [
          "Open the [mobile compare page](/plans?cat=mobile) and confirm on WhatsApp.",
        ],
      },
    ],
    faq: [
      {
        q: "揀手機月費要先睇咩？",
        a: "先睇本地數據同 4G／5G，夠用先加漫遊或者大灣區。實際計劃見 [手機格價](/plans?cat=mobile)。",
      },
      {
        q: "4G 同 5G 差喺邊？",
        a: "5G 喺覆蓋得到嘅地方下載同低延遲通常好過 4G，但手機同月費都要支援。覆蓋唔到會跌返 4G。",
      },
      {
        q: "大灣區數據係咪無限用內地？",
        a: "唔係。通常有指定區域同額度，本地同跨境好多時分開計。用完可能降速或另收費。見 [大灣區手機計劃](/guides/gba-mobile)。",
      },
      {
        q: "攜號轉台會唔會斷線？",
        a: "新 SIM 未生效前，舊卡仍然用得。唔好提早自己取消舊約。流程見 [攜號轉台點樣做](/guides/port-in)。",
      },
      {
        q: "點樣比較手機報價？",
        a: "開 [手機格價](/plans?cat=mobile)，再用 WhatsApp 查核。月費、數據同轉台優惠以電訊商確認為準。",
      },
      {
        q: "5G 上台有咩優惠？",
        a: "呢條係手機上台，唔係 5G 家居寬頻。優惠要先睇本地數據、合約期、行政費，同手機係唔係支援 5G，再對計劃卡；實際月費、數據、轉台優惠同生效日以電訊商確認為準。",
      },
      {
        q: "攜號轉台點樣比較？",
        a: "唔可以一句話斷定邊間適合。要先問舊約完約日、新台生效日同行政費，唔好提早自己取消舊約。流程見[攜號轉台點樣做](/guides/port-in)。實際安排以電訊商確認為準。",
      },
    ],
    faqEn: [
      {
        q: "What should I check first on a mobile plan?",
        a: "Local data and 4G/5G first, then GBA or roaming. See the [mobile compare page](/plans?cat=mobile).",
      },
      {
        q: "What is the difference between 4G and 5G?",
        a: "5G is faster where coverage exists. Outside those areas the SIM falls back to 4G.",
      },
      {
        q: "Is Greater Bay Area data unlimited in the mainland?",
        a: "No. It is a defined zone and quota. See [GBA mobile](/guides/gba-mobile).",
      },
      {
        q: "Will porting my number cut service?",
        a: "Keep the old SIM until the new one is active. See [port-in](/guides/port-in).",
      },
      {
        q: "How do I compare quotes?",
        a: "Open the [mobile compare page](/plans?cat=mobile) and confirm on WhatsApp.",
      },
    ],
  },
  {
    slug: "business",
    minutes: 8,
    category: "business",
    seoTitle: "香港商業寬頻攻略｜店舖寫字樓點申請｜齊Quote",
    h1: "香港商業寬頻點揀：店舖同寫字樓唔好用家居計劃",
    description:
      "香港店舖、寫字樓、工作室要用商業寬頻，唔好用家居公屋價去舖頭申請。固定 IP、安裝窗口、商業登記都要問清楚。月費、覆蓋同安裝期以電訊商確認為準。",
    title: "香港商業寬頻點揀：店舖同寫字樓唔好用家居計劃",
    excerpt: "舖址、商業登記、固定 IP 同支援時間，都同家居計劃唔同。",
    titleEn: "Hong Kong business broadband: do not use a home plan for a shop",
    excerptEn: "Shop and office lines need a business address, and often a static IP.",
    descriptionEn:
      "Hong Kong shops and offices need business fibre. Address, static IP, install window and support differ from home plans. Confirm against the commercial address.",
    h1En: "Hong Kong business broadband: shops and offices should not use home plans",
    published: "2026-09-09",
    modified: "2026-12-03",
    related: ["contract-fees", "fiber", "switch-broadband"],
    plans: [{ href: "/plans?cat=business", label: "去商業寬頻格價" }],
    estates: [{ href: "/estates", label: "屋苑目錄" }],
    inquiry: { estate: "商業寬頻" },
    body: [
      {
        heading: "點解唔能直接用家居價",
        paragraphs: [
          "家居公屋／居屋計劃通常綁住宅地址。店舖、寫字樓、工作室要用商業寬頻。登記、合約、支援時間同安裝窗口都唔同，強行用家居價去舖頭，申請多數會被拒絕或者後期要改約。",
          "正確入口係 [商業寬頻格價](/plans?cat=business)，而唔係套用住宅篩選。",
        ],
      },
      {
        heading: "店舖、寫字樓、工作室",
        paragraphs: [
          "營業地址先決定入線同管理處批文。住宅地下改舖、工廈、商場舖，手續都可以唔同。報價一定要寫營業地址，而唔係老闆屋企。申請文件見下面「報價前準備」。",
        ],
        table: {
          caption: "商用地址點分",
          headers: ["類型", "要問"],
          rows: [
            {
              label: "店舖／商場舖",
              value: "管理處批文、安裝窗口、非辦公時間可能另計。",
              href: "/guides/business#報價前準備",
            },
            {
              label: "寫字樓",
              value: "大廈電訊房、固定 IP、辦公時間支援較常見。",
              href: "/guides/business#固定IP、安裝、支援",
            },
            {
              label: "工作室／工廈",
              value: "入線同用途限制視大廈。先查覆蓋再補文件。",
              href: "/guides/business#報價前準備",
            },
          ],
        },
      },
      {
        heading: "固定 IP、安裝、支援",
        paragraphs: [
          "收銀機、VPN、鏡頭、郵件伺服器可能需要固定 IP，家居動態 IP 未必夠。1000M 起跳係常見起步，實際上傳同穩定度先對到日常營運。",
          "問安裝窗口同故障支援時間。商用地址好多時要配合商場或大廈管理。月費以外見 [安裝費、預繳、合約](/guides/contract-fees)。",
        ],
        table: {
          caption: "簽約前要問",
          headers: ["項目", "點問"],
          rows: [
            {
              label: "固定 IP",
              value: "收銀、VPN、鏡頭、郵件伺服器需唔需要。家居動態 IP 未必夠。",
              href: "/guides/business#固定IP、安裝、支援",
            },
            {
              label: "安裝窗口",
              value: "可唔可以配合非辦公時間，大廈／商場點批。",
              href: "/guides/business#固定IP、安裝、支援",
            },
            {
              label: "合約同終止",
              value: "合約期、提早終止、搬舖可唔可以跟約。",
              href: "/guides/contract-fees",
            },
          ],
        },
      },
      {
        heading: "報價前準備",
        paragraphs: [
          "申請前常見會問工商地址、商業登記、租約或者業權、負責人身分證明。實際清單視供應商。未齊件可以先查覆蓋，簽約前通常要補齊。同時問清楚需唔需要固定 IP、安裝期同故障支援時間。",
        ],
      },
      {
        heading: "下一步",
        paragraphs: [
          "開 [商業寬頻格價](/plans?cat=business)。WhatsApp 查核報價可預填「商業寬頻」。",
          DISCLAIMER,
        ],
      },
    ],
    bodyEn: [
      {
        heading: "Do not use a home plan",
        paragraphs: [
          "Shops and offices need a business address and contract. Home public-housing rates usually cannot be used.",
        ],
      },
      {
        heading: "Shops, offices, studios",
        paragraphs: [
          "Quote against the trading address. The application documents are in “Before you quote” below.",
        ],
        table: {
          caption: "Business addresses",
          headers: ["Type", "Ask about"],
          rows: [
            {
              label: "Shop",
              value: "Building access and install windows, especially in malls.",
              href: "/guides/business#Beforeyouquote",
            },
            {
              label: "Office",
              value: "Telecom room, static IP, support during office hours.",
              href: "/guides/business#StaticIP,install,support",
            },
            {
              label: "Studio / industrial",
              value: "Use limits vary by building. Check coverage first.",
              href: "/guides/business#Beforeyouquote",
            },
          ],
        },
      },
      {
        heading: "Static IP, install, support",
        paragraphs: [
          "Tills, VPN, cameras and mail servers may need a static IP. A home dynamic IP may not do. Ask about install windows and fault support. Out-of-hours visits may cost extra when the building or mall has to approve access.",
        ],
        table: {
          caption: "Ask before you sign",
          headers: ["Item", "What to ask"],
          rows: [
            {
              label: "Static IP",
              value: "Needed for tills, VPN, cameras or a mail server. Home dynamic IPs may not do.",
              href: "/guides/business#StaticIP,install,support",
            },
            {
              label: "Install window",
              value: "Can they work outside office hours? Who approves access?",
              href: "/guides/business#StaticIP,install,support",
            },
            {
              label: "Contract",
              value: "Term, early termination, and whether you can move the line.",
              href: "/guides/contract-fees",
            },
          ],
        },
      },
      {
        heading: "Before you quote",
        paragraphs: [
          "Have the business address, business registration, lease or title, and the responsible person’s ID ready. The exact list depends on the carrier. Coverage can be checked first; documents are usually needed to sign. Also ask about a static IP, the install window and fault support.",
        ],
      },
      {
        heading: "Next step",
        paragraphs: [
          "Open the [business compare page](/plans?cat=business). WhatsApp can be pre-filled with “商業寬頻”.",
        ],
      },
    ],
    faq: [
      {
        q: "舖頭可唔可以用家居寬頻計劃？",
        a: "多數唔得。家居公屋／居屋價綁住宅用途，舖頭要用商業寬頻。",
      },
      {
        q: "商業寬頻要唔要固定 IP？",
        a: "收銀機、VPN、鏡頭、郵件伺服器可能需要。家居動態 IP 未必夠。報價時一齊問。",
      },
      {
        q: "申請前要準備咩？",
        a: "工商地址、商業登記、租約或者業權、負責人身分證明係常見清單。實際清單視供應商。",
      },
      {
        q: "店舖 1000M 夠唔夠？",
        a: "1000M 起跳係常見起步。實際上傳、穩定度、固定 IP 先對到收銀同雲端。以現場同電訊商確認為準。",
      },
      {
        q: "點樣查核商業寬頻報價？",
        a: "開 [商業寬頻格價](/plans?cat=business)，WhatsApp 可預填「商業寬頻」。覆蓋、安裝期同月費以電訊商確認為準。",
      },
    ],
    faqEn: [
      {
        q: "Can a shop use a home broadband plan?",
        a: "Usually no. Home rates are tied to residential use. A shop needs a business broadband plan.",
      },
      {
        q: "Do I need a static IP?",
        a: "Tills, VPN, cameras and mail servers may need one. A home dynamic IP may not do. Ask when you quote.",
      },
      {
        q: "What should I prepare?",
        a: "A business address, business registration, lease or title, and the responsible person’s ID are common. The exact list depends on the carrier.",
      },
      {
        q: "Is 1000M enough for a shop?",
        a: "It is a common starting speed. Upload, stability and static IP matter more. Confirm with the carrier.",
      },
      {
        q: "How do I check a business quote?",
        a: "Open the [business compare page](/plans?cat=business) and confirm on WhatsApp.",
      },
    ],
  },
  {
    slug: "public-vs-hos",
    minutes: 7,
    category: "fiber",
    seoTitle: "公屋居屋寬頻分別｜點解唔共用一張價｜齊Quote",
    h1: "公屋居屋寬頻分別",
    description: "公屋居屋寬頻多數分開報價。同樣 1000M 都可能唔同計劃。村屋光纖又係另一套，唔好混用。",
    title: "公屋居屋寬頻分別",
    excerpt: "多數會唔同。批量合約同指定計劃，令公屋、居屋唔好共用一張價。",
    titleEn: "Do public housing and HOS pay different broadband fees?",
    excerptEn: "Usually yes. Carriers often file separate bulk plans.",
    descriptionEn: "Public housing and HOS broadband are usually quoted separately. Pick the right housing type; coverage is confirmed by the carrier.",
    h1En: "Do public housing and HOS broadband fees differ?",
    published: "2026-09-09",
    modified: "2026-10-05",
    related: ["fiber", "is-1000m-enough", "public-hos-fees", "estate-filter"],
    plans: [
      { href: "/plans?cat=broadband&housing=public", label: "公屋光纖計劃" },
      { href: "/plans?cat=broadband&housing=hos", label: "居屋光纖計劃" },
    ],
    estates: [
      { href: "/estates/tin-yiu", label: "天耀邨" },
      { href: "/estates/tin-shui", label: "天瑞邨" },
    ],
    body: [
      {
        heading: "結論：多數會唔同",
        paragraphs: [
          "會。公屋同居屋即使都係「1000M 光纖」，電訊商好多時用唔同計劃代碼、合約期同批量價。所以齊Quote 要你揀樓類：公屋頁唔應該見到只限私樓嘅價，居屋亦唔好用公屋價去對。",
          "呢個分別唔等於邊種樓一定平啲。個別屋苑、申請期、有冇指定供應商，都會令參考月費唔同。頁上數字只係市場記錄，唔係你地址嘅確認價。",
        ],
      },
      {
        heading: "點解要分開報價",
        paragraphs: [
          "屋邨同居屋屋苑成日有入場安排、指定供應商或者批量合約，安裝路經同管理處要求都可能同私樓唔同。電訊商按呢啲條件出計劃，先出現「公居屋一套、私樓一套」。",
          "村屋又再另一套，見 [村屋光纖](/guides/village)，唔好將公屋價套去丁屋。覆蓋同可唔可以拉線，仍然要電訊商確認，齊Quote 唔會寫死「一定有線」。",
        ],
      },
      {
        heading: "1000M 點樣睇，但唔好虛構覆蓋",
        paragraphs: [
          "用齊Quote 篩 [公屋光纖](/plans?cat=broadband&housing=public) 同 [居屋光纖](/plans?cat=broadband&housing=hos)，你會見到同一速度之下，供應商、合約、路由器同月費可以唔同。呢個係計劃邏輯，唔係話某一個邨已經確認裝到。站內列出嘅 1000M 例子見 [公屋／居屋 1000M 參考月費](/guides/public-hos-fees)。",
          "想對實樓，開屋苑頁，例如 [天耀邨](/estates/tin-yiu)、[天瑞邨](/estates/tin-shui)。呢啲頁只列出適用該樓類嘅參考計劃，仍然要查核報價。",
        ],
      },
      {
        heading: "點用齊Quote 揀樓類",
        paragraphs: [
          "首頁搜尋框輸入屋苑，系統會判斷公屋、居屋、私樓定村屋，再帶你去格價頁。步驟見 [齊Quote 點用屋苑篩](/guides/estate-filter)。你亦可以喺格價頁手動揀樓類。揀錯樓類，見到嘅月費就會唔啱你。",
          DISCLAIMER,
        ],
      },
    ],
    bodyEn: [
      {
        heading: "Usually different",
        paragraphs: [
          "Yes. Even when both are “1000M fibre”, carriers often use different plan codes, contract lengths and bulk rates. That is why ChaiQuote asks you to pick a housing type: a public-housing page should not show private-only fees, and HOS should not be compared against a public-housing price.",
          "The difference does not mean one type is always cheaper. Individual estates, application windows and nominated providers all change the listed fee. Numbers on the page are market records, not a confirmed price for your address.",
        ],
      },
      {
        heading: "Why they are quoted separately",
        paragraphs: [
          "Public estates and HOS courts often have bulk contracts, nominated providers, or building-office rules that differ from private blocks. Carriers issue plans against those conditions, which is why you see one set for public/HOS and another for private.",
          "Village houses are a third set. Do not apply a public-housing fee to a ding uk. Coverage and whether a line can be pulled still have to be confirmed by the carrier; ChaiQuote will not write that a line “definitely exists”.",
        ],
      },
      {
        heading: "How to read 1000M without inventing coverage",
        paragraphs: [
          "Filter [public fibre](/plans?cat=broadband&housing=public) and [HOS fibre](/plans?cat=broadband&housing=hos) and you will see different providers, contracts, routers and fees at the same speed. That is plan logic, not confirmation that a given estate can be installed. Listed 1000M examples: [public / HOS 1000M reference fees](/guides/public-hos-fees).",
          "To match a real building, open the estate page, for example [Tin Yiu Estate](/estates/tin-yiu) or [Tin Shui Estate](/estates/tin-shui). Those pages only list reference plans for that housing type. You still need to check the quote.",
        ],
      },
      {
        heading: "How to pick housing type on ChaiQuote",
        paragraphs: [
          "Type the estate on the home page. The site detects public housing, HOS, private or village house, then takes you to the compare page. Steps: [how to use the estate filter](/guides/estate-filter). You can also pick housing type by hand on the compare page. The wrong type shows the wrong fees.",
          DISCLAIMER_EN,
        ],
      },
    ],
  },
  {
    slug: "public-hos-fees",
    minutes: 6,
    category: "fiber",
    seoTitle: "公屋寬頻報價｜居屋1000M月費比較｜齊Quote",
    h1: "公屋／居屋 1000M 常見參考月費幾多？",
    description:
      "2026年10月公屋同居屋1000M唔係劃一價。呢頁用站內列出嘅參考月費，可以比較之後再查屋苑覆蓋。實際價錢以電訊商確認為準。",
    title: "公屋／居屋 1000M 常見參考月費幾多？",
    excerpt: "公屋寬頻月費唔係劃一價。下列係站內列出例子，僅供參考，唔代表你屋苑一定有。",
    titleEn: "Public / HOS 1000M: listed reference monthly fees",
    excerptEn: "Not one flat price. The examples below are listed on this site, for reference only — not a guarantee for your estate.",
    descriptionEn:
      "Public and HOS 1000M fibre is not one flat price. Examples below are listed on this site for reference only, not a guaranteed fee. Filter by housing type; coverage and fees are confirmed by the carrier.",
    h1En: "What are common listed 1000M fees for public / HOS housing?",
    published: "2026-09-11",
    modified: "2026-11-24",
    related: ["public-vs-hos", "home-broadband-2026", "private-1000-fees", "village", "estate-filter", "fiber", "switch-broadband", "is-1000m-enough", "tin-shui-wai", "sha-tin"],
    plans: [
      { href: "/plans?cat=broadband&housing=public", label: "公屋光纖計劃" },
      { href: "/plans?cat=broadband&housing=hos", label: "居屋光纖計劃" },
    ],
    estates: [
      { href: "/estates/tin-yiu", label: "天耀邨" },
      { href: "/estates", label: "屋苑目錄" },
      { href: "/guides/public-vs-hos", label: "公屋 vs 居屋" },
    ],
    body: [
      {
        heading: "唔係劃一價",
        paragraphs: [
          "公屋／居屋 1000M **唔係**全港劃一價。下列係**站內列出**例子，僅供參考。",
        ],
        table: {
          caption: "站內列出｜僅供參考",
          headers: ["計劃例子", "參考月費／合約"],
          rows: [
            {
              label: "有線 1000M（48 個月）",
              value: "HK$58／48 個月",
              href: "/plans/icable-ftth-1000-48m-58",
            },
            {
              label: "HGC 轉台 1000M",
              value: "HK$75／36 個月",
              href: "/plans/hgc-ftth-1000-public-36m",
            },
            {
              label: "CMHK 1000M",
              value: "HK$88／36 個月",
              href: "/plans/cmhk-ftth-2500",
            },
            {
              label: "HGC＋路由電話 1000M",
              value: "HK$89／39 個月",
              href: "/plans/hgc-ftth-1000-public-39m",
            },
            {
              label: "有線 1000M（36 個月）",
              value: "HK$93／36 個月",
              href: "/plans/icable-ftth-1000-public-36m",
            },
            {
              label: "HKBN BE220 1000M",
              value: "HK$98／36 個月",
              href: "/plans/hkbn-ftth-1000-36m-98",
            },
          ],
        },
      },
      {
        heading: "點理解呢批例子",
        paragraphs: [
          "部分例子亦適用私樓；適用樓類以計劃卡為準",
          "呢張表**唔係排名**，亦唔保證你屋苑有其中一條。公屋同居屋好多時分開報價，分別見 [公屋同居屋有咩分別](/guides/public-vs-hos)。",
          "點查：先用樓類篩（公屋／居屋），再睇計劃卡上嘅月費、合約同適用樓類，最後用 WhatsApp 查核。覆蓋同月費以電訊商確認為準。",
        ],
      },
      {
        heading: "地區例子",
        paragraphs: [
          "天水圍公屋例如 [天耀邨](/estates/tin-yiu)、[天瑞邨](/estates/tin-shui)，用呢張公居屋表，唔好用嘉湖私樓價。詳情見 [天水圍寬頻](/guides/tin-shui-wai)。",
          "沙田公屋例如 [瀝源邨](/estates/lek-yuen)、[禾輋邨](/estates/wo-che)，見 [沙田寬頻](/guides/sha-tin)。將軍澳公屋例如 [坑口邨](/estates/hang-hau)、[寶林邨](/estates/po-lam)，見 [將軍澳寬頻](/guides/tseung-kwan-o)。村屋／丁屋唔入呢張表，見 [村屋光纖月費](/guides/village)。",
        ],
      },
      {
        heading: "下一步",
        paragraphs: [
          "去 [公屋光纖格價](/plans?cat=broadband&housing=public) 或 [居屋光纖格價](/plans?cat=broadband&housing=hos)，配合樓類篩再對卡。想知點用屋苑名，見 [齊Quote 點用屋苑篩](/guides/estate-filter)。六大電訊 1000M 表見 [2026 家居寬頻 1000M](/guides/home-broadband-2026)。",
          DISCLAIMER,
        ],
      },
    ],
    bodyEn: [
      {
        heading: "Not one flat price",
        paragraphs: [
          "Public / HOS 1000M is **not** a single Hong Kong-wide fee. The rows below are **listed on this site**, for reference only.",
        ],
        table: {
          caption: "Listed on this site | for reference only",
          headers: ["Example plan", "Reference fee / contract"],
          rows: [
            {
              label: "i-Cable 1000M (48 months)",
              value: "HK$58 / 48 months",
              href: "/plans/icable-ftth-1000-48m-58",
            },
            {
              label: "HGC switch 1000M",
              value: "HK$75 / 36 months",
              href: "/plans/hgc-ftth-1000-public-36m",
            },
            {
              label: "CMHK 1000M",
              value: "HK$88 / 36 months",
              href: "/plans/cmhk-ftth-2500",
            },
            {
              label: "HGC + router + phone 1000M",
              value: "HK$89 / 39 months",
              href: "/plans/hgc-ftth-1000-public-39m",
            },
            {
              label: "i-Cable 1000M (36 months)",
              value: "HK$93 / 36 months",
              href: "/plans/icable-ftth-1000-public-36m",
            },
            {
              label: "HKBN BE220 1000M",
              value: "HK$98 / 36 months",
              href: "/plans/hkbn-ftth-1000-36m-98",
            },
          ],
        },
      },
      {
        heading: "How to read these examples",
        paragraphs: [
          "Some examples also apply to private estates; check the housing type on the plan card.",
          "This table is **not a ranking**, and it does not guarantee any of these plans at your estate. Public housing and HOS are often quoted separately; see [public vs HOS](/guides/public-vs-hos).",
          "How to check: filter by housing type (public / HOS), read the fee, contract and housing tags on the plan card, then confirm on WhatsApp. Coverage and fees are confirmed by the carrier.",
        ],
      },
      {
        heading: "District examples",
        paragraphs: [
          "Tin Shui Wai public estates such as [Tin Yiu](/estates/tin-yiu) use this public / HOS table, not Kingswood private pricing. See [Tin Shui Wai broadband](/guides/tin-shui-wai).",
          "Sha Tin public estates: [Sha Tin broadband](/guides/sha-tin). Tseung Kwan O public estates: [Tseung Kwan O broadband](/guides/tseung-kwan-o). Village houses are not on this table; see [village fibre fees](/guides/village).",
        ],
      },
      {
        heading: "Next step",
        paragraphs: [
          "Open [public fibre plans](/plans?cat=broadband&housing=public) or [HOS fibre plans](/plans?cat=broadband&housing=hos) and keep the housing filter on. How to search by estate name: [estate filter](/guides/estate-filter). Six-carrier 1000M table: [2026 home broadband 1000M](/guides/home-broadband-2026).",
          DISCLAIMER_EN,
        ],
      },
    ],
    faq: [
      {
        q: "公屋寬頻月費大概幾錢？",
        a: "公屋 1000M 站內有一條有線指定屋苑例子 HK$58／月（48 個月），完整表就係本頁。HGC 轉台 HK$75／36 個月，香港寬頻 HK$98／36 個月。呢啲唔係保證價，亦唔代表你屋邨一定有。實際以電訊商確認為準。",
      },
      {
        q: "公屋同居屋價會唔會一樣？",
        a: "唔一定。好多時分開批量計劃，篩選時分開揀。分別見 [公屋同居屋有咩分別](/guides/public-vs-hos)。頁上例子只係站內列出、僅供參考。",
      },
      {
        q: "點查覆蓋／自己屋苑？",
        a: "先用樓類篩，再睇計劃卡，最後用 WhatsApp 查核。輸入屋苑名見 [齊Quote 點用屋苑篩](/guides/estate-filter)。覆蓋以電訊商確認為準。",
      },
      {
        q: "係咪保證價？",
        a: "唔係保證價。站內列出只供參考，實際月費、合約同覆蓋一律以電訊商確認為準。",
      },
      {
        q: "家居寬頻報價點攞？",
        a: "報價要有地址同申請資格。呢頁係公屋／居屋 1000M 嘅站內參考月費例子，只供參考，唔代表你屋苑一定有；實際月費、覆蓋同安裝，一律以電訊商確認為準。",
      },
    ],
    faqEn: [
      {
        q: "What are typical public-housing fibre monthly fees?",
        a: "One listed public-housing 1000M example is i-Cable HK$58/month (48 months). This page is the full table. HGC switch is HK$75 / 36 months and HKBN is HK$98 / 36 months. These are not guaranteed prices and do not mean your estate has them.",
      },
      {
        q: "Are public-housing and HOS fees the same?",
        a: "Not necessarily. They often have separate bulk plans and should be filtered separately. See [public vs HOS](/guides/public-vs-hos). The examples on this page are listed on the site, for reference only.",
      },
      {
        q: "How do I check coverage for my estate?",
        a: "Filter by housing type, read the plan card, then confirm on WhatsApp. How to type an estate name: [estate filter](/guides/estate-filter). Coverage is confirmed by the carrier.",
      },
      {
        q: "Is this a guaranteed price?",
        a: "No. Listed fees are for reference only. Actual fees, contracts and coverage are confirmed by the carrier.",
      },
    ],
  },
  {
    slug: "home-broadband-2026",
    minutes: 8,
    category: "fiber",
    seoTitle: "2026家居寬頻1000M｜六大電訊月費比較｜齊Quote",
    h1: "2026 家居寬頻 1000M：六大電訊商參考月費比較",
    description:
      "比較香港寬頻、網上行、HGC、有線寬頻、中國移動香港同數碼通 2026 年 1000M 參考月費。按公屋、居屋、私樓睇站內範圍，齊Quote 免費比較，亦可 WhatsApp 6309 9966 核實。僅供參考，以電訊商確認為準。",
    title: "2026 家居寬頻 1000M：六大電訊商參考月費比較",
    excerpt: "六大電訊 1000M 參考月費一眼表。公屋、居屋、私樓、村屋唔好混價。僅供參考，唔係劃一價。",
    titleEn: "2026 home broadband 1000M: six-carrier reference fees",
    excerptEn:
      "A six-carrier 1000M reference table. Do not mix public, HOS, private and village fees. For reference only — not one flat price.",
    descriptionEn:
      "Compare 2026 1000M reference fees for HKBN, Netvigator, HGC, i-Cable, CMHK and SmarTone by public, HOS and private housing. Compare free on ChaiQuote, or confirm on WhatsApp 6309 9966. For reference only; the carrier confirms.",
    h1En: "2026 home broadband 1000M: six-carrier reference monthly fees",
    published: "2026-09-12",
    modified: "2026-11-24",
    opening: [
      {
        text: "家居寬頻邊間好，唔可以一句話斷定；要先分樓類同地址覆蓋，再用同一樓類、同一速率嘅牌面月費並排，亦要睇合約期、路由器同係唔係限時快閃。",
      },
      {
        text: "呢頁係六大電訊 1000M 參考月費一眼表，唔係全港排名，亦唔保證邊間適合你個地址。",
      },
      {
        text: "公屋、居屋、私樓、村屋唔好混價；僅供參考，唔係劃一價，月費、覆蓋同安裝以電訊商確認為準。",
      },
    ],
    related: [
      "public-hos-fees",
      "private-1000-fees",
      "village",
      "1000m-or-2500m",
      "broadband-total-cost",
      "estate-filter",
      "switch-broadband",
      "fiber",
      "is-1000m-enough",
      "public-vs-hos",
    ],
    plans: [{ href: "/plans?cat=broadband", label: "去光纖格價" }],
    estates: [
      { href: "/estates", label: "屋苑目錄" },
      { href: "/guides/public-hos-fees", label: "公屋／居屋參考月費" },
      { href: "/guides/private-1000-fees", label: "私樓 1000M 參考月費" },
      { href: "/guides/village", label: "村屋光纖月費" },
      { href: "/guides/village", label: "村屋點算" },
    ],
    cta: {
      lead: "免費比較：輸入屋苑睇計劃卡，再用 WhatsApp（6309 9966）核實覆蓋同月費。非官方客服，唔好傳銀行戶口或信用卡密碼。",
      leadEn:
        "Compare for free: enter your estate, read the plan card, then confirm coverage and the fee on WhatsApp (6309 9966). Not official customer service. Do not send bank or card passwords.",
      button: "WhatsApp 核實月費",
      buttonEn: "Confirm the fee on WhatsApp",
      waText: salesQuoteMessage({ serviceType: "光纖寬頻", need: "1000M", source: "filter" }),
      waTextEn: salesQuoteMessage({ serviceType: "光纖寬頻", need: "1000M", source: "filter" }),
    },
    body: [
      {
        heading: "六大電訊 1000M 參考月費",
        paragraphs: [
          fillSiteTemplate(FEE_RANGE_ANSWER, { date: CATALOGUE_CONTENT_STAMP }),
          "2026 年家居寬頻，1000M 係最常見嘅速度。下表係站內六大電訊商（香港寬頻、網上行、HGC、有線寬頻、中國移動香港、數碼通）嘅 1000M 參考月費範圍。",
          "以下 1000M 參考沿用站內計劃卡，唔係劃一價，亦唔係排名。請到[光纖格價](/plans?cat=broadband)頁按屋苑核對最新計劃卡。**僅供參考**。實際覆蓋、月費同合約以電訊商確認為準。",
          "想對自己屋苑：用 [齊Quote 點用屋苑篩](/guides/estate-filter) 入 [光纖格價](/plans?cat=broadband)，或者 WhatsApp **6309 9966** 免費核實。非官方客服，唔好傳銀行戶口或信用卡密碼。",
        ],
        matrix: {
          caption: "六大電訊 1000M 參考月費。以下 1000M 參考沿用站內計劃卡，唔係劃一價，亦唔係排名。請到[光纖格價](/plans?cat=broadband)頁按屋苑核對最新計劃卡。",
          headers: ["電訊商", "1000M 參考月費範圍", "常見合約期", "常見適用樓類", "亮點", "站內入口"],
          rows: [
            [
              "香港寬頻 HKBN",
              "約 HK$98–109／月",
              "24／36 個月",
              "公屋、居屋、私樓",
              "Wi-Fi 7 入門常見。快閃另計，唔入主區間。村屋另見。",
              "[1000M 例子](/plans/hkbn-ftth-1000-36m-98)",
            ],
            [
              "網上行／HKT／Netvigator",
              "約 HK$108／月",
              "24／36 個月",
              "公屋、居屋、私樓",
              "主格跟約 HK$108。指定組合另計。村屋另見。",
              "[1000M 例子](/plans/netvigator-ftth-1000-public-36m-108)",
            ],
            [
              "HGC",
              "約 HK$75–89／月（私樓常見約 HK$89）",
              "36／39 個月",
              "公屋、居屋、私樓",
              "公屋／居屋常見約 HK$75–89；私樓常見約 HK$89。村屋另見。",
              "[1000M 例子](/plans/hgc-ftth-1000-public-36m)",
            ],
            [
              "有線寬頻 i-Cable",
              "約 HK$58–68／月",
              "36／48 個月",
              "公屋、居屋、私樓",
              "指定屋苑。$58 類唔適用村屋。myTV 組合唔入主區間。站內暫無村屋 1000M。",
              "[1000M 例子](/plans/icable-ftth-1000-48m-58)",
            ],
            [
              "中國移動香港 CMHK",
              "約 HK$88–98／月",
              "36 個月",
              "公屋、居屋、私樓",
              "公屋、居屋、私樓常見。村屋另見。",
              "[1000M 例子](/plans/cmhk-ftth-2500)",
            ],
            [
              "數碼通 SmarTone",
              "約 HK$88／月",
              "36 個月",
              "公屋、居屋、私樓",
              "唔適用村屋。站內暫無村屋 1000M。",
              "[1000M 例子](/plans/smartone-ftth-1000)",
            ],
          ],
          notes: [
            "範圍來自站內列出計劃。以下 1000M 參考沿用站內計劃卡，唔係劃一價，亦唔係排名。請到[光纖格價](/plans?cat=broadband)頁按屋苑核對最新計劃卡。快閃、入伙限定同 myTV 組合唔入主區間。",
            "公屋、居屋、私樓、村屋**唔好混價**。公居屋見 [公屋／居屋 1000M 參考月費](/guides/public-hos-fees)；私樓見 [私樓 1000M 參考月費](/guides/private-1000-fees)；村屋見 [村屋光纖月費](/guides/village)。",
            "月費唔等於合約總成本。免月費、回贈、預繳同安裝費要另外計，見 [寬頻合約總成本點計](/guides/broadband-total-cost)。",
          ],
        },
      },
      {
        heading: "點理解呢張表",
        paragraphs: [
          "主格係參考範圍，**唔係排名**，亦唔保證你屋苑有，更唔保證一定係表上數字。適用樓類以計劃卡為準。",
          "按樓類再睇：[公屋／居屋 1000M 參考月費](/guides/public-hos-fees)、[私樓 1000M 參考月費](/guides/private-1000-fees)、[村屋光纖月費](/guides/village)。村屋月費同公屋／居屋／私樓**唔好混用**。",
        ],
      },
      {
        heading: "1000M：站內列出例子",
        paragraphs: [
          "下面係站內列出嘅個別 1000M 例子，僅供參考，排喺六大表之後。村屋嗰一行唔好套入上面嘅主區間。",
        ],
        table: {
          caption: "站內列出，僅供參考",
          headers: ["供應商／計劃例子", "樓類／站內列出"],
          rows: [
            {
              label: "有線｜指定屋苑 1000M 光纖入屋（48 個月）",
              value: "公屋、居屋、私樓｜HK$58",
              href: "/plans/icable-ftth-1000-48m-58",
            },
            {
              label: "HGC｜公居屋轉台 1000M（36 個月）",
              value: "公屋、居屋｜HK$75",
              href: "/plans/hgc-ftth-1000-public-36m",
            },
            {
              label: "中國移動香港｜1000M 光纖入屋（36 個月）",
              value: "公屋、居屋、私樓｜HK$88",
              href: "/plans/cmhk-ftth-2500",
            },
            {
              label: "數碼通｜1000M 家居寬頻（36 個月）",
              value: "公屋、居屋、私樓｜HK$88",
              href: "/plans/smartone-ftth-1000",
            },
            {
              label: "有線｜私人樓宇 1000M 光纖（36 個月）",
              value: "私樓｜HK$88",
              href: "/plans/icable-ftth-1000-private-36m",
            },
            {
              label: "HGC｜公居屋 1000M（39 個月＋Wi-Fi 6＋電話）",
              value: "公屋、居屋｜HK$89",
              href: "/plans/hgc-ftth-1000-public-39m",
            },
            {
              label: "香港寬頻｜1000M 連 Wi-Fi 7（BE220・36 個月）",
              value: "公屋、居屋、私樓｜HK$98",
              href: "/plans/hkbn-ftth-1000-36m-98",
            },
            {
              label: "網上行｜村屋 1000M（36 個月）",
              value: "村屋｜HK$278",
              href: "/plans/netvigator-ftth-1000-village-36m",
            },
          ],
        },
      },
      {
        heading: "1000M 同 2500M",
        paragraphs: [
          "一般家庭 1000M 已夠日常上網、4K 同在家工作。2500M 先值得再睇，如果你同時有多路大檔下載或重度上傳。",
          "兩邊嘅月費差、合約期同總成本見 [1000M 同 2500M 寬頻點揀](/guides/1000m-or-2500m)。村屋 2500M 唔好用公居屋或私樓價去估。",
        ],
      },
      {
        heading: "2500M：站內列出例子",
        paragraphs: ["下列係站內列出嘅 2500M 例子，僅供參考。村屋行同公屋／居屋／私樓唔好混用。"],
        table: {
          caption: "站內列出，僅供參考",
          headers: ["供應商／計劃例子", "樓類／站內列出"],
          rows: [
            {
              label: "香港寬頻｜2500M 連家居電話（24 個月＋Wi-Fi 7）",
              value: "公屋、居屋、私樓｜HK$149",
              href: "/plans/hkbn-ftth-2500-24m-149",
            },
            {
              label: "網上行｜公居屋 2500M（36 個月＋Wi-Fi 7）",
              value: "公屋、居屋｜HK$158",
              href: "/plans/netvigator-ftth-2500-public-36m-158",
            },
            {
              label: "網上行｜私人樓宇 2500M（36 個月＋Wi-Fi 7）",
              value: "私樓｜HK$178",
              href: "/plans/netvigator-ftth-2500-private-36m-176",
            },
            {
              label: "香港寬頻｜特選村屋 2500M（24 個月）",
              value: "村屋｜HK$258",
              href: "/plans/hkbn-village-2500-24m",
            },
            {
              label: "網上行｜村屋 2500M（36 個月）",
              value: "村屋｜HK$376",
              href: "/plans/netvigator-ftth-2500-village-36m",
            },
          ],
        },
      },
      {
        heading: "點用齊Quote",
        paragraphs: [
          "1. 輸入屋苑或樓類。用 [齊Quote 點用屋苑篩](/guides/estate-filter)，或者直接開 [光纖格價](/plans?cat=broadband)。",
          "2. 睇計劃卡上嘅月費、合約期同適用樓類。公屋、居屋、私樓、村屋唔好混用。",
          "3. 用 WhatsApp **6309 9966** 核實覆蓋同月費。非官方客服，唔好傳銀行戶口或信用卡密碼。轉台見 [轉寬頻點樣減少斷網](/guides/switch-broadband)。",
        ],
      },
      {
        heading: "下一步",
        paragraphs: [
          "去 [光纖格價](/plans?cat=broadband) 免費比較計劃卡。覆蓋同月費以電訊商確認為準。地區例子：[天水圍寬頻](/guides/tin-shui-wai)、[沙田寬頻](/guides/sha-tin)、[將軍澳寬頻](/guides/tseung-kwan-o)。",
          DISCLAIMER,
        ],
      },
    ],
    bodyEn: [
      {
        heading: "Six carriers: 1000M reference fees",
        paragraphs: [
          fillSiteTemplate(FEE_RANGE_ANSWER_EN, { date: CATALOGUE_CONTENT_STAMP }),
          "In 2026, 1000M is the usual home-broadband speed. The table below is this site's 1000M reference range for six carriers: HKBN, Netvigator, HGC, i-Cable, CMHK and SmarTone.",
          "Figures follow prices listed on this site and still need checking. They are **for reference only**. This table is **not** one Hong Kong-wide price, and it is **not** a ranking. The carrier confirms coverage, fees and the contract.",
          "To check your estate, use the [estate filter](/guides/estate-filter) and open [fibre compare](/plans?cat=broadband), or confirm free on WhatsApp **6309 9966**. Not official customer service. Do not send bank or card passwords.",
        ],
        matrix: {
          caption: "Six-carrier 1000M reference fees. Listed prices on this site, still to be confirmed. Not one flat price, and not a ranking.",
          headers: ["Carrier", "1000M reference fee", "Typical contract", "Typical housing", "Highlight", "On this site"],
          rows: [
            [
              "HKBN",
              "About HK$98–109 / month",
              "24 / 36 months",
              "Public, HOS, private",
              "Wi-Fi 7 entry plans are common. Flash offers are separate and stay out of this band. Village houses: see separately.",
              "[1000M example](/plans/hkbn-ftth-1000-36m-98)",
            ],
            [
              "Netvigator / HKT",
              "About HK$108 / month",
              "24 / 36 months",
              "Public, HOS, private",
              "The main cell follows about HK$108. Specified bundles are extra. Village houses: see separately.",
              "[1000M example](/plans/netvigator-ftth-1000-public-36m-108)",
            ],
            [
              "HGC",
              "About HK$75–89 / month (private estates often about HK$89)",
              "36 / 39 months",
              "Public, HOS, private",
              "Public / HOS is often about HK$75–89; private estates often about HK$89. Village houses: see separately.",
              "[1000M example](/plans/hgc-ftth-1000-public-36m)",
            ],
            [
              "i-Cable",
              "About HK$58–68 / month",
              "36 / 48 months",
              "Public, HOS, private",
              "Designated estates. The HK$58 class does not apply to village houses. myTV bundles stay out of this band. No village 1000M is listed here.",
              "[1000M example](/plans/icable-ftth-1000-48m-58)",
            ],
            [
              "CMHK",
              "About HK$88–98 / month",
              "36 months",
              "Public, HOS, private",
              "Common for public, HOS and private housing. Village houses: see separately.",
              "[1000M example](/plans/cmhk-ftth-2500)",
            ],
            [
              "SmarTone",
              "About HK$88 / month",
              "36 months",
              "Public, HOS, private",
              "Not for village houses. No village 1000M is listed here.",
              "[1000M example](/plans/smartone-ftth-1000)",
            ],
          ],
          notes: [
            "Ranges come from plans listed on this site, follow those listed prices, and still need checking. Flash offers, intake-only deals and myTV bundles stay out of the main band.",
            "Do **not** mix public, HOS, private and village fees. Public / HOS: [public / HOS 1000M reference fees](/guides/public-hos-fees). Private: [private-estate 1000M reference fees](/guides/private-1000-fees). Village: [village fibre fees](/guides/village).",
            "A monthly fee is not the total contract cost. Count free months, rebates, prepayment and installation separately. See [how to calculate total contract cost](/guides/broadband-total-cost).",
          ],
        },
      },
      {
        heading: "How to read this table",
        paragraphs: [
          "The main cells are reference ranges. This is **not a ranking**, and it does not guarantee a plan at your estate or that you will pay the figure in the cell. Housing type is confirmed on the plan card.",
          "By housing type: [public / HOS 1000M reference fees](/guides/public-hos-fees), [private-estate 1000M reference fees](/guides/private-1000-fees), [village fibre fees](/guides/village). Do **not** mix village fees with public, HOS or private fees.",
        ],
      },
      {
        heading: "1000M: listed examples",
        paragraphs: [
          "The individual 1000M examples below are listed on this site, for reference only, and they sit after the six-carrier table. Do not fold the village row into the bands above.",
        ],
        table: {
          caption: "Listed on this site, for reference only",
          headers: ["Provider / example plan", "Housing / listed fee"],
          rows: [
            {
              label: "i-Cable | Designated-estate 1000M FTTH (48 months)",
              value: "Public, HOS, private | HK$58",
              href: "/plans/icable-ftth-1000-48m-58",
            },
            {
              label: "HGC | Public / HOS switch 1000M (36 months)",
              value: "Public, HOS | HK$75",
              href: "/plans/hgc-ftth-1000-public-36m",
            },
            {
              label: "CMHK | 1000M fibre to the home (36 months)",
              value: "Public, HOS, private | HK$88",
              href: "/plans/cmhk-ftth-2500",
            },
            {
              label: "SmarTone | 1000M home broadband (36 months)",
              value: "Public, HOS, private | HK$88",
              href: "/plans/smartone-ftth-1000",
            },
            {
              label: "i-Cable | Private-estate 1000M fibre (36 months)",
              value: "Private | HK$88",
              href: "/plans/icable-ftth-1000-private-36m",
            },
            {
              label: "HGC | Public / HOS 1000M (39 months + Wi-Fi 6 + phone)",
              value: "Public, HOS | HK$89",
              href: "/plans/hgc-ftth-1000-public-39m",
            },
            {
              label: "HKBN | 1000M with Wi-Fi 7 (BE220, 36 months)",
              value: "Public, HOS, private | HK$98",
              href: "/plans/hkbn-ftth-1000-36m-98",
            },
            {
              label: "Netvigator | Village 1000M (36 months)",
              value: "Village | HK$278",
              href: "/plans/netvigator-ftth-1000-village-36m",
            },
          ],
        },
      },
      {
        heading: "1000M or 2500M",
        paragraphs: [
          "1000M is enough for everyday use, 4K and working from home in most households. Look at 2500M when several large downloads or heavy uploads run at the same time.",
          "Fees, contract length and total cost: [how to choose between 1000M and 2500M](/guides/1000m-or-2500m). Do not estimate a village 2500M fee from a public, HOS or private price.",
        ],
      },
      {
        heading: "2500M: listed examples",
        paragraphs: [
          "The 2500M rows below are listed on this site, for reference only. Do not mix village rows with public, HOS or private fees.",
        ],
        table: {
          caption: "Listed on this site, for reference only",
          headers: ["Provider / example plan", "Housing / listed fee"],
          rows: [
            {
              label: "HKBN | 2500M with home phone (24 months + Wi-Fi 7)",
              value: "Public, HOS, private | HK$149",
              href: "/plans/hkbn-ftth-2500-24m-149",
            },
            {
              label: "Netvigator | Public / HOS 2500M (36 months + Wi-Fi 7)",
              value: "Public, HOS | HK$158",
              href: "/plans/netvigator-ftth-2500-public-36m-158",
            },
            {
              label: "Netvigator | Private-estate 2500M (36 months + Wi-Fi 7)",
              value: "Private | HK$178",
              href: "/plans/netvigator-ftth-2500-private-36m-176",
            },
            {
              label: "HKBN | Selected village 2500M (24 months)",
              value: "Village | HK$258",
              href: "/plans/hkbn-village-2500-24m",
            },
            {
              label: "Netvigator | Village 2500M (36 months)",
              value: "Village | HK$376",
              href: "/plans/netvigator-ftth-2500-village-36m",
            },
          ],
        },
      },
      {
        heading: "How to use ChaiQuote",
        paragraphs: [
          "1. Enter the estate or housing type. Use the [estate filter](/guides/estate-filter), or open [fibre compare](/plans?cat=broadband).",
          "2. Read the fee, contract length and housing tags on the plan card. Do not mix public, HOS, private and village housing.",
          "3. Confirm coverage and the fee on WhatsApp **6309 9966**. Not official customer service. Do not send bank or card passwords. Switching: [switching broadband](/guides/switch-broadband).",
        ],
      },
      {
        heading: "Next step",
        paragraphs: [
          "Open [fibre compare](/plans?cat=broadband) and compare the cards for free. Coverage and fees are confirmed by the carrier. District pages: [Tin Shui Wai](/guides/tin-shui-wai), [Sha Tin](/guides/sha-tin), [Tseung Kwan O](/guides/tseung-kwan-o).",
          DISCLAIMER_EN,
        ],
      },
    ],
    faq: [
      {
        q: FEE_RANGE_QUESTION,
        a: fillSiteTemplate(FEE_RANGE_ANSWER, { date: CATALOGUE_CONTENT_STAMP }),
      },
      {
        q: "六大電訊 1000M 大約幾錢？",
        a: "有線 1000M 站內有指定屋苑例子 HK$58／月（48 個月），分樓類表見 [公屋／居屋 1000M 參考月費](/guides/public-hos-fees) 同 [私樓 1000M 參考月費](/guides/private-1000-fees)。本頁係六大電訊一眼範圍。以下 1000M 參考沿用站內計劃卡，唔係劃一價，亦唔係排名。請到[光纖格價](/plans?cat=broadband)頁按屋苑核對最新計劃卡。香港寬頻約 HK$98–109；網上行約 HK$108；HGC 約 HK$75–89（私樓常見約 HK$89）；有線約 HK$58–68（唔計 myTV）；中國移動香港約 HK$88–98；數碼通約 HK$88。唔係劃一價，亦唔係保證價。快閃另計，唔入主表。村屋見 [村屋光纖月費](/guides/village)。",
      },
      {
        q: "公屋同居屋月費點解會唔同？",
        a: "公屋 1000M 站內有一條有線指定屋苑例子 HK$58／月（48 個月），完整表見 [公屋／居屋 1000M 參考月費](/guides/public-hos-fees)。公屋同居屋好多時分開批量計劃，篩選時分開揀。頁上數字只係站內列出、僅供參考。",
      },
      {
        q: "村屋可唔可以用最低嗰格？",
        a: "唔可以。最低格係有線指定屋苑一類，唔適用村屋。村屋係另一套月費，見 [村屋光纖月費](/guides/village)。有線同數碼通站內暫無村屋 1000M。",
      },
      {
        q: "HK$58 類適唔適用村屋？",
        a: "唔適用。HK$58 類係有線指定屋苑 1000M，適用公屋、居屋、私樓，唔適用村屋。村屋月費同安裝環境係另一套，見 [村屋光纖月費](/guides/village)。",
      },
      {
        q: "表上數字係咪保證價？",
        a: "唔係保證價。以下 1000M 參考沿用站內計劃卡，唔係劃一價，亦唔係排名。請到[光纖格價](/plans?cat=broadband)頁按屋苑核對最新計劃卡。實際月費、合約同覆蓋一律以電訊商確認為準。",
      },
      {
        q: "邊度可以免費比較？",
        a: "用齊Quote 輸入屋苑，開 [光纖格價](/plans?cat=broadband) 睇計劃卡，再用 WhatsApp 6309 9966 核實。比較免費。非官方客服，唔好傳銀行戶口或信用卡密碼。",
      },
      {
        q: "點解表入面冇快閃優惠？",
        a: "快閃／入伙限定只適用指定屋苑同限期，**唔入**六大主區間。要對自己屋苑，用 [齊Quote 點用屋苑篩](/guides/estate-filter)。",
      },
      {
        q: "家居寬頻比較，邊間家居寬頻好？",
        a: "唔可以一句話斷定邊間好。要先分樓類同地址覆蓋，再用同一樓類、同一速率嘅牌面月費並排，亦要睇合約期、路由器同係唔係限時快閃。呢頁係六大電訊 1000M 參考月費一眼表，唔係全港排名，亦唔保證邊間適合你個地址。月費、覆蓋同安裝以電訊商確認為準。",
      },
    ],
    faqEn: [
      {
        q: FEE_RANGE_QUESTION_EN,
        a: fillSiteTemplate(FEE_RANGE_ANSWER_EN, { date: CATALOGUE_CONTENT_STAMP }),
      },
      {
        q: "What do the six carriers charge for 1000M?",
        a: "One listed i-Cable 1000M example is the designated-estate plan at HK$58/month (48 months). Housing tables: [public / HOS 1000M](/guides/public-hos-fees) and [private 1000M](/guides/private-1000-fees). This page is the six-carrier range, still to be confirmed: HKBN about HK$98–109; Netvigator about HK$108; HGC about HK$75–89 (private estates often about HK$89); i-Cable about HK$58–68 (myTV not included); CMHK about HK$88–98; SmarTone about HK$88. Not one flat price and not a guaranteed fee. Flash offers stay off this table. Villages: [village fibre fees](/guides/village).",
      },
      {
        q: "Why do public-housing and HOS fees differ?",
        a: "One listed public-housing 1000M example is i-Cable designated-estate HK$58/month for 48 months. Full table: [public / HOS 1000M reference fees](/guides/public-hos-fees). Public and HOS often have separate bulk plans. Figures on this page are listed on the site, for reference only.",
      },
      {
        q: "Can a village house use the lowest cell?",
        a: "No. The lowest cell is an i-Cable designated-estate class and does not apply to village houses. Village fees are a separate set; see [village fibre fees](/guides/village). i-Cable and SmarTone have no village 1000M listed on this site.",
      },
      {
        q: "Does the HK$58 class apply to village houses?",
        a: "No. The HK$58 class is i-Cable 1000M for designated estates in public, HOS and private housing, not village houses. Village fees and install conditions are a separate set; see [village fibre fees](/guides/village).",
      },
      {
        q: "Is the table a guaranteed price?",
        a: "No. Listed fees are for reference only and still need checking. Actual fees, contracts and coverage are confirmed by the carrier.",
      },
      {
        q: "Where can I compare for free?",
        a: "Enter your estate on ChaiQuote, open [fibre compare](/plans?cat=broadband), then confirm on WhatsApp 6309 9966. Comparison is free. Not official customer service. Do not send bank or card passwords.",
      },
      {
        q: "Why are flash offers missing?",
        a: "Flash and intake-only offers apply to named estates and time windows. They are **not** in the six-carrier band. Match your estate with the [estate filter](/guides/estate-filter).",
      },
    ],
  },
  {
    slug: "private-1000-fees",
    minutes: 6,
    category: "fiber",
    seoTitle: "私樓寬頻報價｜1000M月費比較｜齊Quote",
    h1: "私樓 1000M 常見參考月費幾多？",
    description:
      "2026年10月私樓1000M唔係劃一價。呢頁用站內列出嘅參考月費，可以比較之後再查屋苑覆蓋。部分計劃亦適用公屋或居屋，以計劃卡為準。實際價錢以電訊商確認為準。",
    title: "私樓 1000M 常見參考月費幾多？",
    excerpt: "唔係劃一價。下列係站內列出例子，僅供參考。部分計劃亦適用公屋／居屋，以計劃卡為準。",
    titleEn: "Private-estate 1000M: listed reference monthly fees",
    excerptEn:
      "Not one flat price. The examples below are listed on this site, for reference only. Some plans also apply to public / HOS — the plan card wins.",
    descriptionEn:
      "Private-estate 1000M fibre is not one flat price. Examples below are listed on this site for reference only, not a guaranteed fee. Some plans also apply to public / HOS; the plan card wins. Coverage and fees are confirmed by the carrier.",
    h1En: "What are common listed 1000M fees for private estates?",
    published: "2026-09-12",
    modified: "2026-11-24",
    related: ["public-hos-fees", "home-broadband-2026", "village", "estate-filter", "fiber", "public-vs-hos", "sha-tin", "tseung-kwan-o"],
    plans: [{ href: "/plans?cat=broadband&housing=private", label: "私樓光纖計劃" }],
    estates: [
      { href: "/estates/taikoo-shing", label: "太古城" },
      { href: "/estates", label: "屋苑目錄" },
      { href: "/guides/public-hos-fees", label: "公屋／居屋參考月費" },
    ],
    body: [
      {
        heading: "唔係劃一價",
        paragraphs: [
          "私樓 1000M **唔係**全港劃一價。下列係**站內列出**例子，僅供參考。部分計劃亦適用公屋／居屋——**以計劃卡為準**。",
        ],
        table: {
          caption: "站內列出｜僅供參考",
          headers: ["供應商／計劃例子", "樓類／站內列出"],
          rows: [
            {
              label: "有線｜指定屋苑 1000M 光纖入屋（48 個月）",
              value: "公屋、居屋、私樓｜HK$58",
              href: "/plans/icable-ftth-1000-48m-58",
            },
            {
              label: "中國移動香港｜1000M 光纖入屋（36 個月）",
              value: "公屋、居屋、私樓｜HK$88",
              href: "/plans/cmhk-ftth-2500",
            },
            {
              label: "數碼通｜1000M 家居寬頻（36 個月）",
              value: "公屋、居屋、私樓｜HK$88",
              href: "/plans/smartone-ftth-1000",
            },
            {
              label: "有線｜私人樓宇 1000M 光纖（36 個月）",
              value: "私樓｜HK$88",
              href: "/plans/icable-ftth-1000-private-36m",
            },
            {
              label: "HGC｜私人樓宇 1000M（39 個月＋Wi-Fi 6＋電話）",
              value: "私樓｜HK$89",
              href: "/plans/hgc-ftth-1000-private-39m",
            },
            {
              label: "香港寬頻｜1000M 連 Wi-Fi 7（BE220・36 個月）",
              value: "公屋、居屋、私樓｜HK$98",
              href: "/plans/hkbn-ftth-1000-36m-98",
            },
            {
              label: "香港寬頻｜1000M 家居寬頻（24 個月）",
              value: "公屋、居屋、私樓｜HK$109",
              href: "/plans/hkbn-ftth-1000-24m-109",
            },
          ],
        },
      },
      {
        heading: "點理解呢批例子",
        paragraphs: [
          "唔好用公屋／居屋價去估私樓。公居屋 1000M 見 [公屋／居屋 1000M 參考月費](/guides/public-hos-fees)。六大電訊 1000M 參考月費表見 [2026 家居寬頻 1000M](/guides/home-broadband-2026)。村屋唔入呢張表，見 [村屋光纖月費](/guides/village)。",
          "呢張表**唔係排名**，亦唔保證你屋苑有其中一條。適用樓類以計劃卡為準。",
          "點查：先用樓類篩（私樓），再睇計劃卡上嘅月費、合約同適用樓類，最後用 WhatsApp 查核。覆蓋同月費以電訊商確認為準。",
        ],
      },
      {
        heading: "地區例子",
        paragraphs: [
          "嘉湖山莊見 [天水圍寬頻](/guides/tin-shui-wai)。沙田第一城、名城見 [沙田寬頻](/guides/sha-tin)。日出康城、維景灣畔見 [將軍澳寬頻](/guides/tseung-kwan-o)。",
        ],
      },
      {
        heading: "下一步",
        paragraphs: [
          "去 [私樓光纖格價](/plans?cat=broadband&housing=private)，配合樓類篩再對卡。想知點用屋苑名，見 [齊Quote 點用屋苑篩](/guides/estate-filter)。",
          DISCLAIMER,
        ],
      },
    ],
    bodyEn: [
      {
        heading: "Not one flat price",
        paragraphs: [
          "Private-estate 1000M is **not** a single Hong Kong-wide fee. The rows below are **listed on this site**, for reference only. Some plans also apply to public housing / HOS — **the plan card wins**.",
        ],
        table: {
          caption: "Listed on this site | for reference only",
          headers: ["Provider / example plan", "Housing / listed fee"],
          rows: [
            {
              label: "i-Cable | Designated-estate 1000M FTTH (48 months)",
              value: "Public, HOS, private | HK$58",
              href: "/plans/icable-ftth-1000-48m-58",
            },
            {
              label: "CMHK | 1000M fibre to the home (36 months)",
              value: "Public, HOS, private | HK$88",
              href: "/plans/cmhk-ftth-2500",
            },
            {
              label: "SmarTone | 1000M home broadband (36 months)",
              value: "Public, HOS, private | HK$88",
              href: "/plans/smartone-ftth-1000",
            },
            {
              label: "i-Cable | Private-estate 1000M fibre (36 months)",
              value: "Private | HK$88",
              href: "/plans/icable-ftth-1000-private-36m",
            },
            {
              label: "HGC | Private-estate 1000M (39 months + Wi-Fi 6 + phone)",
              value: "Private | HK$89",
              href: "/plans/hgc-ftth-1000-private-39m",
            },
            {
              label: "HKBN | 1000M with Wi-Fi 7 (BE220, 36 months)",
              value: "Public, HOS, private | HK$98",
              href: "/plans/hkbn-ftth-1000-36m-98",
            },
            {
              label: "HKBN | 1000M home broadband (24 months)",
              value: "Public, HOS, private | HK$109",
              href: "/plans/hkbn-ftth-1000-24m-109",
            },
          ],
        },
      },
      {
        heading: "How to read these examples",
        paragraphs: [
          "Do not guess a private-estate fee from a public-housing price. Public / HOS 1000M: [public / HOS 1000M reference fees](/guides/public-hos-fees). Six-carrier 1000M table: [2026 home broadband 1000M](/guides/home-broadband-2026). Village houses: [village fibre fees](/guides/village).",
          "This table is **not a ranking**, and it does not guarantee any of these plans at your estate. Housing type is confirmed on the plan card.",
          "How to check: filter by housing type (private), read the fee, contract and housing tags on the plan card, then confirm on WhatsApp. Coverage and fees are confirmed by the carrier.",
        ],
      },
      {
        heading: "District examples",
        paragraphs: [
          "Kingswood Villas: [Tin Shui Wai broadband](/guides/tin-shui-wai). City One: [Sha Tin broadband](/guides/sha-tin). LOHAS Park: [Tseung Kwan O broadband](/guides/tseung-kwan-o).",
        ],
      },
      {
        heading: "Next step",
        paragraphs: [
          "Open [private fibre plans](/plans?cat=broadband&housing=private) and keep the housing filter on. How to search by estate name: [estate filter](/guides/estate-filter).",
          DISCLAIMER_EN,
        ],
      },
    ],
    faq: [
      {
        q: "私樓寬頻月費大概幾錢？",
        a: "私樓 1000M 站內有一條有線私人樓宇例子 HK$88／月（36 個月），完整表就係本頁。HGC HK$89／39 個月，香港寬頻 HK$98／36 個月。公居屋表嘅有線指定屋苑例子係 HK$58／月（48 個月），見 [公屋／居屋 1000M 參考月費](/guides/public-hos-fees)，唔好混用。唔係保證價。",
      },
      {
        q: "係咪保證價？",
        a: "唔係保證價。站內列出只供參考，實際月費、合約同覆蓋一律以電訊商確認為準。",
      },
      {
        q: "點查覆蓋／自己屋苑？",
        a: "先用樓類篩（私樓），再睇計劃卡，最後用 WhatsApp 查核。輸入屋苑名見 [齊Quote 點用屋苑篩](/guides/estate-filter)。覆蓋以電訊商確認為準。",
      },
      {
        q: "家居寬頻報價點攞？",
        a: "報價要有地址同申請資格。呢頁係私樓 1000M 嘅站內參考月費例子，只供參考，唔代表你屋苑一定有；部分計劃亦適用公屋或居屋，以計劃卡為準。實際月費、覆蓋同安裝，一律以電訊商確認為準。",
      },
    ],
    faqEn: [
      {
        q: "What are typical private-estate fibre monthly fees?",
        a: "One listed private-estate 1000M example is i-Cable HK$88/month (36 months). This page is the full table. HGC is HK$89 / 39 months and HKBN is HK$98 / 36 months. One public / HOS example is i-Cable designated-estate HK$58/month for 48 months: [public / HOS 1000M](/guides/public-hos-fees). Do not mix them. Not a guaranteed price.",
      },
      {
        q: "Is this a guaranteed price?",
        a: "No. Listed fees are for reference only. Actual fees, contracts and coverage are confirmed by the carrier.",
      },
      {
        q: "How do I check coverage for my estate?",
        a: "Filter by housing type (private), read the plan card, then confirm on WhatsApp. How to type an estate name: [estate filter](/guides/estate-filter). Coverage is confirmed by the carrier.",
      },
    ],
  },
  {
    slug: "village-fees",
    minutes: 6,
    category: "fiber",
    seoTitle: "村屋寬頻報價｜光纖月費同覆蓋注意｜齊Quote",
    h1: "村屋光纖常見參考月費幾多？",
    description:
      `2026年10月村屋同丁屋光纖係另一套月費，唔好套用公屋或私樓價。${VILLAGE_SPECIFIED_ADDRESS_CITE}可以比較參考計劃，再查你個地址覆蓋。實際安裝以電訊商確認為準。`,
    title: "村屋光纖月費幾多？站內列出參考",
    excerpt: `村屋光纖月費係另一套計劃。${VILLAGE_SPECIFIED_ADDRESS_CITE}僅供參考。唔好套用公屋／居屋／私樓月費。`,
    titleEn: "Village fibre: listed reference monthly fees",
    excerptEn:
      `Village fibre is a separate set of plans. ${VILLAGE_SPECIFIED_ADDRESS_CITE_EN} For reference only. Do not apply public / HOS / private fees.`,
    descriptionEn:
      `Village fibre is a separate set of plans. ${VILLAGE_SPECIFIED_ADDRESS_CITE_EN} Do not apply public, HOS or private fees. Coverage and install are confirmed by the carrier.`,
    h1En: "What are common listed village fibre monthly fees?",
    published: "2026-09-12",
    modified: "2026-11-14",
    related: ["village", "home-broadband-2026", "fiber", "estate-filter", "tseung-kwan-o", "tin-shui-wai"],
    plans: [{ href: "/plans?cat=broadband&housing=village", label: "村屋光纖計劃" }],
    estates: [
      { href: "/guides/village", label: "村屋點算" },
      { href: "/guides/village", label: "實地視察" },
      { href: "/estates", label: "屋苑目錄" },
    ],
    inquiry: { housing: "village" },
    cta: {
      lead: "填完整村屋／丁屋地址，用 WhatsApp 查核覆蓋同村屋光纖月費。僅供參考，以電訊商確認為準。",
      leadEn: "Send the full village-house address on WhatsApp to check coverage and village fibre fees. For reference only; the carrier confirms.",
      button: "WhatsApp 查核村屋光纖月費",
      buttonEn: "WhatsApp a village fibre quote",
      waText: salesQuoteMessage({ serviceType: "光纖寬頻", housing: "村屋", source: "filter" }),
      waTextEn: salesQuoteMessage({ serviceType: "光纖寬頻", housing: "村屋", source: "filter" }),
    },
    body: [
      {
        heading: "村屋係另一套",
        paragraphs: [
          `村屋光纖月費係**另一套**計劃，**唔好**套用公屋／居屋／私樓月費。${VILLAGE_SPECIFIED_ADDRESS_CITE}下列係**站內列出**例子，僅供參考。詳見 [中國移動香港村屋 1000M](/guides/village)。`,
        ],
        table: {
          caption: "站內列出｜僅供參考",
          headers: ["供應商／計劃例子", "樓類／站內列出"],
          rows: [
            {
              label: "中國移動香港｜村屋 1000M 光纖（24 個月）正價",
              value: "村屋｜HK$378",
              href: "/plans/cmhk-ftth-1000-village-24m-378",
            },
            {
              label: "中國移動香港｜村屋 1000M 光纖（24 個月）指定地址優惠",
              value: "村屋｜HK$218",
              href: "/plans/cmhk-ftth-1000-village-24m-218",
            },
            {
              label: "香港寬頻｜特選村屋 2000M 光纖（24 個月）",
              value: "村屋｜HK$229",
              href: "/plans/hkbn-village-2000-24m",
            },
            {
              label: "香港寬頻｜特選村屋 2500M 光纖（24 個月）",
              value: "村屋｜HK$258",
              href: "/plans/hkbn-village-2500-24m",
            },
            {
              label: "網上行｜村屋 1000M 光纖計劃（36 個月）",
              value: "村屋｜HK$278",
              href: "/plans/netvigator-ftth-1000-village-36m",
            },
            {
              label: "香港寬頻｜村屋 200M 光纖（27 個月）",
              value: "村屋｜HK$298",
              href: "/plans/hkbn-village-200-27m",
            },
            {
              label: "HGC｜村屋 1G 連電話（24 個月）",
              value: "村屋｜HK$319",
              href: "/plans/hgc-village-1g-phone-24m",
            },
            {
              label: "網上行｜村屋 2500M 光纖計劃（36 個月）",
              value: "村屋｜HK$376",
              href: "/plans/netvigator-ftth-2500-village-36m",
            },
          ],
        },
      },
      {
        heading: "點理解呢批例子",
        paragraphs: [
          "呢張表**唔係排名**，亦唔保證你條村一定有其中一條。",
          "村屋月費同公屋／居屋／私樓**唔好混用**。六大電訊 1000M 參考月費表見 [2026 家居寬頻 1000M](/guides/home-broadband-2026)。覆蓋同安裝見 [村屋寬頻點算](/guides/village)。",
        ],
      },
      {
        heading: "點解村屋光纖月費通常分開報",
        paragraphs: [
          `公屋、居屋好多時有批量合約；村屋、丁屋入線睇條村、條街、井蓋同屋地，所以月費、安裝費、完工期都係另一套。${VILLAGE_SPECIFIED_ADDRESS_CITE}香港寬頻特選村屋 2000M HK$229 係另一行例子，唔等於新界每條村都有。`,
          "報價一定要填完整地址，唔好只寫「元朗村屋」。需要可以約 [實地視察同現場測 5G](/guides/village)。",
        ],
      },
      {
        heading: "拉唔到光纖點算",
        paragraphs: [
          "村屋未必拉到光纖。可以一併睇 [5G 家居攻略](/guides/home5g) 同 [5G 家居格價](/plans?cat=home5g)。5G 家居速度視訊號，唔好當固定光纖替代。",
        ],
      },
      {
        heading: "新界村屋、丁屋點報價",
        paragraphs: [
          "元朗、錦田、八鄉、屏山、大埔、西貢、坑口村等新界村屋／丁屋，唔好用公屋表去估村屋光纖月費。月費睇條村、條街，唔係一區一價。將軍澳範圍村屋見 [將軍澳寬頻](/guides/tseung-kwan-o)；天水圍附近村屋仍然用呢張村屋表，唔好用嘉湖價，見 [天水圍寬頻](/guides/tin-shui-wai)。",
          "報價一定要填完整地址同門牌，唔好只寫區名。",
        ],
      },
      {
        heading: "下一步",
        paragraphs: [
          "去 [村屋光纖格價](/plans?cat=broadband&housing=village) 對卡。拉唔到光纖可一併睇 [5G 家居格價](/plans?cat=home5g)。地區：[天水圍寬頻](/guides/tin-shui-wai)、[將軍澳寬頻](/guides/tseung-kwan-o)。想知點用屋苑名，見 [齊Quote 點用屋苑篩](/guides/estate-filter)。",
          DISCLAIMER,
        ],
      },
    ],
    bodyEn: [
      {
        heading: "Village is a separate set",
        paragraphs: [
          `Village fibre monthly fees are a **separate set** of plans. Do **not** apply public / HOS / private fees. ${VILLAGE_SPECIFIED_ADDRESS_CITE_EN} The rows below are **listed on this site**, for reference only. See [CMHK village 1000M](/guides/village).`,
        ],
        table: {
          caption: "Listed on this site | for reference only",
          headers: ["Provider / example plan", "Housing / listed fee"],
          rows: [
            {
              label: "CMHK | Village 1000M fibre (24 months), list price",
              value: "Village | HK$378",
              href: "/plans/cmhk-ftth-1000-village-24m-378",
            },
            {
              label: "CMHK | Village 1000M fibre (24 months), specified-address promo",
              value: "Village | HK$218",
              href: "/plans/cmhk-ftth-1000-village-24m-218",
            },
            {
              label: "HKBN | Selected village 2000M fibre (24 months)",
              value: "Village | HK$229",
              href: "/plans/hkbn-village-2000-24m",
            },
            {
              label: "HKBN | Selected village 2500M fibre (24 months)",
              value: "Village | HK$258",
              href: "/plans/hkbn-village-2500-24m",
            },
            {
              label: "Netvigator | Village 1000M fibre plan (36 months)",
              value: "Village | HK$278",
              href: "/plans/netvigator-ftth-1000-village-36m",
            },
            {
              label: "HKBN | Village 200M fibre (27 months)",
              value: "Village | HK$298",
              href: "/plans/hkbn-village-200-27m",
            },
            {
              label: "HGC | Village 1G with phone (24 months)",
              value: "Village | HK$319",
              href: "/plans/hgc-village-1g-phone-24m",
            },
            {
              label: "Netvigator | Village 2500M fibre plan (36 months)",
              value: "Village | HK$376",
              href: "/plans/netvigator-ftth-2500-village-36m",
            },
          ],
        },
      },
      {
        heading: "How to read these examples",
        paragraphs: [
          "This table is **not a ranking**, and it does not guarantee any of these plans at your village.",
          "Do **not** mix village fees with public / HOS / private fees. Six-carrier 1000M table: [2026 home broadband 1000M](/guides/home-broadband-2026). Coverage and install: [village broadband](/guides/village).",
        ],
      },
      {
        heading: "Why village fibre is quoted separately",
        paragraphs: [
          `Public and HOS estates often have bulk contracts. Village houses depend on the village, the street and the install path, so the fee table is a **separate set**. ${VILLAGE_SPECIFIED_ADDRESS_CITE_EN} HKBN selected village 2000M at HK$229 is another listed example, not every village in the New Territories.`,
          "Give the full address. You can book [an on-site visit / 5G test](/guides/village).",
        ],
      },
      {
        heading: "If fibre cannot be pulled",
        paragraphs: [
          "Village houses may not get fibre. Also see [5G home](/guides/home5g) and [5G home plans](/plans?cat=home5g). Speed depends on the signal; do not treat it as fixed fibre.",
        ],
      },
      {
        heading: "How New Territories village houses are quoted",
        paragraphs: [
          "Village houses and ding uk in Yuen Long, Kam Tin, Pat Heung, Ping Shan, Tai Po, Sai Kung and Hang Hau Village should not reuse a public-housing table for village fibre fees. The fee depends on the village and the street, not one district price. Tseung Kwan O villages: [Tseung Kwan O broadband](/guides/tseung-kwan-o). Villages near Tin Shui Wai still use this village table, not Kingswood pricing: [Tin Shui Wai broadband](/guides/tin-shui-wai).",
          "Give the full address and house number. A district name alone is not enough.",
        ],
      },
      {
        heading: "Next step",
        paragraphs: [
          "Open [village fibre plans](/plans?cat=broadband&housing=village) and read the cards. If fibre cannot be pulled, also see [5G home plans](/plans?cat=home5g). Districts: [Tin Shui Wai](/guides/tin-shui-wai), [Tseung Kwan O](/guides/tseung-kwan-o). How to search by estate name: [estate filter](/guides/estate-filter).",
          DISCLAIMER_EN,
        ],
      },
    ],
    faq: [
      {
        q: "村屋光纖月費大概幾錢？",
        a: `${VILLAGE_SPECIFIED_ADDRESS_CITE}完整表就係本頁，去到網上行村屋 2500M HK$376／36 個月。香港寬頻特選村屋 2000M 係 HK$229／24 個月，係表上另一個例子，唔係全站村屋起步價。呢啲唔係保證價，亦唔等於你條村一定有。實際以電訊商確認為準。`,
      },
      {
        q: "拉唔到光纖點算？",
        a: "村屋未必拉到光纖。可以先睇 [5G 家居攻略](/guides/home5g)，或者約 [實地視察同現場測 5G](/guides/village)。覆蓋以電訊商確認為準。",
      },
      {
        q: "可唔可以用私樓表上嘅價？",
        a: "唔可以。私樓 1000M 例子見 [私樓 1000M 參考月費](/guides/private-1000-fees)。村屋係另一套計劃，唔好套用公屋／居屋／私樓月費。頁上例子只係站內列出、僅供參考。",
      },
      {
        q: "丁屋光纖月費同村屋一樣？",
        a: "丁屋同村屋都歸入村屋計劃，唔好套用公屋／居屋／私樓月費。實際村屋光纖月費以電訊商確認為準，表上只係站內列出例子。",
      },
      {
        q: "特選村屋計劃係咪每條村都有？",
        a: `唔係。香港寬頻特選村屋 2000M HK$229 係特選村屋例子，唔等於新界每條村都有，亦唔係表上起步價。${VILLAGE_SPECIFIED_ADDRESS_CITE}覆蓋以電訊商確認為準。`,
      },
      {
        q: "係咪保證價？",
        a: "唔係保證價。站內列出只供參考，實際月費、合約同覆蓋一律以電訊商確認為準。",
      },
    ],
    faqEn: [
      {
        q: "What are typical village fibre monthly fees?",
        a: `${VILLAGE_SPECIFIED_ADDRESS_CITE_EN} This page is the full table, up to Netvigator village 2500M HK$376 / 36 months. HKBN selected village 2000M at HK$229 / 24 months is another listed example, not the sitewide village starting fee. These are not guaranteed prices and do not mean every village has them.`,
      },
      {
        q: "What if fibre cannot be pulled?",
        a: "Village houses may not get fibre. See [5G home](/guides/home5g), or book [an on-site visit / 5G test](/guides/village). Coverage is confirmed by the carrier.",
      },
      {
        q: "Can I use the private-estate table prices?",
        a: "No. Private-estate 1000M examples: [private-estate 1000M reference fees](/guides/private-1000-fees). Village plans are a separate set. Do not reuse public / HOS / private fees. The examples on this page are listed on the site, for reference only.",
      },
      {
        q: "Are ding uk fees the same as village fibre fees?",
        a: "Ding uk and village houses both use village plans. Do not reuse public / HOS / private fees. Actual village fibre fees are confirmed by the carrier; the table is listed examples only.",
      },
      {
        q: "Does every village have the selected-village plans?",
        a: `No. HKBN selected village 2000M at HK$229 is a selected-village example. It is not every village in the New Territories, and it is not the sitewide village starting fee. ${VILLAGE_SPECIFIED_ADDRESS_CITE_EN} Coverage is confirmed by the carrier.`,
      },
      {
        q: "Is this a guaranteed price?",
        a: "No. Listed fees are for reference only. Actual fees, contracts and coverage are confirmed by the carrier.",
      },
    ],
  },
  {
    slug: "estate-filter",
    minutes: 5,
    category: "fiber",
    seoTitle: "屋苑篩點用：對樓類同參考計劃｜齊Quote",
    h1: "齊Quote 點用屋苑篩？",
    description:
      "輸入屋苑，對樓類同參考適用計劃。名唔全或者入伙限定唔等於全港都有。覆蓋以電訊商確認為準。",
    title: "齊Quote 點用屋苑篩？",
    excerpt: "輸入屋苑，對樓類同參考適用計劃。覆蓋以電訊商確認，篩完唔等於已經裝到。",
    titleEn: "How to use the ChaiQuote estate filter",
    excerptEn: "Type an estate to match housing type and reference-applicable plans. Coverage is confirmed by the carrier.",
    descriptionEn:
      "Type an estate name to match housing type and reference-applicable plans. Incomplete names or intake-only offers are not city-wide. Coverage is confirmed by the carrier.",
    h1En: "How do I use the ChaiQuote estate filter?",
    published: "2026-09-11",
    modified: "2026-09-14",
    related: ["fiber", "village", "public-hos-fees", "private-1000-fees", "public-vs-hos", "switch-broadband"],
    plans: [
      { href: "/", label: "返首頁搜屋苑" },
      { href: "/plans?cat=broadband", label: "去光纖格價" },
    ],
    estates: [
      { href: "/estates", label: "屋苑目錄" },
      { href: "/guides/village", label: "村屋點算" },
    ],
    body: [
      {
        heading: "屋苑篩做咩",
        paragraphs: [
          "喺首頁搜尋框輸入屋苑名，系統會對樓類，再列出**參考適用**計劃。**覆蓋以電訊商確認**，篩完唔等於已經裝到。",
        ],
      },
      {
        heading: "三步用屋苑篩",
        paragraphs: [
          "跟住三步：輸入 → 睇卡 → 分享或 WhatsApp。",
          "唔知屋苑名或者想講條件，可用頁面「AI 篩選（測試版）」講樓類或預算；對到會列出參考計劃（僅供參考）。價錢睇卡片，實際以電訊商確認為準。",
        ],
        table: {
          caption: "三步用屋苑篩",
          headers: ["步驟", "做咩"],
          rows: [
            {
              label: "輸入",
              value: "入屋苑名，對樓類。",
              href: "/",
            },
            {
              label: "睇卡",
              value: "月費、合約、路由器。",
              href: "/plans?cat=broadband",
            },
            {
              label: "分享或 WhatsApp",
              value: "查核報價，確認覆蓋。",
              href: "/estates",
            },
          ],
        },
      },
      {
        heading: "使用注意",
        paragraphs: [
          "名唔全、錯字或者嘈音，結果可能唔準；可以改少少字再試，或者去 [屋苑目錄](/estates) 搵。",
          "入伙限定、快閃計劃只適用指定屋苑，**唔等於全港**都有同一價。",
          "村屋係另一套，見 [村屋寬頻點算](/guides/village)、[村屋光纖月費](/guides/village)。",
          DISCLAIMER,
        ],
      },
    ],
    bodyEn: [
      {
        heading: "What the estate filter does",
        paragraphs: [
          "Type an estate name in the home search box. The site matches the housing type and lists **reference-applicable** plans. **Coverage is confirmed by the carrier**; a filter match is not an install confirmation.",
        ],
      },
      {
        heading: "Three steps",
        paragraphs: [
          "Type → read the card → share or WhatsApp.",
          "If you do not know the estate name or want to describe conditions, use the page **AI filter (Beta)** to mention housing type or budget. Matches list **reference plans** (for reference only). Read fees on the cards; the carrier confirms the actual terms.",
        ],
        table: {
          caption: "Three steps for the estate filter",
          headers: ["Step", "What you do"],
          rows: [
            {
              label: "Type",
              value: "Enter the estate name to match housing type.",
              href: "/",
            },
            {
              label: "Read the card",
              value: "Monthly fee, contract, router.",
              href: "/plans?cat=broadband",
            },
            {
              label: "Share or WhatsApp",
              value: "Check the quote and confirm coverage.",
              href: "/estates",
            },
          ],
        },
      },
      {
        heading: "Notes",
        paragraphs: [
          "Incomplete names, typos or noisy results can miss. Try a shorter name, or browse the [estate directory](/estates).",
          "Intake-only and flash offers apply to named estates. They are **not** the same fee across Hong Kong.",
          "Village houses are a separate set of plans; see [village broadband](/guides/village) and [village fibre fees](/guides/village).",
          DISCLAIMER_EN,
        ],
      },
    ],
    faq: [
      {
        q: "屋苑名唔齊點算？",
        a: "試改少少字、用屋邨／屋苑簡稱，或者去 [屋苑目錄](/estates) 搵。仍然對唔到，用 WhatsApp 報完整名稱同座數。",
      },
      {
        q: "篩完係咪等於裝到？",
        a: "唔係。篩完只係對到**參考適用**計劃，**覆蓋以電訊商確認**，唔等於已經裝到。",
      },
      {
        q: "村屋點處理？",
        a: "村屋唔好用公屋價去估。月費例子見 [村屋光纖月費](/guides/village)。另見 [村屋寬頻點算](/guides/village)，需要可以約 [實地視察](/guides/village)。",
      },
    ],
    faqEn: [
      {
        q: "What if the estate name is incomplete?",
        a: "Try a shorter name or an estate abbreviation, or browse the [estate directory](/estates). If it still misses, WhatsApp the full name and block.",
      },
      {
        q: "Does a filter match mean it can be installed?",
        a: "No. A match only shows **reference-applicable** plans. **Coverage is confirmed by the carrier** — it is not an install confirmation.",
      },
      {
        q: "How should village houses be handled?",
        a: "Do not reuse a public-housing fee for a village house. Fee examples: [village fibre fees](/guides/village). Also see [village broadband](/guides/village); book an [on-site check](/guides/village) if needed.",
      },
    ],
  },
  {
    slug: "is-1000m-enough",
    minutes: 7,
    category: "fiber",
    seoTitle: "家用寬頻 1000M 夠唔夠｜齊Quote",
    h1: "1000M 夠唔夠？幾時先要 2500M",
    description: "多數家庭 1000M 已夠。樓內 Wi-Fi 先於再加速度。實際速度同安裝以電訊商確認。",
    title: "1000M 夠唔夠？幾時先要 2500M",
    excerpt: "一般家用 1000M 夠。多人 4K、成日上傳，先考慮 2500M+。",
    titleEn: "Is 1000M enough at home?",
    excerptEn: "For most homes, yes. Upgrade when many people stream and upload at once.",
    descriptionEn: "Most households are fine on 1000M. Fix Wi-Fi before buying more speed. Install is confirmed by the carrier.",
    h1En: "Is 1000M enough? When to consider 2500M",
    published: "2026-09-09",
    modified: "2026-10-14",
    related: ["fiber", "fiber-vs-5g", "contract-fees", "broadband-total-cost", "1000m-or-2500m"],
    plans: [{ href: "/plans?cat=broadband", label: "去光纖格價" }],
    estates: [
      { href: "/estates/taikoo-shing", label: "太古城" },
      { href: "/estates/mei-foo-sun-chuen", label: "美孚新邨" },
    ],
    body: [
      {
        heading: "結論：多數家庭 1000M 夠",
        paragraphs: [
          "睇片、視像會議、雲端同步、屋企幾部電話同電視一齊用，1000M 光纖對大部分家庭已經有餘地。未必要一開始就追 2500M 或者 10000M。",
          "真正瓶頸好多時唔係入屋光纖，而係舊路由器、Wi-Fi 擺位、牆身同裝置網卡。加速度之前，先問而家 Wi-Fi 係咪已經用盡 1000M。",
        ],
      },
      {
        heading: "用途對照",
        paragraphs: [
          "一兩路 4K、日常開會、上堂：1000M 通常夠。屋企人多、幾路高清同時、經常上傳大檔或者開 NAS：先考慮 2500M。極多裝置、想預留頻寬，先睇更高速率，但要接受月費同設備都可能要跟上。",
          "5G 家居嘅標稱速度唔好直接當光纖 1000M 用：現場訊號同數據上限會限制體驗。比較見 [光纖同 5G 家居點揀](/guides/fiber-vs-5g)。",
        ],
      },
      {
        heading: "樓內 Wi-Fi 先於再加速度",
        paragraphs: [
          "光纖入屋之後，Wi-Fi 6／Wi-Fi 7 路由器、適中擺位、避免微波爐同厚牆阻擋，往往比再買高一檔月費更明顯。合約入面「包路由器」定「送路由器、到期要還」，簽約前問清楚，見 [安裝費、預繳、合約](/guides/contract-fees)。",
          "下一步：[光纖格價](/plans?cat=broadband)。屋苑例子：[太古城](/estates/taikoo-shing)、[美孚新邨](/estates/mei-foo-sun-chuen)。" + DISCLAIMER,
        ],
      },
    ],
    bodyEn: [
      {
        heading: "Most homes are fine on 1000M",
        paragraphs: [
          "Streaming, video calls, cloud sync, and several phones and TVs at once: 1000M fibre already has headroom for most households. You do not have to chase 2500M or 10000M from day one.",
          "The real bottleneck is often an old router, Wi-Fi placement, walls, or the device’s network card — not the fibre into the home. Before paying for more speed, check whether the current Wi-Fi is already using the full 1000M.",
        ],
      },
      {
        heading: "What you actually use",
        paragraphs: [
          "One or two 4K streams, daily calls and classes: 1000M is usually enough. A busy home, several HD streams at once, frequent large uploads or a NAS: consider 2500M. Very many devices, or spare bandwidth, may need a higher rate — and a higher fee and better hardware.",
          "Do not treat a 5G home headline speed as fibre 1000M. On-site signal and data caps limit the experience. Compare: [fibre vs 5G home](/guides/fiber-vs-5g).",
        ],
      },
      {
        heading: "Fix in-home Wi-Fi before buying more speed",
        paragraphs: [
          "After fibre is in, a Wi-Fi 6 / Wi-Fi 7 router, sensible placement, and avoiding microwaves and thick walls often help more than the next speed tier. Ask whether the contract “includes” a router or “gifts” one that must be returned; see [install, prepay, contract](/guides/contract-fees).",
          "Next: [fibre compare](/plans?cat=broadband). Estate examples: [Taikoo Shing](/estates/taikoo-shing), [Mei Foo Sun Chuen](/estates/mei-foo-sun-chuen). " + DISCLAIMER_EN,
        ],
      },
    ],
  },
  {
    slug: "broadband-total-cost",
    minutes: 6,
    category: "fiber",
    seoTitle: "寬頻合約總成本點計：標示月費同實際平均月費｜齊Quote",
    h1: "寬頻合約總成本點計：標示月費同實際平均月費",
    description:
      "標示月費唔等於合約期內實際平均月費。要計免月費、回贈、預繳、安裝費同行政費；公屋、居屋、私樓同村屋數字唔好混用。僅供參考，以電訊商確認為準。",
    title: "寬頻合約總成本點計：標示月費同實際平均月費",
    excerpt:
      "標示月費唔等於實際平均月費。要計合約期、免月費、現金回贈、超市禮券、預繳、未豁免安裝費同行政費，樓類唔好混用。",
    titleEn: "How to calculate broadband total contract cost",
    excerptEn:
      "The listed monthly fee is not the real average monthly fee. Count the contract length, free months, cash rebates, supermarket vouchers, prepayment, and any installation or admin fee that is not waived. Do not mix housing types.",
    descriptionEn:
      "The listed monthly fee is not the average you pay over the contract. Count free months, rebates, prepayment and installation fees. Public, HOS, private and village fees must not be mixed. For reference only.",
    h1En: "How to calculate broadband total contract cost",
    published: "2026-10-14",
    modified: "2026-11-20",
    plansOnlyCta: true,
    related: [
      "fiber",
      "home-broadband-2026",
      "public-vs-hos",
      "estate-filter",
      "contract-fees",
      "is-1000m-enough",
    ],
    plans: [
      {
        href: "/plans?cat=broadband",
        label: "按樓類睇光纖計劃",
        labelEn: "Compare fibre by housing type",
      },
    ],
    estates: [],
    disclaimer:
      "以上例子僅供示範計法，連同站內列出計劃一律只供參考，唔係排名，亦唔保證你座樓一定有；實際覆蓋、安裝期、月費、合約同路由器條款，一律以電訊商確認為準。",
    disclaimerEn:
      "The example above only shows the method. Plans listed on this site are a reference, not a ranking, and they do not mean your building has them. The carrier confirms coverage, install timing, the fee, the contract and router terms.",
    faq: [
      {
        q: "標示月費同平均月費，邊個先係齊Quote 引用？",
        a: "計劃卡、比較表同開首引用一律用牌面月費。平均月費係你計完條款之後用嚟判斷，唔會取代站內引用。",
      },
      {
        q: "有免月費，係咪一定平過牌面？",
        a: "唔一定。將安裝費、預繳、行政費同回贈一齊計，平均可以接近甚至高過牌面。",
      },
      {
        q: "禮券同現金回贈點計？",
        a: "現金回贈直接減總支出；禮券只計面值，並要睇領取時間、使用限期同門檻。未到手就當未減。",
      },
      {
        q: "點解唔好用其他樓類嘅月費來計？",
        a: "計劃同牌面通常按樓類分開。用私樓價估公屋，或者用指定地址村屋優惠估所有村屋，總成本會失準。",
      },
      {
        q: "轉台解約費要唔要計入平均月費？",
        a: "唔好。解約費要計入轉台實際成本同回本期，唔計入呢頁嘅日常實際平均月費。轉台點計，見[轉台實際成本同回本期](https://www.chaiquote.hk/guides/switch-broadband#轉台實際成本同回本期)。",
      },
    ],
    faqEn: [
      {
        q: "Which figure does ChaiQuote cite, the listed fee or the average?",
        a: "Plan cards, comparison tables and the opening cite use the listed monthly fee. The average is what you use after you have counted the terms. It does not replace the cite on this site.",
      },
      {
        q: "If some months are free, is the average always below the listed fee?",
        a: "Not always. Count the installation fee, prepayment, admin fee and rebate together. The average can land close to the listed fee, or above it.",
      },
      {
        q: "How do a voucher and a cash rebate count?",
        a: "A cash rebate comes straight off the total. A voucher counts only as its face value, and you still check when you receive it, the expiry and any minimum spend. If you do not have it yet, do not subtract it.",
      },
      {
        q: "Why not use another housing type’s fee?",
        a: "Plans and listed fees are usually split by housing type. Using a private-flat fee for public housing, or a specified-address village promo for every village house, throws the total off.",
      },
    ],
    body: [
      {
        heading: "牌面月費係用來比較，平均月費要自己計",
        paragraphs: [
          "計劃卡、比較表同開首引用，齊Quote 一律用**牌面月費**（就係計劃卡上嘅標示月費）。呢個數方便並排比較，但唔等於你喺成段合約入面，平均每個月實際要出嘅錢。",
          "實際平均月費要自己計：將合約期內所有要付嘅錢加起來，減走現金回贈同禮券面值，再除以**合約總月數**。計出嚟嘅平均數只供你判斷性價比，**唔好當成站內引用，亦唔好要求計劃卡改顯示呢個數**。",
          "計之前先分清呢幾項：",
          "**合約總月數**，同實際要付錢嘅月數（扣免月費月份）",
          "**現金回贈**、**超市禮券**（只計面值，並要睇幾時先攞到、有冇使用限期）",
          "**預繳**、未豁免嘅**安裝費／搬遷費**，以及合約列明嘅**行政費或服務費**",
          "提早終止點計，簽約前要問清楚；未違約就唔好提早計入平均月費",
          "雜費逐項拆解，見[月費以外：安裝費、預繳、合約](/guides/contract-fees)。",
        ],
        flow: [
          {
            kind: "p",
            text: "計劃卡、比較表同開首引用，齊Quote 一律用**牌面月費**（就係計劃卡上嘅標示月費）。呢個數方便並排比較，但唔等於你喺成段合約入面，平均每個月實際要出嘅錢。",
          },
          {
            kind: "p",
            text: "實際平均月費要自己計：將合約期內所有要付嘅錢加起來，減走現金回贈同禮券面值，再除以**合約總月數**。計出嚟嘅平均數只供你判斷性價比，**唔好當成站內引用，亦唔好要求計劃卡改顯示呢個數**。",
          },
          { kind: "p", text: "計之前先分清呢幾項：" },
          {
            kind: "ul",
            items: [
              "**合約總月數**，同實際要付錢嘅月數（扣免月費月份）",
              "**現金回贈**、**超市禮券**（只計面值，並要睇幾時先攞到、有冇使用限期）",
              "**預繳**、未豁免嘅**安裝費／搬遷費**，以及合約列明嘅**行政費或服務費**",
              "提早終止點計，簽約前要問清楚；未違約就唔好提早計入平均月費",
            ],
          },
          {
            kind: "p",
            text: "雜費逐項拆解，見[月費以外：安裝費、預繳、合約](/guides/contract-fees)。",
          },
        ],
      },
      {
        heading: "點計真實平均月費",
        paragraphs: [
          "公式如下：",
          "**（牌面月費 × 實付月數 ＋ 未豁免安裝費 ＋ 預繳 ＋ 其他一次性收費 − 現金回贈 − 禮券面值）÷ 合約總月數**",
          "下面用一個**假設例子**示範計法，數字唔代表任何一張計劃卡，亦唔係站內引用。",
          "假設牌面月費 **HK$98**／月、**36** 個月合約、其中 **3** 個月免月費：實付 33 個月，月費合計 **HK$3,234**。若只計月費，平均約 **HK$89.8**／月。",
          "如果同一份合約仲有未豁免安裝費 **HK$800**、現金回贈 **HK$500**，總支出變成 **HK$3,534**，平均約 **HK$98.2**／月。免月費睇落平咗一截，加返安裝費、減走回贈之後，可以同牌面幾乎一樣，甚至更高。",
          "仲有三處好易計漏：",
          "禮券只計面值，使用限期同門檻都要睇；未到手就當未減。",
          "合約若列明行政費或服務費，要一併加進總支出，再除以合約月數。",
          "計劃卡上嘅牌面月費，有時已經綑綁流動電話、家居電話或者電視。呢類要用整份合約去計平均，唔好用淨寬頻嘅平均，去對已經包咗其他服務嘅牌面。",
          "村屋要分清**指定地址優惠**同系列**正價**：兩筆都係牌面月費，唔係平均月費，亦唔等於所有村屋都用同一個數。數字以[村屋光纖月費](/guides/village)為準。",
        ],
        flow: [
          { kind: "p", text: "公式如下：" },
          {
            kind: "formula",
            text: "（牌面月費 × 實付月數 ＋ 未豁免安裝費 ＋ 預繳 ＋ 其他一次性收費 − 現金回贈 − 禮券面值）÷ 合約總月數",
          },
          {
            kind: "p",
            text: "下面用一個**假設例子**示範計法，數字唔代表任何一張計劃卡，亦唔係站內引用。",
          },
          {
            kind: "rows",
            items: [
              "假設牌面月費 **HK$98**／月、",
              "**36** 個月合約、",
              "其中 **3** 個月免月費：",
              "實付 33 個月，",
              "月費合計 **HK$3,234**。",
              "若只計月費，平均約 **HK$89.8**／月。",
            ],
          },
          {
            kind: "rows",
            items: [
              "如果同一份合約仲有未豁免安裝費 **HK$800**、",
              "現金回贈 **HK$500**，",
              "總支出變成 **HK$3,534**，",
              "平均約 **HK$98.2**／月。",
            ],
          },
          {
            kind: "p",
            text: "免月費睇落平咗一截，加返安裝費、減走回贈之後，可以同牌面幾乎一樣，甚至更高。",
          },
          { kind: "p", text: "仲有三處好易計漏：" },
          {
            kind: "ul",
            items: [
              "禮券只計面值，使用限期同門檻都要睇；未到手就當未減。",
              "合約若列明行政費或服務費，要一併加進總支出，再除以合約月數。",
              "計劃卡上嘅牌面月費，有時已經綑綁流動電話、家居電話或者電視。呢類要用整份合約去計平均，唔好用淨寬頻嘅平均，去對已經包咗其他服務嘅牌面。",
            ],
          },
          {
            kind: "p",
            text: "村屋要分清**指定地址優惠**同系列**正價**：兩筆都係牌面月費，唔係平均月費，亦唔等於所有村屋都用同一個數。數字以[村屋光纖月費](/guides/village)為準。",
          },
        ],
      },
      {
        heading: "如果係轉台",
        paragraphs: [
          "如果係轉台，舊約解約費要計入轉台實際成本同回本期，唔好計入呢頁嘅日常實際平均月費。轉台點計，見[轉台實際成本同回本期](https://www.chaiquote.hk/guides/switch-broadband#轉台實際成本同回本期)。",
        ],
      },
      {
        heading: "樓類唔好混用",
        paragraphs: [
          "公屋、居屋、私樓同村屋通常唔同計劃、唔同牌面月費。批量合約、指定供應商同入線安排都會影響。用錯樓類嘅數字去估自己屋苑，平均月費會一開始就計錯。",
          "先用屋苑篩對樓類，再睇該樓類計劃卡上嘅牌面月費、免月費、回贈同安裝條款，然後用上面公式計一次。",
        ],
      },
      {
        heading: "下一步：對自己地址格價",
        paragraphs: [
          "開[光纖格價](/plans?cat=broadband)，揀啱樓類，或者喺首頁輸入屋苑。計劃卡對完牌面月費、合約期同適用樓類，用上面公式計平均，再向電訊商確認覆蓋、安裝期同條款。",
          "六大電訊 1000M 參考月費表見[2026 家居寬頻 1000M](/guides/home-broadband-2026)。唔知點用屋苑篩，可以睇[齊Quote 點用屋苑篩](/guides/estate-filter)。",
        ],
      },
    ],
    bodyEn: [
      {
        heading: "The listed fee is for comparison. You calculate the average",
        paragraphs: [
          "Plan cards, comparison tables and the opening cite on ChaiQuote all use the **listed monthly fee** (the fee printed on the plan card). That number is there so you can compare plans side by side. It is not what you actually pay, on average, across the whole contract.",
          "You calculate the real average yourself: add everything you pay during the contract, subtract the cash rebate and the face value of the vouchers, then divide by the **total contract months**. The average is only for judging value. **Do not treat it as a cite on this site, and do not ask for the plan card to display it.**",
          "Separate these before you calculate:",
          "**Total contract months**, and the months you actually pay (after free months)",
          "**Cash rebate** and **supermarket vouchers** (face value only, and check when you receive them and whether they expire)",
          "**Prepayment**, any **installation / relocation fee** that is not waived, and any **admin or service fee** the contract names",
          "Ask how early termination is counted before you sign. Do not fold it into the average before you have broken the contract",
          "Each extra charge is broken out in [beyond the monthly fee: install, prepay, contract](/guides/contract-fees).",
        ],
        flow: [
          {
            kind: "p",
            text: "Plan cards, comparison tables and the opening cite on ChaiQuote all use the **listed monthly fee** (the fee printed on the plan card). That number is there so you can compare plans side by side. It is not what you actually pay, on average, across the whole contract.",
          },
          {
            kind: "p",
            text: "You calculate the real average yourself: add everything you pay during the contract, subtract the cash rebate and the face value of the vouchers, then divide by the **total contract months**. The average is only for judging value. **Do not treat it as a cite on this site, and do not ask for the plan card to display it.**",
          },
          { kind: "p", text: "Separate these before you calculate:" },
          {
            kind: "ul",
            items: [
              "**Total contract months**, and the months you actually pay (after free months)",
              "**Cash rebate** and **supermarket vouchers** (face value only, and check when you receive them and whether they expire)",
              "**Prepayment**, any **installation / relocation fee** that is not waived, and any **admin or service fee** the contract names",
              "Ask how early termination is counted before you sign. Do not fold it into the average before you have broken the contract",
            ],
          },
          {
            kind: "p",
            text: "Each extra charge is broken out in [beyond the monthly fee: install, prepay, contract](/guides/contract-fees).",
          },
        ],
      },
      {
        heading: "How to calculate the real average monthly fee",
        paragraphs: [
          "The formula:",
          "**(listed monthly fee × months paid ＋ installation not waived ＋ prepayment ＋ other one-off charges − cash rebate − voucher face value) ÷ total contract months**",
          "The **hypothetical example** below only shows the method. The figures are not any plan card, and they are not a cite on this site.",
          "Suppose the listed fee is **HK$98** a month, the contract is **36** months, and **3** of those months are free: you pay for 33 months, and the monthly fees total **HK$3,234**. If you count only the monthly fees, the average is about **HK$89.8** a month.",
          "If the same contract also has an installation fee of **HK$800** that is not waived, and a cash rebate of **HK$500**, the total becomes **HK$3,534**, and the average is about **HK$98.2** a month. The free months look like a cut. After you add the installation fee and subtract the rebate, the average can sit almost on the listed fee, or above it.",
          "Three things are easy to leave out:",
          "A voucher counts only as its face value. Check the expiry and any minimum spend. If you do not have it yet, do not subtract it.",
          "If the contract names an admin or service fee, add it to the total, then divide by the contract months.",
          "The listed fee on a plan card is sometimes bundled with a mobile line, a home phone or TV. Average the whole contract. Do not compare a broadband-only average with a listed fee that already includes other services.",
          "For a village house, keep the **specified-address promo** and the series **list price** apart. Both are listed monthly fees, not an average, and they are not one number for every village house. Use the figures on [village fibre fees](/guides/village).",
        ],
        flow: [
          { kind: "p", text: "The formula:" },
          {
            kind: "formula",
            text: "(listed monthly fee × months paid ＋ installation not waived ＋ prepayment ＋ other one-off charges − cash rebate − voucher face value) ÷ total contract months",
          },
          {
            kind: "p",
            text: "The **hypothetical example** below only shows the method. The figures are not any plan card, and they are not a cite on this site.",
          },
          {
            kind: "rows",
            items: [
              "Suppose the listed fee is **HK$98** a month, ",
              "the contract is **36** months, ",
              "and **3** of those months are free: ",
              "you pay for 33 months, ",
              "and the monthly fees total **HK$3,234**. ",
              "If you count only the monthly fees, the average is about **HK$89.8** a month.",
            ],
          },
          {
            kind: "rows",
            items: [
              "If the same contract also has an installation fee of **HK$800** that is not waived, ",
              "and a cash rebate of **HK$500**, ",
              "the total becomes **HK$3,534**, ",
              "and the average is about **HK$98.2** a month. ",
            ],
          },
          {
            kind: "p",
            text: "The free months look like a cut. After you add the installation fee and subtract the rebate, the average can sit almost on the listed fee, or above it.",
          },
          { kind: "p", text: "Three things are easy to leave out:" },
          {
            kind: "ul",
            items: [
              "A voucher counts only as its face value. Check the expiry and any minimum spend. If you do not have it yet, do not subtract it.",
              "If the contract names an admin or service fee, add it to the total, then divide by the contract months.",
              "The listed fee on a plan card is sometimes bundled with a mobile line, a home phone or TV. Average the whole contract. Do not compare a broadband-only average with a listed fee that already includes other services.",
            ],
          },
          {
            kind: "p",
            text: "For a village house, keep the **specified-address promo** and the series **list price** apart. Both are listed monthly fees, not an average, and they are not one number for every village house. Use the figures on [village fibre fees](/guides/village).",
          },
        ],
      },
      {
        heading: "Do not mix housing types",
        paragraphs: [
          "Public housing, HOS, private flats and village houses usually have different plans and different listed fees. Bulk contracts, a nominated provider and how the line comes in all change the figure. Use another housing type’s number for your own estate, and the average is wrong from the start.",
          "Match the housing type with the estate filter, then read that type’s listed fee, free months, rebate and installation terms, and run the formula above once.",
        ],
      },
      {
        heading: "Next: compare your own address",
        paragraphs: [
          "Open [fibre compare](/plans?cat=broadband) and pick the housing type, or type the estate on the home page. After the plan card, check the listed fee, the contract length and the housing type, run the formula above, then ask the carrier to confirm coverage, the install window and the terms.",
          "The six-carrier 1000M reference table is [2026 home broadband 1000M](/guides/home-broadband-2026). For the estate filter, see [how ChaiQuote’s estate filter works](/guides/estate-filter).",
        ],
      },
    ],
  },
  {
    slug: "1000m-or-2500m",
    minutes: 6,
    category: "fiber",
    seoTitle: "1000M 同 2500M 寬頻點揀｜齊Quote",
    h1: "1000M 同 2500M 寬頻點揀",
    description:
      "一般家庭 1000M 已足夠日常使用。2500M 適合同時多路大檔下載或重度上傳。實際體感受路由器同屋內佈線影響。先確認屋苑覆蓋，再比較總成本。僅供參考。",
    title: "1000M 同 2500M 寬頻點揀",
    excerpt: "一般家庭 1000M 已足夠。2500M 適合同時多路大檔下載。先確認覆蓋再比較總成本。",
    titleEn: "How to choose between 1000M and 2500M broadband",
    excerptEn:
      "1000M is enough for most homes. 2500M suits simultaneous large downloads or heavy upload. Confirm coverage first, then compare total cost.",
    descriptionEn:
      "1000M is enough for most households. 2500M suits simultaneous large downloads or heavy upload. Real experience depends on the router and internal wiring. Confirm estate coverage first, then compare total cost. For reference only.",
    h1En: "How to choose between 1000M and 2500M",
    published: "2026-10-14",
    modified: "2026-11-01",
    related: ["fiber", "broadband-total-cost", "home-broadband-2026", "estate-filter", "is-1000m-enough"],
    plans: [{ href: "/plans?cat=broadband", label: "去光纖格價" }],
    estates: [{ href: "/estates", label: "屋苑目錄" }],
    body: [
      {
        heading: "一般家庭 1000M 已足夠",
        paragraphs: [
          "1000M 光纖入屋已可以應付多設備同時使用、4K 串流同在家工作。大多數家庭日常使用唔會感到明顯瓶頸。",
          "實際體感亦受路由器規格、屋內佈線同同時使用裝置數量影響，唔單止取決於標示速度。",
        ],
      },
      {
        heading: "2500M 適合邊類情況",
        paragraphs: [
          "2500M 適合同時有多路大檔下載、重度上傳（例如雲端備份或創作）、或者家中有多個重度用戶同時使用。",
          "如果屋苑有 2500M 覆蓋，可以同 1000M 一齊比較總成本同合約期，再決定是否值得升級。",
        ],
      },
      {
        heading: "先確認覆蓋再比較",
        paragraphs: [
          "唔係每個屋苑都有 2500M。先用屋苑篩對樓類同可用速度，再睇該樓類的計劃卡。",
          "村屋、公屋同私樓的可用速度同月費通常唔同，唔好用其他樓類的數字去估。六大電訊 1000M 參考月費表見 [2026 家居寬頻 1000M](/guides/home-broadband-2026)。",
          "比較時一併睇總成本（合約期、免月費、回贈），唔好只睇標示月費。見 [寬頻合約總成本點計](/guides/broadband-total-cost)。",
        ],
      },
      {
        heading: "下一步",
        paragraphs: [
          "輸入屋苑確認樓類同可用計劃，再按需要比較 1000M 同 2500M 的總成本。最後用 WhatsApp 核實覆蓋同安裝。",
          DISCLAIMER,
        ],
      },
    ],
    bodyEn: [
      {
        heading: "1000M is enough for most homes",
        paragraphs: [
          "1000M fibre to the home handles multiple devices, 4K streaming and work from home for most households.",
          "Real experience also depends on the router, internal wiring and the number of simultaneous users, not only the listed speed.",
        ],
      },
      {
        heading: "When 2500M makes sense",
        paragraphs: [
          "2500M suits simultaneous large downloads, heavy upload (cloud backup or content creation), or several heavy users at the same time.",
          "If the estate has 2500M coverage, compare the total cost and contract length with 1000M before deciding.",
        ],
      },
      {
        heading: "Confirm coverage first",
        paragraphs: [
          "Not every estate has 2500M. Match the estate and housing type first, then read the available plan cards.",
          "Village, public and private estates usually differ in available speed and fee. Do not reuse numbers from another housing type. Six-carrier 1000M table: [2026 home broadband 1000M](/guides/home-broadband-2026).",
          "Compare total cost (contract length, free months, rebates) as well as the listed fee. See [how to calculate total contract cost](/guides/broadband-total-cost).",
        ],
      },
      {
        heading: "Next step",
        paragraphs: [
          "Enter the estate to confirm the housing type and available plans, then compare the total cost of 1000M and 2500M if both are available. Confirm coverage by WhatsApp.",
          DISCLAIMER_EN,
        ],
      },
    ],
  },
  {
    slug: "switch-broadband",
    minutes: 14,
    category: "fiber",
    seoTitle: "2027 轉台寬頻：完約日、先裝後停、先安裝後生效｜齊Quote",
    h1: "2027 轉台寬頻：完約日、先裝後停、先安裝後生效",
    description:
      "2027 轉台寬頻：先查完約日，唔好先取消舊台。家居寬頻唔能夠攜號，要先裝後停。「先安裝後生效」同「先裝後停」唔同。固網電話攜號要分開處理。實際安排以電訊商確認為準。",
    title: "2027 轉台寬頻：完約日、先裝後停、先安裝後生效",
    excerpt:
      "2027 轉台寬頻：先查完約日，唔好先取消舊台。家居寬頻唔能夠攜號，要先裝後停。「先安裝後生效」同「先裝後停」唔同。固網電話攜號要分開處理。實際安排以電訊商確認為準。",
    opening: [
      { text: "轉家居寬頻要先查舊約完約日，再約新線安裝期，而唔係先取消舊台。" },
      { text: "家居寬頻唔能夠攜號，要先裝後停：新線裝好、測到上網，先停舊台，減少斷網空窗。" },
      {
        text: "留手機號碼係另一套攜號流程，見[攜號轉台點樣做，先唔會斷線](https://www.chaiquote.hk/guides/port-in)。",
        caveat: "實際安裝期同完約安排以電訊商確認為準。",
      },
      {
        text: "若要保留家居固網電話號碼，同取消寬頻、同手機攜號都要分開處理，唔好未辦轉攜就先行取消固網電話。詳見下文。",
      },
    ],
    titleEn: "Switching fibre with less downtime",
    excerptEn: "Check the old contract end date, then book the new install. Broadband cannot port a number — install first, then stop the old line.",
    descriptionEn:
      "Check the old contract and the new install date before you switch. Broadband cannot port a number; install the new line first, then stop the old one. Do not break a contract unlawfully. The carrier confirms the schedule.",
    h1En: "Switching broadband: old contract, install date, handover",
    published: "2026-09-09",
    modified: "2026-11-20",
    plansOnlyCta: true,
    related: [
      "early-termination",
      "port-in",
      "contract-fees",
      "move-broadband",
      "new-estate-intake-broadband-timeline",
      "broadband-renewal",
      "broadband-total-cost",
      "hk-telecom-broadband-price-comparison",
      "fiber",
      "home-broadband-2026",
    ],
    plans: [{ href: "https://www.chaiquote.hk/plans?cat=broadband", label: "光纖格價" }],
    estates: [],
    disclaimer:
      "以上僅供參考，唔係排名，亦唔保證你座樓一定有；實際覆蓋、安裝期、月費、合約同路由器條款，一律以電訊商確認為準。報酬披露見頁尾。",
    body: [
      {
        heading: "轉寬頻最易搞混嘅 4 個概念",
        paragraphs: [
          "簽約或交終止服務申請表（Cut Form）前，先用下表分清四條唔同嘅處理線，避免搞錯次序而斷網，或者未辦好轉攜就取消固網電話。",
        ],
        matrix: {
          caption: "先裝後停、先安裝後生效、固網電話攜號同手機攜號轉台對照。",
          headers: ["概念／流程", "適用服務", "核心意思同做法", "可唔可以留原號碼", "關鍵提醒"],
          rows: [
            [
              "先裝後停",
              "家居光纖寬頻",
              "新供應商上門拉線，實測成功上網後，先辦理舊台終止",
              "唔適用（家居寬頻唔能夠攜號）",
              "唔好為慳幾日重疊月費而先停舊線；新線若改期，屋企會斷網",
            ],
            [
              "先安裝後生效",
              "個別指定寬頻計劃（唔係全行標準）",
              "新台可先上門裝線，合約同月費延至雙方約定嘅「開始使用日」先起計，用來銜接舊約完約日",
              "唔適用",
              "可預幾耐視個別條款而定；裝妥後即使未到生效日，都可能已受合約約束，中途取消或須收費",
            ],
            [
              "固網電話攜號",
              "傳統家居固網電話／第一類 IP 電話",
              "簽署「客戶終止服務通知書」，授權新營辦商代辦號碼轉攜；資料須同舊台登記相符",
              "可以（第二類 IP 電話一般除外）",
              "同取消寬頻係兩條獨立流程；唔好未辦妥轉攜就先行取消固網電話",
            ],
            [
              "手機攜號轉台",
              "流動電話月費／儲值卡",
              "由新流動網絡商按指定安排接管原有手機號碼，唔使上門拉線",
              "可以",
              "同家居寬頻轉台唔係同一套流程；步驟見[攜號轉台點樣做，先唔會斷線](https://www.chaiquote.hk/guides/port-in)",
            ],
          ],
        },
      },
      {
        heading: "先查舊約完約日",
        paragraphs: [
          "轉寬頻唔係攜號。新供應商要上門拉線或者換機，舊合約亦可能未完。第一步係睇清楚**完約日**、**提早終止費**、有冇搬遷或者轉台條款，而唔係先取消舊台。",
          "寬頻**唔能夠攜號**；做法係**先裝後停**（新線測好先停舊台）。提早終止要按你同電訊商簽嘅合約處理；Cut Form 同通知期細節，見[寬頻提早終止合約點計違約金](https://www.chaiquote.hk/guides/early-termination)。",
        ],
      },
      {
        heading: "轉台前對一次嘅清單",
        paragraphs: [
          "簽約或者約安裝之前，用下表對一次，並分清每項開支喺計數時屬邊一類。",
          "喺齊Quote比較新計劃時，站內展示計劃卡上嘅**牌面月費**，方便同類並排。計入免月費、現金回贈、禮券同雜費後嘅「真實平均月費」只供你自己判斷，唔好當成站內牌面引用。計法見[寬頻合約總成本點計：標示月費同實際平均月費](https://www.chaiquote.hk/guides/broadband-total-cost)及[月費以外：安裝費、預繳、合約](https://www.chaiquote.hk/guides/contract-fees)。",
        ],
        matrix: {
          caption: "轉台前七項核對同開支歸類。",
          keepWords: true,
          headers: ["核對項目", "向新／舊電訊商查核重點", "計數歸類", "注意事項"],
          rows: [
            [
              "1. 舊約完約日同截數日",
              "查清合約到期日、賬單截數日，以及提早終止合約嘅違約金計法",
              "提早解約費計入「轉台實際成本」",
              "唔好假設完約就自動停機，或者自動平價續約；部分計劃完約後會跳回正價按月收費",
            ],
            [
              "2. 舊台 Cut Form 及通知期",
              "終止服務申請表（Cut Form）提交途徑，以及要提前幾多日通知",
              "遲交或可能衍生額外月份正價月費",
              "全行並無劃一 30 日或 60 日通知期，以你份舊合約及該營辦商當時安排為準；詳見[寬頻提早終止合約點計違約金](https://www.chaiquote.hk/guides/early-termination)",
            ],
            [
              "3. 新線安裝期同路經",
              "最快上門日期、要唔要管理處批文；舊樓或村屋會唔會因睇位拉線而加長排期",
              "影響新舊線重疊日數",
              "村屋有時要現場視察先確定入屋路經，見[村屋寬頻：實地視察同現場測 5G](https://www.chaiquote.hk/guides/village)",
            ],
            [
              "4. 安裝費、預繳及一次性行政費",
              "安裝費是否豁免及豁免條件、有冇預繳、新計劃有冇未豁免嘅一次性行政費",
              "計入「轉台實際成本」嘅一次性開支",
              "預繳及安裝費已計入轉台實際成本時，唔好再重複計入月費差額；部分手機計劃先常見嘅每月行政費 HK$18 或 HK$28，唔好誤套入光纖或 5G 家居例子",
            ],
            [
              "5. 路由器借還條款",
              "跟機路由器屬送出免還、包用，定係完約後要歸還；舊台還機限期一併問清楚",
              "向電訊商確認遺失或逾期未還會點處理",
              "舊台退租時問清楚光纖機（ONU）及借用路由器歸還門市同限期；唔好當成一律 30 日內歸還，或一律要賠",
            ],
            [
              "6. 新舊線交接停機時機",
              "確認新線裝妥並實測上網後，先正式截停舊線（先裝後停）",
              "重疊期雙線月費要獨立另計，未包括在「轉台實際成本」之內",
              "幾日重疊可能要同時付新舊兩條線月費，但穩陣過斷網空窗",
            ],
            [
              "7. 家居固網電話去留",
              "若要保留原有固網電話號碼，先向新台查詢轉攜安排，並核對登記資料",
              "向新舊營辦商確認有冇額外手續費",
              "先辦轉攜授權，唔好未辦妥就當普通取消去停固網電話",
            ],
          ],
        },
      },
      {
        heading: "轉台實際成本同回本期",
        paragraphs: [
          "轉寬頻除咗對好舊約完約日同新線安裝期，仲要計轉台實際成本同回本期，先決定而家轉定等到完約。",
          "轉台實際成本 = 舊約解約費 + 新計劃一次性開支（未豁免安裝費、預繳、行政費）。回本期（月）= 轉台實際成本 ÷ 每月月費差額。",
          "每月月費差額，係舊計劃牌面月費減新計劃牌面月費（牌面月費即計劃卡上嘅標示月費）。",
          "若舊或新計劃有免月費或回贈，可另外用真實平均月費估更準嘅差額，方法見[寬頻合約總成本點計](https://www.chaiquote.hk/guides/broadband-total-cost)；呢個平均數只供自己判斷，唔好當成站內引用。預繳同未豁免安裝費已計入轉台實際成本，唔好再摺入月費差額，以免重複計算。解約費只計入轉台實際成本同回本期，唔併入平均月費。",
          "公式入面嘅行政費，係指新計劃實際會收、而且未獲豁免嘅一次性行政費。部分手機計劃先常見每月行政費 HK$18 或 HK$28，唔好把呢筆套入光纖或 5G 家居轉台例子。",
          "若差額係零，或新計劃牌面月費唔低過舊計劃，單靠月費差額計唔到回本，等到完約再轉可能仲平。",
          "解約費（提早終止費）常見計法包括：剩餘月份乘以月費、合約寫明嘅固定金額、設備未攤折舊，以及補回已享優惠或豁免費用；實際點計以你份合約為準，唔好假設每一間電訊商都一樣。詳情亦見[寬頻提早終止合約點計違約金](https://www.chaiquote.hk/guides/early-termination)。",
          "剩餘月份 × 月費：按未完約嘅剩餘月份，乘以合約月費",
          "固定金額：合約寫明一個提早終止金額",
          "設備未攤折舊：路由器等設備尚未攤銷完嘅餘額，可能要補回",
          "補回已享優惠或豁免費用：可能要補回已用優惠、豁免安裝費或其他已享利益；有定無、點計，以合約為準",
          "如果新舊線有重疊，重疊期間可能要同時付兩條線月費；呢筆要另外計，未包括在上面嘅轉台實際成本之內。",
          "自動續約之後，月費可能轉去較高嘅正價月費，亦有合約完約會停；唔好假設「唔理就會停」或者「唔理就會平價續」。續約前要重新計實際平均月費，見[寬頻續約點做：新客價同續約價點計](https://www.chaiquote.hk/guides/broadband-renewal)。",
          "搬屋轉台同樣要先裝後停：新址裝好、測到上網，先停舊址，減少斷網空窗；搬遷費同可否免費搬遷，以電訊商確認為準。見[搬屋寬頻點做：舊約、搬遷費同新裝](https://www.chaiquote.hk/guides/move-broadband)。若係新入伙收樓而唔係喺舊址轉台，時間軸見 [2027 新入伙屋苑寬頻：收樓時間表同拉線避伏](https://www.chaiquote.hk/guides/new-estate-intake-broadband-timeline)。",
          "用齊Quote 格價，可以先對新計劃嘅牌面月費同一次性開支，再按自己份舊約計解約費同回本期；最終條款以電訊商確認為準。",
        ],
        flow: [
          { kind: "p", text: "轉寬頻除咗對好舊約完約日同新線安裝期，仲要計轉台實際成本同回本期，先決定而家轉定等到完約。" },
          { kind: "p", text: "轉台實際成本 = 舊約解約費 + 新計劃一次性開支（未豁免安裝費、預繳、行政費）。回本期（月）= 轉台實際成本 ÷ 每月月費差額。" },
          { kind: "p", text: "每月月費差額，係舊計劃牌面月費減新計劃牌面月費（牌面月費即計劃卡上嘅標示月費）。" },
          { kind: "p", text: "若舊或新計劃有免月費或回贈，可另外用真實平均月費估更準嘅差額，方法見[寬頻合約總成本點計](https://www.chaiquote.hk/guides/broadband-total-cost)；呢個平均數只供自己判斷，唔好當成站內引用。預繳同未豁免安裝費已計入轉台實際成本，唔好再摺入月費差額，以免重複計算。解約費只計入轉台實際成本同回本期，唔併入平均月費。" },
          { kind: "p", text: "公式入面嘅行政費，係指新計劃實際會收、而且未獲豁免嘅一次性行政費。部分手機計劃先常見每月行政費 HK$18 或 HK$28，唔好把呢筆套入光纖或 5G 家居轉台例子。" },
          { kind: "p", text: "若差額係零，或新計劃牌面月費唔低過舊計劃，單靠月費差額計唔到回本，等到完約再轉可能仲平。" },
          { kind: "p", text: "解約費（提早終止費）常見計法包括：剩餘月份乘以月費、合約寫明嘅固定金額、設備未攤折舊，以及補回已享優惠或豁免費用；實際點計以你份合約為準，唔好假設每一間電訊商都一樣。詳情亦見[寬頻提早終止合約點計違約金](https://www.chaiquote.hk/guides/early-termination)。" },
          {
            kind: "rows",
            items: [
              "剩餘月份 × 月費：按未完約嘅剩餘月份，乘以合約月費",
              "固定金額：合約寫明一個提早終止金額",
              "設備未攤折舊：路由器等設備尚未攤銷完嘅餘額，可能要補回",
              "補回已享優惠或豁免費用：可能要補回已用優惠、豁免安裝費或其他已享利益；有定無、點計，以合約為準",
            ],
          },
          { kind: "p", text: "如果新舊線有重疊，重疊期間可能要同時付兩條線月費；呢筆要另外計，未包括在上面嘅轉台實際成本之內。" },
          { kind: "p", text: "自動續約之後，月費可能轉去較高嘅正價月費，亦有合約完約會停；唔好假設「唔理就會停」或者「唔理就會平價續」。續約前要重新計實際平均月費，見[寬頻續約點做：新客價同續約價點計](https://www.chaiquote.hk/guides/broadband-renewal)。" },
          { kind: "p", text: "搬屋轉台同樣要先裝後停：新址裝好、測到上網，先停舊址，減少斷網空窗；搬遷費同可否免費搬遷，以電訊商確認為準。見[搬屋寬頻點做：舊約、搬遷費同新裝](https://www.chaiquote.hk/guides/move-broadband)。若係新入伙收樓而唔係喺舊址轉台，時間軸見 [2027 新入伙屋苑寬頻：收樓時間表同拉線避伏](https://www.chaiquote.hk/guides/new-estate-intake-broadband-timeline)。" },
          { kind: "p", text: "用齊Quote 格價，可以先對新計劃嘅牌面月費同一次性開支，再按自己份舊約計解約費同回本期；最終條款以電訊商確認為準。" },
        ],
      },
      {
        heading: "新線安裝期",
        paragraphs: [
          "問新台：幾時可以上門、要唔要管理處批准、舊樓／村屋會唔會加日。村屋有時要現場先確定路經，見[村屋寬頻：實地視察同現場測 5G](https://www.chaiquote.hk/guides/village)。",
          "安裝當日要測到成功上網，先算新線可用。未測好就切舊台，屋企會無網。記住**先裝後停**。",
        ],
      },
      {
        heading: "重疊幾日，好過空窗",
        paragraphs: [
          "理想做法係新線開通前後，同舊約重疊短時間，確認穩定再停舊台。完全銜接唔到就要有後備，例如短暫用 5G 家居或者手機熱點，但呢啲都係權宜，穩定度視現場。5G 家居本身可以有合約期，唔好當無條件短期過渡；詳見[香港 5G 家居點揀：免拉線，速度視現場](https://www.chaiquote.hk/guides/home5g)。",
          "唔好為咗「無縫」而假設一定可以重疊到完約當日；安裝期、管理處批文同現場拉線都可能延誤，預早問清楚截數同生效日。重疊期間可能要同時付兩條線月費，見上面「轉台實際成本同回本期」。",
        ],
      },
      {
        heading: "先安裝後生效，同先裝後停唔同",
        paragraphs: [
          "「先安裝後生效」同「先裝後停」唔係同一回事。前者係新計劃可唔可以先上門安裝，合約同收費由雙方約定嘅生效日先開始，用來銜接舊約完約日；後者係新線裝好、測到上網，先停舊台，減少斷網空窗。",
          "可唔可以先安裝後再生效、最長可以預幾耐，每間電訊商、每個計劃都唔同，要以該電訊商書面確認為準，唔好把某一間嘅日數當成行業標準。",
          "即使已經先安裝但未到生效日，取消或者改期都可能已受該計劃條款約束；裝咗未生效，唔等於可以免費取消。",
          "舉例（只適用於該營辦商當時公布，唔係全行標準）：3香港光纖寬頻官網寫明，客戶可選擇「開始使用服務日期」，該日期必須為安裝日期後 365 天內；一經確定，服務合約由該日期開始正式生效，安裝完成後至生效日前不能使用服務。3香港當時公布嘅條款亦寫明，若成功安裝後、生效日前終止服務，客戶或須按該條款支付相關費用，優惠亦可能一併終止。其他營辦商唔好套用呢個 365 日，亦唔好假設別間有同樣窗期或同樣後果。",
        ],
      },
      {
        heading: "舊台終止同 Cut Form",
        paragraphs: [
          "新線測好、確認可用之後，先按舊約同該營辦商指定途徑辦理舊台終止。唔好假設停咗繳費或停咗自動轉賬就等於已經終止，亦唔好為咗「慳重疊」而喺新線未測好就先切舊台。",
          "寬頻 Cut Form（終止服務申請表）幾時交、要預先通知幾耐，每間電訊商、每份合約都可以唔同，唔好當成全行都係 30 日或者 60 日。以你份合約，同該營辦商當時公布嘅終止安排為準。通知期、生約死約、個別營辦商向通訊辦提交過嘅安排，見[寬頻提早終止合約點計違約金](https://www.chaiquote.hk/guides/early-termination)。",
          "若合約仍未完就終止，可能有提早終止費，或者要補回已享優惠；點計同實際金額以你份合約為準。",
        ],
      },
      {
        heading: "家居固網電話攜號",
        paragraphs: [
          "家居固網電話號碼可唔可以轉去另一間固網營辦商繼續用，同家居寬頻唔能夠攜號，係兩件事；亦同手機攜號唔係同一套流程。手機留號碼見[攜號轉台點樣做，先唔會斷線](https://www.chaiquote.hk/guides/port-in)。",
          "若你想保留目前使用嘅家居固網電話號碼，轉去新營辦商繼續用，通訊辦《申請固網電話服務須知》寫明：便需填妥及簽署「客戶終止服務通知書」，並在授權新營辦商處理電話號碼轉攜申請前，仔細閱讀表格上嘅條款。表格上嘅客戶姓名、身分證號碼及商業登記號碼（如適用）均屬重要資料；倘若同現有營辦商嘅登記資料不符，轉攜申請可能被拒。為利便轉攜，應保存現有服務合約副本及最近一期帳單作參考；若不肯定登記資料是否正確，應於申請轉攜前先同現時嘅營辦商聯絡，核查或更新有關資料。",
          "取消寬頻同轉攜固網電話號碼要分開處理。若要留號碼，應先向新營辦商問清楚點樣申請轉攜，並按上述表格授權辦理，**唔好未辦妥轉攜就先行當普通取消去停固網電話**。",
          "轉攜需時幾耐、會唔會收費、舊固網電話服務幾時終止，以新舊營辦商當時安排同你份合約為準。通訊辦公布嘅固網號碼轉攜統計說明提到，資料錯配、客戶取消申請、線路不足或無法按消費者要求嘅日期轉攜等，都可能令申請不獲接受或未能完成。唔好當一定轉得到，亦唔寫死日數。",
          "若你用嘅係通訊辦所稱嘅第二類 IP 電話服務，一般不提供號碼轉攜；由傳統電話或第一類 IP 電話轉用第二類時，原有號碼亦可能不再適用。簽約前向營辦商確認自己條線屬邊一類。",
        ],
      },
      {
        heading: "安裝費、預繳、路由器",
        paragraphs: [
          "轉台優惠成日包豁免安裝費或者免月費。同時問預繳、合約期、行政費，同路由器係包用定到期歸還。計過合約期內總開支，先同其他參考計劃並排，唔好只睇牌面月費。詳見[月費以外：安裝費、預繳、合約](https://www.chaiquote.hk/guides/contract-fees)。",
          "轉台涉及嘅解約費、一次性開支同回本期，見上面「轉台實際成本同回本期」。光纖或 5G 家居轉台例子，唔好把部分手機計劃先有嘅每月行政費 HK$18 或 HK$28 一併加進去。",
          "手機留號碼係另一套流程，見[攜號轉台點樣做，先唔會斷線](https://www.chaiquote.hk/guides/port-in)。家居固網電話要留號碼，見上面「家居固網電話攜號」。",
        ],
      },
      {
        heading: "下一步：對自己地址格價",
        paragraphs: [
          "開[光纖格價](https://www.chaiquote.hk/plans?cat=broadband)，揀啱樓類，或者喺首頁輸入屋苑。計劃卡對完牌面月費、合約期、安裝期同適用樓類，再向電訊商確認覆蓋、上門日同舊約銜接。跨樓類牌面月費背景，亦可見 [2027 香港電訊及寬頻月費比較懶人包](https://www.chaiquote.hk/guides/hk-telecom-broadband-price-comparison)及[香港光纖點揀：先分樓類，再睇月費](https://www.chaiquote.hk/guides/fiber)。",
          "經本站查詢或轉介申請唔會另收費。若要對自己地址同舊約銜接，可用 WhatsApp 6309 9966。",
        ],
      },
    ],
    bodyEn: [
      {
        heading: "Check the old contract end date first",
        paragraphs: [
          "Switching broadband is not number porting. The new carrier has to install a line or swap equipment, and the old contract may still be running. Start with the end date, early-termination fee, and any move or switch terms — do not cancel the old plan first.",
          "Broadband **cannot port a number**. The sequence is **install first, then stop** (test the new line before you stop the old one). This page does not advise breaking a contract or misstating facts. Early termination follows the contract you signed.",
        ],
      },
      {
        heading: "Five things to check when you switch",
        paragraphs: [
          "Go through these five items before you sign or book an install. Costs beyond the monthly fee are in [install, prepay, contract](/guides/contract-fees).",
        ],
        table: {
          caption: "Five things when you switch",
          headers: ["Item", "What to check"],
          rows: [
            {
              label: "Contract end date",
              value: "When the old contract ends, and any early-termination fee.",
              href: "/guides/contract-fees",
            },
            {
              label: "New-line install date",
              value: "When a technician can come, and whether management approval is needed.",
              href: "/guides/village",
            },
            {
              label: "Install fee / prepay",
              value: "Waived or payable, and any prepayment.",
              href: "/guides/contract-fees",
            },
            {
              label: "Router: gift or return",
              value: "Gifted, included, or must be returned after the contract.",
              href: "/guides/contract-fees",
            },
            {
              label: "When to stop the old plan",
              value: "Install first, then stop: test the new line before you cancel.",
              href: "/guides/port-in",
            },
          ],
        },
      },
      {
        heading: "New-line install window",
        paragraphs: [
          "Ask the new carrier when they can visit, whether the building office must approve, and whether an older block or village house adds days. Village houses sometimes need a site visit first; see [village on-site check](/guides/village).",
          "The new line counts as ready only after it is tested on install day. Cutting the old plan before that leaves the home offline. Remember: **install first, then stop**.",
        ],
      },
      {
        heading: "A few days of overlap beats a gap",
        paragraphs: [
          "The usual approach is a short overlap around the new install, then stop the old plan once the new line is stable. If the dates cannot meet, have a backup such as 5G home or a phone hotspot — those are stopgaps and depend on the site.",
        ],
      },
      {
        heading: "Install-fee waiver, prepay, router",
        paragraphs: [
          "Switch offers often waive the install fee or the first month. Also ask about prepay, contract length, and whether the router is included or must be returned. Count year-one cost, not just the sticker fee. Details: [beyond the monthly fee](/guides/contract-fees).",
          "Keeping a mobile number is a different flow; see [number porting](/guides/port-in). For fibre, open [fibre compare](/plans?cat=broadband) and confirm the quote on WhatsApp.",
          DISCLAIMER_EN,
        ],
      },
    ],
    faq: [
      {
        q: "轉寬頻會唔會斷網？",
        a: "新線未測好就停舊台，屋企會無網。寬頻唔能夠攜號，要**先裝後停**：新線裝好、測到上網，先取消舊台。實際安裝期以電訊商確認為準。",
      },
      {
        q: "申請要唔要證件？",
        a: "通常要身分證明同安裝地址；有時會問舊台月結單或者管理處資料。每間電訊商要嘅文件可以唔同，申請前向該電訊商確認。",
      },
      {
        q: "寬頻可唔可以攜號？",
        a: "唔可以。寬頻唔能夠攜號過台，要上門裝新線。留手機號碼先至係攜號，見[攜號轉台](/guides/port-in)。",
      },
      {
        q: "新線同舊約點樣銜接先唔會空窗？",
        a: "預早問新線預計生效日同舊約完約日、截數日，短時間重疊通常穩陣過剛剛接上。銜接唔到先安排後備上網。",
      },
      {
        q: "香港轉寬頻點樣計總成本同回本期？",
        a: "轉台實際成本 = 舊約解約費 + 新計劃一次性開支（未豁免安裝費、預繳、行政費）。回本期（月）= 轉台實際成本 ÷ 每月月費差額。每月月費差額用舊計劃同新計劃嘅牌面月費。解約費點計以合約為準。實際安排以電訊商確認為準。",
      },
      {
        q: "先安裝後生效，係咪等於先裝後停？",
        a: "唔係。先安裝後生效係指可唔可以先上門安裝，合約同收費由約定生效日先開始；先裝後停係新線裝好、測到上網，先停舊台，減少斷網空窗。可預幾耐以該電訊商確認為準。",
      },
      {
        q: "家居固網電話可唔可以攜號？",
        a: "家居固網電話號碼可以另行申請轉攜，但同家居寬頻唔能夠攜號、亦同手機攜號唔係同一套流程。若要保留號碼，須填妥及簽署「客戶終止服務通知書」，授權新營辦商處理轉攜，並確保表格資料同舊營辦商登記相符；唔好未辦轉攜就先行取消固網電話。需時、收費同是否接納，以新舊營辦商當時安排為準。",
      },
      {
        q: "舊台 Cut Form 係唔係一律要提前 30 日交？",
        a: "唔係。Cut Form 幾時交、要預先通知幾耐，每間電訊商、每份合約都可以唔同，唔好當成全行都係 30 日或者 60 日。以你份合約，同該營辦商當時公布嘅終止安排為準。詳見[寬頻提早終止合約點計違約金](https://www.chaiquote.hk/guides/early-termination)。",
      },
    ],
    faqEn: [
      {
        q: "Will switching broadband cut the connection?",
        a: "Stopping the old plan before the new line is tested leaves the home offline. Broadband cannot port a number. **Install first, then stop**: test the new line, then cancel the old one. The carrier confirms the install date.",
      },
      {
        q: "Do I need ID documents?",
        a: "Applications usually need ID and the install address. Some carriers also ask for a recent bill or building-office details. The exact list is confirmed by the carrier.",
      },
      {
        q: "Can broadband port a number?",
        a: "No. Broadband cannot port a number; a technician installs a new line. Keeping a mobile number is a different flow; see [number porting](/guides/port-in).",
      },
    ],
  },
  {
    slug: "gba-mobile",
    minutes: 7,
    category: "mobile",
    seoTitle: "大灣區手機計劃要注意咩｜齊Quote",
    h1: "大灣區數據：邊度用、點計、點避免額外費",
    description: "大灣區數據要分本地額同跨境額。覆蓋範圍以電訊商條款為準，唔好當無限漫遊。",
    title: "大灣區數據：邊度用、點計、點避免額外費",
    excerpt: "先搞清楚邊度用、點扣數據，轉台前問清楚額外費。",
    titleEn: "Greater Bay Area mobile: where it works and how it is billed",
    excerptEn: "Separate local data from GBA data. Do not treat it as unlimited China roaming.",
    descriptionEn: "GBA add-ons depend on the carrier’s zone and quota. Confirm extra charges before you port.",
    h1En: "Greater Bay Area data: where, how it counts, how to avoid extra fees",
    published: "2026-09-09",
    modified: "2026-09-14",
    related: ["mobile", "port-in"],
    plans: [{ href: "/plans?cat=mobile", label: "去手機格價" }],
    estates: [
      { href: "/estates", label: "屋苑目錄" },
      { href: "/guides/mobile", label: "手機月費攻略" },
    ],
    body: [
      {
        heading: "大灣區覆蓋係概括條款，唔係旅遊保證",
        paragraphs: [
          "計劃寫「大灣區」，通常指電訊商條款列出嘅指定區域同網絡，而唔係保證每一個城市、每一條村、每一層地庫都同樣快。實際用邊個營運商網絡、有冇合作限制，以申請時嘅產品說明為準。呢度唔會寫死每個城市細節，避免過時。",
        ],
      },
      {
        heading: "本地 vs 大灣區額度",
        paragraphs: [
          "本地 GB 同大灣區 GB 好多時分開計。用完大灣區額可以降速、扣漫遊費或者要額外日費。出發前問：包幾多 GB、點樣顯示用量、超過之後點計。唔好當「話咗大灣區就無限」。",
        ],
      },
      {
        heading: "轉台注意",
        paragraphs: [
          "攜號轉台之後，大灣區權益跟新計劃，唔會自動繼承舊台嘅跨境包。生效空窗期間，漫遊同跨境數據可能暫停。流程見 [攜號轉台](/guides/port-in)。",
          "下一步：[手機格價](/plans?cat=mobile)，再用 WhatsApp 查核報價。實際收費以電訊商確認為準。",
        ],
      },
    ],
    bodyEn: [
      {
        heading: "GBA coverage is a contract term, not a travel guarantee",
        paragraphs: [
          "“Greater Bay Area” on a plan usually means the zones and networks listed in the carrier’s terms — not that every city, village or basement is equally fast. Which partner network you use, and any roaming limits, follow the product sheet at application. This page does not freeze city-by-city detail that goes stale.",
        ],
      },
      {
        heading: "Local vs GBA quotas",
        paragraphs: [
          "Local GB and GBA GB are often counted separately. After the GBA quota, speed may drop, roaming charges may apply, or a daily add-on may start. Before you travel, ask how many GB are included, how usage is shown, and what happens after. Do not treat “GBA” as unlimited.",
        ],
      },
      {
        heading: "When you port",
        paragraphs: [
          "After number porting, GBA benefits follow the new plan. They do not inherit the old add-on. During the cutover, roaming and cross-border data may pause. Flow: [number porting](/guides/port-in).",
          "Next: [mobile compare](/plans?cat=mobile), then check the quote on WhatsApp. Actual charges are confirmed by the carrier.",
        ],
      },
    ],
  },
  {
    slug: "shop-broadband",
    minutes: 7,
    category: "business",
    seoTitle: "店舖申請商業寬頻要準備咩｜齊Quote",
    h1: "店舖／寫字樓申請寬頻清單",
    description: "店舖同寫字樓要用商業寬頻。準備地址、文件、固定IP同安裝預約。家居計劃通常唔能夠搬去舖。",
    title: "店舖／寫字樓申請寬頻清單",
    excerpt: "地址類型、文件、固定 IP、安裝預約。家居公屋價唔能夠直接用喺舖。",
    titleEn: "Checklist for shop and office broadband",
    excerptEn: "Address type, documents, static IP, install booking. Home plans usually cannot move to a shop.",
    descriptionEn: "Business fibre needs a commercial address, documents and often a static IP. Home plans cannot usually be used in a shop.",
    h1En: "Shop / office broadband application checklist",
    published: "2026-09-09",
    modified: "2026-09-14",
    related: ["business", "contract-fees"],
    plans: [{ href: "/plans?cat=business", label: "去商業寬頻格價" }],
    estates: [
      { href: "/estates", label: "屋苑目錄" },
      { href: "/guides/business", label: "商業寬頻攻略" },
    ],
    inquiry: { estate: "商業寬頻" },
    body: [
      {
        heading: "地址類型",
        paragraphs: [
          "店舖、寫字樓、工場、倉庫通常都要商業寬頻。住宅地下改舖、工廈、商場舖，入線同管理處批文都可以唔同。報價一定要寫營業地址，而唔係老闆屋企。",
        ],
      },
      {
        heading: "需要文件",
        paragraphs: [
          "常見會問商業登記、租約或者業權、負責人身分證明。實際清單視供應商。未齊件可以先查覆蓋，但簽約前通常要補齊。",
        ],
      },
      {
        heading: "固定 IP、安裝預約",
        paragraphs: [
          "收銀機、VPN、鏡頭、郵件伺服器可能需要固定 IP，家居動態 IP未必夠。問安裝窗口：商用地址好多時要配合商場管理、非辦公時間可能另收費。",
        ],
      },
      {
        heading: "家居計劃唔能夠直接搬去舖",
        paragraphs: [
          "公屋／居屋家居價綁住宅用途。搬去舖頭或者報住宅裝商用，後期好容易被改約或者終止。正確入口係 [商業寬頻格價](/plans?cat=business)，WhatsApp 預填「商業寬頻」查核報價。",
          DISCLAIMER,
        ],
      },
    ],
    bodyEn: [
      {
        heading: "Address type",
        paragraphs: [
          "Shops, offices, workshops and warehouses usually need business broadband. A ground-floor conversion, industrial building or mall shop can have different cabling and management-office rules. Quote against the trading address, not the owner’s home.",
        ],
      },
      {
        heading: "Documents",
        paragraphs: [
          "Carriers commonly ask for a business registration, lease or title, and the responsible person’s ID. The exact list varies. Coverage can be checked first; documents are usually needed to sign.",
        ],
      },
      {
        heading: "Static IP and install booking",
        paragraphs: [
          "Tills, VPN, cameras and mail servers may need a static IP. A home dynamic IP may not do. Ask about the install window: commercial addresses often have to work around mall management, and out-of-hours visits may cost extra.",
        ],
      },
      {
        heading: "A home plan cannot move to a shop",
        paragraphs: [
          "Public / HOS home rates are tied to residential use. Moving them to a shop, or registering a home address for commercial use, is often rewritten or terminated later. The right door is [business compare](/plans?cat=business). WhatsApp can be pre-filled with “商業寬頻”.",
          DISCLAIMER_EN,
        ],
      },
    ],
  },
  {
    slug: "contract-fees",
    minutes: 4,
    category: "fiber",
    seoTitle: "月費以外：安裝費、預繳、合約點睇｜齊Quote",
    h1: "月費以外：安裝費、預繳、合約",
    description: "計首年總支出，唔好只睇標示月費。問清楚安裝費、預繳、路由器送定租、提早終止點計。實際條款以電訊商確認為準。",
    title: "月費以外：安裝費、預繳、合約",
    excerpt: "計首年總支出，唔好只睇標價。問路由器送定租、提早終止點計。",
    titleEn: "Beyond the monthly fee: install, prepay, contract",
    excerptEn: "Count year-one cost, router terms and early termination, not just the sticker fee.",
    descriptionEn:
      "Install fees, prepayments, router ownership and early termination sit outside the monthly fee. The carrier confirms the contract.",
    h1En: "Beyond the monthly fee: install, prepay, contract",
    published: "2026-09-09",
    modified: "2026-11-20",
    plansOnlyCta: true,
    related: ["switch-broadband", "fiber", "shop-broadband"],
    plans: [
      {
        href: "/plans?cat=broadband",
        label: "按樓類睇光纖計劃",
        labelEn: "Compare fibre by housing type",
      },
    ],
    estates: [],
    disclaimer:
      "以上僅供參考，唔係排名，亦唔保證你座樓一定有；實際覆蓋、安裝期、月費、合約同路由器條款，一律以電訊商確認為準。",
    disclaimerEn:
      "The above is a reference, not a ranking, and it does not mean your building has the plan. The carrier confirms coverage, install timing, the fee, the contract and router terms.",
    faq: [
      {
        q: "計劃卡上嘅月費包唔包安裝費？",
        a: "唔一定。有啲計劃豁免安裝，有啲要另付，有啲附帶預繳。以計劃卡同電訊商確認為準，唔好只睇牌面月費。",
      },
      {
        q: "送路由器同包路由器有咩分別？",
        a: "送出先至係你嘅；包用可能完約要還。5G 家居尤其常見要還。簽約前問型號、壞機同遺失點計。",
      },
      {
        q: "完約冇回覆會唔會自動續？",
        a: "有啲會自動續或者轉正價，有啲會停。問你嗰份合約點寫，唔好假設。",
      },
      {
        q: "提早終止費係點計？",
        a: "睇未完約期、要唔要補回優惠，同路由器係送定借。每份合約唔同，以條款原文為準。",
      },
    ],
    faqEn: [
      {
        q: "Does the fee on the plan card include installation?",
        a: "Not always. Some plans waive installation, some charge it, and some add a prepayment. Use the plan card and the carrier’s confirmation. Do not stop at the listed monthly fee.",
      },
      {
        q: "What is the difference between a gifted router and an included router?",
        a: "A gift is yours. An included router may have to go back at the end of the contract. 5G home routers especially often have to go back. Before you sign, ask the model and how a fault or a loss is counted.",
      },
      {
        q: "If I do not reply when the contract ends, does it renew?",
        a: "Some renew or move to the list price. Some stop. Ask how your contract is written. Do not assume.",
      },
      {
        q: "How is the early-termination fee calculated?",
        a: "It depends on the months left, whether the offer has to be paid back, and whether the router was a gift or a loan. Each contract is different. Use the original terms.",
      },
    ],
    body: [
      {
        heading: "表面月費同合約總支出唔係同一個數",
        paragraphs: [
          "廣告或者計劃卡上嘅牌面月費，有時已經反映咗首月減免、豁免安裝或者回贈，有時則未計其他收費。真正要核對嘅係成段合約要出幾多：",
          "**安裝費／搬遷費／上門費**：有冇豁免、豁免條件係咩",
          "**預繳**：一次過先付、可否退，同完約點對沖",
          "**行政費或服務費**：合約有列明就要計入總支出",
          "**機頂盒／路由器按金**：可退定唔可退",
          "**現金回贈、超市禮券、免月費月份**：回贈同禮券只計已確認可以攞到嘅金額或面值",
          "**合約期內全部要付嘅牌面月費**",
          "有時睇落較低嘅牌面月費，只係將成本搬咗去預繳、較長約，或者完約後先至顯現。點樣將以上項目計成真實平均月費，見[寬頻合約總成本點計](/guides/broadband-total-cost)。呢頁只拆項目，計劃卡同比較表仍然顯示牌面月費。",
        ],
        flow: [
          {
            kind: "p",
            text: "廣告或者計劃卡上嘅牌面月費，有時已經反映咗首月減免、豁免安裝或者回贈，有時則未計其他收費。真正要核對嘅係成段合約要出幾多：",
          },
          {
            kind: "ul",
            items: [
              "**安裝費／搬遷費／上門費**：有冇豁免、豁免條件係咩",
              "**預繳**：一次過先付、可否退，同完約點對沖",
              "**行政費或服務費**：合約有列明就要計入總支出",
              "**機頂盒／路由器按金**：可退定唔可退",
              "**現金回贈、超市禮券、免月費月份**：回贈同禮券只計已確認可以攞到嘅金額或面值",
              "**合約期內全部要付嘅牌面月費**",
            ],
          },
          {
            kind: "p",
            text: "有時睇落較低嘅牌面月費，只係將成本搬咗去預繳、較長約，或者完約後先至顯現。點樣將以上項目計成真實平均月費，見[寬頻合約總成本點計](/guides/broadband-total-cost)。呢頁只拆項目，計劃卡同比較表仍然顯示牌面月費。",
          },
        ],
      },
      {
        heading: "路由器：送、包，定到期要還",
        paragraphs: [
          "「送路由器」同「包路由器」唔同。包用可能合約完要歸還；送出先至係你嘅。5G 家居路由器尤其常見要還。",
          "簽約前問清楚：型號、壞機點換、遺失點計、完約後係咪要還。呢筆如果當自己要買返一部，就會影響實際總成本。",
        ],
      },
      {
        heading: "完約後會唔會自動轉正價",
        paragraphs: [
          "部分合約完結後會自動續，或者轉去另一個較高嘅正價月費；亦有合約期滿就停，要自己再簽。呢頁唔假設全港同一套做法，簽約前問現有或新供應商：完約日、會唔會自動續、續約後牌面月費係幾多。",
          "續約同新客價通常唔同，詳見[寬頻續約點做](/guides/broadband-renewal)。",
        ],
      },
      {
        heading: "提早終止",
        paragraphs: [
          "未約滿就停，通常有終止費，或者要補回已經用咗嘅優惠。搬屋、裝修、店舖結業都可能中招。部分供應商合約期內包一次免費搬遷，搬屋前宜先問清楚再決定係搬遷舊約定另簽新約。",
          "點計、可唔可以提早終止，要以你簽嘅合約同電訊商確認為準；呢頁只幫你對住合約原文問清楚未完約期、終止費同優惠補回。轉台銜接見[轉台寬頻](/guides/switch-broadband)。",
        ],
      },
      {
        heading: "下一步：對自己地址格價",
        paragraphs: [
          "開[光纖格價](/plans?cat=broadband)，揀啱樓類，或者喺首頁輸入屋苑。計劃卡對完牌面月費、合約期、安裝同路由器條款，再用總成本頁嘅公式計一次平均，向電訊商確認覆蓋、安裝期同條款。",
        ],
      },
    ],
    bodyEn: [
      {
        heading: "The listed fee and the contract total are not the same number",
        paragraphs: [
          "The listed monthly fee in an ad or on a plan card sometimes already reflects a first-month reduction, waived installation or a rebate, and sometimes it leaves other charges out. What you actually check is how much the whole contract costs:",
          "**Installation / relocation / visit fee**: whether it is waived, and on what condition",
          "**Prepayment**: paid up front, whether it can be refunded, and how it is set off at the end",
          "**Admin or service fee**: if the contract names it, it goes into the total",
          "**Set-top box / router deposit**: refundable or not",
          "**Cash rebate, supermarket vouchers, free months**: count a rebate or a voucher only when it is confirmed you can receive the amount or the face value",
          "**Every listed monthly fee you pay during the contract**",
          "A listed fee that looks lower sometimes only moves the cost into prepayment, a longer contract, or a charge that shows up after the term. How to turn the items above into a real average is on [broadband contract total cost](/guides/broadband-total-cost). This page only splits the items. Plan cards and comparison tables still show the listed monthly fee.",
        ],
        flow: [
          {
            kind: "p",
            text: "The listed monthly fee in an ad or on a plan card sometimes already reflects a first-month reduction, waived installation or a rebate, and sometimes it leaves other charges out. What you actually check is how much the whole contract costs:",
          },
          {
            kind: "ul",
            items: [
              "**Installation / relocation / visit fee**: whether it is waived, and on what condition",
              "**Prepayment**: paid up front, whether it can be refunded, and how it is set off at the end",
              "**Admin or service fee**: if the contract names it, it goes into the total",
              "**Set-top box / router deposit**: refundable or not",
              "**Cash rebate, supermarket vouchers, free months**: count a rebate or a voucher only when it is confirmed you can receive the amount or the face value",
              "**Every listed monthly fee you pay during the contract**",
            ],
          },
          {
            kind: "p",
            text: "A listed fee that looks lower sometimes only moves the cost into prepayment, a longer contract, or a charge that shows up after the term. How to turn the items above into a real average is on [broadband contract total cost](/guides/broadband-total-cost). This page only splits the items. Plan cards and comparison tables still show the listed monthly fee.",
          },
        ],
      },
      {
        heading: "Router: a gift, included, or returned at the end",
        paragraphs: [
          "“Router as a gift” and “router included” are not the same. Included may mean you return it when the contract ends. A gift is yours. 5G home routers especially often have to go back.",
          "Before you sign, ask the model, how a fault is swapped, how a loss is counted, and whether you return it at the end. If you would have to buy one yourself, that changes the real total.",
        ],
      },
      {
        heading: "Does it move to the list price after the term?",
        paragraphs: [
          "Some contracts renew on their own, or move to a higher list price. Others stop when the term ends and you have to sign again. This page does not assume one practice for the whole of Hong Kong. Before you sign, ask your current or new provider: the end date, whether it renews on its own, and what the listed fee is after renewal.",
          "A renewal price and a new-customer price are usually different. See [renewing broadband](/guides/broadband-renewal).",
        ],
      },
      {
        heading: "Early termination",
        paragraphs: [
          "Stopping before the term usually means a termination fee, or paying back an offer you have already used. Moving house, renovation, or a shop closing can all trigger it. Some providers include one free relocation during the contract. Before you move, ask, then decide whether to relocate the old contract or sign a new one.",
          "This page does not explain how to exit a contract. It only tells you to read the original terms and ask. For the handover when you switch, see [switching broadband](/guides/switch-broadband).",
        ],
      },
      {
        heading: "Next: compare your own address",
        paragraphs: [
          "Open [fibre compare](/plans?cat=broadband) and pick the housing type, or type the estate on the home page. After the plan card, check the listed fee, the contract length, installation and the router terms, run the formula on the total-cost page once, then ask the carrier to confirm coverage, the install window and the terms.",
        ],
      },
    ],
  },
  {
    slug: "broadband-renewal",
    minutes: 5,
    category: "fiber",
    seoTitle: "寬頻續約點做：新客價同續約價點計｜齊Quote",
    h1: "寬頻續約點做：新客價同續約價點計",
    description:
      "新客價多數吸引轉台，續約價可能較高。要計實際平均月費，先決定續約定轉台。最終報價以電訊商確認為準。",
    title: "寬頻續約點做：新客價同續約價點計",
    excerpt: "新客價多數吸引轉台，續約價可能較高。點計實際月費同決定續約定轉台。",
    titleEn: "Renewing broadband: new-customer price vs renewal price",
    excerptEn: "New-customer offers are usually better. How to calculate the real monthly cost and decide whether to renew or switch.",
    descriptionEn:
      "Renewal prices differ from new-customer deals. Count free months and rebates for the real average fee, then renew or switch. Confirm the quote.",
    h1En: "Renewing broadband: new-customer price vs renewal price",
    published: "2026-10-21",
    modified: "2026-11-20",
    plansOnlyCta: true,
    related: [
      "broadband-total-cost",
      "switch-broadband",
      "contract-fees",
      "fiber",
      "is-1000m-enough",
    ],
    plans: [{ href: "/plans?cat=broadband", label: "按樓類睇光纖計劃" }],
    estates: [],
    disclaimer:
      "以上僅供參考，唔係排名，亦唔保證你座樓一定有；實際覆蓋、安裝期、月費、合約同路由器條款，一律以電訊商確認為準。",
    body: [
      {
        heading: "新客價同續約價通常唔同",
        paragraphs: [
          "電訊商多數用較吸引嘅新客優惠（免月費、回贈、送路由器）拉轉台客戶。續約價係俾而家用緊同一條線嘅人，優惠可以少啲，月費可以高啲，亦可以只係頭幾個月平、之後恢復另一個價。兩種價唔好當同一個數。",
          "站內列出嘅月費係市場參考用嘅**牌面月費**，唔係你嘅續約報價。實際續約價要向你現有供應商查核，再同其他電訊商嘅新客參考計劃並排睇。呢頁唔比較邊間較好，亦唔做全港價錢排序。",
        ],
      },
      {
        heading: "點計實際平均月費",
        paragraphs: [
          "唔好用牌面月費直接當平均。計法見[寬頻合約總成本點計](/guides/broadband-total-cost)：將牌面月費乘實付月數，加未豁免嘅安裝費、預繳同行政費，減現金回贈同禮券面值，再除以合約總月數。",
          "免月費或者回贈如果只適用其中一段，就只減一次，唔好兩邊都減。頭段優惠月費完咗，後面可能係另一個價，平均要計完整段合約，唔好只記開頭。",
          "用現有供應商書面或者訊息上嘅牌面月費、合約期、免月費、回贈、禮券同未豁免收費代入條式。呢頁唔放具體數字例子，避免被當成報價。你嘅續約價、免月費同回贈以供應商確認為準。",
        ],
      },
      {
        heading: "續約前要問清楚嘅清單",
        paragraphs: [
          "**現約完約日**：幾時到期、逾期冇回覆會點",
          "**續約後牌面月費同合約期**：包括優惠完咗之後嘅月費，會唔會自動續或者轉正價",
          "**路由器**：繼續用、要換，定合約後要還；遺失同壞機點計",
          "**安裝費或搬遷費**：可唔可以豁免（尤其就嚟搬家）",
          "問清楚之後，再用上面計法，同市場新客參考計劃嘅牌面條款比較。路由器係送出定借用，見[寬頻路由器點揀](/guides/router-wifi)。雜費項目見[月費以外](/guides/contract-fees)。",
        ],
        flow: [
          {
            kind: "ul",
            items: [
              "**現約完約日**：幾時到期、逾期冇回覆會點",
              "**續約後牌面月費同合約期**：包括優惠完咗之後嘅月費，會唔會自動續或者轉正價",
              "**路由器**：繼續用、要換，定合約後要還；遺失同壞機點計",
              "**安裝費或搬遷費**：可唔可以豁免（尤其就嚟搬家）",
            ],
          },
          {
            kind: "p",
            text: "問清楚之後，再用上面計法，同市場新客參考計劃嘅牌面條款比較。路由器係送出定借用，見[寬頻路由器點揀](/guides/router-wifi)。雜費項目見[月費以外](/guides/contract-fees)。",
          },
        ],
      },
      {
        heading: "續約常見陷阱",
        paragraphs: [
          "**自動續約**：有啲合約完約如果冇回覆，會自動續或者轉去另一個較高嘅正價月費（有人稱為掛牌價或牌價）；有啲會停。問你現有嗰份點寫，唔好假設「唔理就會停」或者「唔理就會平價續」。",
          "**路由器要還**：續約後可能要換機、繼續借，或者舊機要還。送出同包用唔同。",
          "**合約後月費**：只睇頭幾個月優惠，會低估真實平均月費。",
          "**提早終止**：一簽續約就係新合約，未完又轉走，可能有終止費或者要補回優惠。點計、可唔可以提早終止，要以你簽嘅合約同電訊商確認為準；呢頁只幫你對住合約原文，問清未完約期、終止費同優惠補回。",
        ],
        flow: [
          {
            kind: "ul",
            items: [
              "**自動續約**：有啲合約完約如果冇回覆，會自動續或者轉去另一個較高嘅正價月費（有人稱為掛牌價或牌價）；有啲會停。問你現有嗰份點寫，唔好假設「唔理就會停」或者「唔理就會平價續」。",
              "**路由器要還**：續約後可能要換機、繼續借，或者舊機要還。送出同包用唔同。",
              "**合約後月費**：只睇頭幾個月優惠，會低估真實平均月費。",
              "**提早終止**：一簽續約就係新合約，未完又轉走，可能有終止費或者要補回優惠。點計、可唔可以提早終止，要以你簽嘅合約同電訊商確認為準；呢頁只幫你對住合約原文，問清未完約期、終止費同優惠補回。",
            ],
          },
        ],
      },
      {
        heading: "邊種情況續約、邊種轉台",
        paragraphs: [
          "續約價同你查到嘅新客參考價差唔多，而且唔想等師傅上門：續約通常省事。續約價明顯高、新供應商又確認覆蓋到你屋苑：可以考慮轉台。呢度講嘅係做法，唔係幫任何一間電訊商排序。",
          "寬頻唔能夠攜號，要新線裝好先停舊線，先唔會斷網。步驟見[轉台寬頻](/guides/switch-broadband)。",
          "就嚟搬家：長約續約未必適合，先問搬遷費同新址可唔可以入線。只係部路由器舊：未必需要為咗換機而轉台，先問續約包唔包換機、部機係送定借。",
        ],
      },
      {
        heading: "下一步：對市場參考計劃",
        paragraphs: [
          "開[光纖格價](/plans?cat=broadband)，揀啱樓類，或者喺首頁輸入屋苑，對一對市場新客參考計劃嘅牌面月費同條款。續約報價、完約日同自動續約點寫，向你現有供應商查核。",
        ],
      },
    ],
    bodyEn: [
      {
        heading: "New-customer and renewal prices are usually different",
        paragraphs: [
          "Carriers often use better new-customer offers — free months, rebates, a router — to attract switchers. A renewal price is for the line you already have. It may be higher, have fewer free months, or look cheap only for the first stretch and then change. Do not treat the two prices as one number.",
          "Fees listed on this site are references, not your renewal quote. Ask your current provider, then set that quote beside other carriers’ new-customer reference plans.",
        ],
      },
      {
        heading: "How to calculate the real average monthly fee",
        paragraphs: [
          "Do not use the sticker fee as the average. Amount paid = sticker fee × (contract months − free months) − rebate + any prepayment or install fee that is not waived. Average = amount paid ÷ contract months. If a free month or rebate applies to only one part of the term, subtract it once.",
          "Put the sticker fee, contract length, free months, rebate, and any prepayment or install fee that is not waived — taken from your provider’s writing — into that formula. This page does not include a worked example with figures, so nothing here should be read as a quote. Your renewal fee, free months and rebate come from your provider. See [broadband total cost](/guides/broadband-total-cost).",
        ],
      },
      {
        heading: "Four things to ask before renewing",
        paragraphs: [
          "Contract end date. The renewal fee and the length, including the fee after any introductory stretch. Whether the router stays, is replaced, or must be returned. Whether an install or relocation fee can be waived.",
          "Then run the average above against new-customer reference prices. A router that is gifted and a router that is loaned are different. See [choosing a router](/guides/router-wifi).",
        ],
      },
      {
        heading: "Common renewal pitfalls",
        paragraphs: [
          "Auto-renewal: some contracts renew or move to another fee if you do not reply; some stop. Ask how yours is written. Do not assume silence means it ends, or that it renews at the same price.",
          "The router may have to go back, stay on loan, or be swapped. A gift and an included unit are not the same. The fee after the offer can differ from the opening months, so average the whole term. Signing a renewal starts a new contract; leaving early can mean a termination fee or clawback. This page does not explain how to exit a contract. See [install, prepay, contract](/guides/contract-fees).",
        ],
      },
      {
        heading: "Which situation fits renewing or switching",
        paragraphs: [
          "If the renewal price is close to the new-customer references you have checked, and you do not want to wait for a technician, renewing is usually simpler. If the renewal price is clearly higher and another provider confirms coverage, switching may suit you. Broadband cannot port a number — install the new line first. See [switching broadband](/guides/switch-broadband).",
          "If you are about to move, a long renewal may be a poor fit; ask about a relocation fee and whether the new address can be cabled. If only the router is old, ask whether renewal includes a replacement before you switch just for the hardware.",
        ],
      },
      {
        heading: "Next step",
        paragraphs: [
          "Compare reference plans on the [fibre page](/plans?cat=broadband), then confirm your renewal quote, end date and auto-renewal wording on WhatsApp.",
          DISCLAIMER_EN,
        ],
      },
    ],
    faq: [
      {
        q: "續約價會唔會同新客價一樣？",
        a: "通常唔會。新客價多數有較多免月費或回贈，續約價可能較高。實際報價要向現有供應商確認。",
      },
      {
        q: "點計續約嘅實際平均月費？",
        a: "用牌面月費乘實付月數，減回贈同禮券，加未豁免嘅預繳、安裝費同行政費，再除以合約月數。實際數字以現有供應商確認為準。詳見[寬頻合約總成本點計](/guides/broadband-total-cost)。",
      },
      {
        q: "續約定轉台好？",
        a: "如果續約價明顯高過你查到嘅市場新客參考價，而且新供應商確認覆蓋，可以考慮轉台。寬頻唔能夠攜號，要新線裝好先停舊線。見[轉台寬頻](/guides/switch-broadband)。",
      },
      {
        q: "完約冇回覆會唔會自動續？",
        a: "有啲會自動續或者轉正價，有啲會停。問現有供應商你嗰份合約點寫，唔好假設。見[月費以外](/guides/contract-fees)。",
      },
    ],
    faqEn: [
      {
        q: "Is the renewal price the same as the new-customer price?",
        a: "Usually not. New-customer offers often include more free months. Confirm with your provider.",
      },
      {
        q: "How do I calculate the real average monthly fee?",
        a: "Multiply the sticker fee by the months you actually pay, subtract rebates, add any install or prepay that is not waived, then divide by the full term. Use the figures from your provider. See [broadband total cost](/guides/broadband-total-cost).",
      },
      {
        q: "Should I renew or switch?",
        a: "If the renewal price is clearly higher, consider switching. Install the new line first. See [switching broadband](/guides/switch-broadband).",
      },
      {
        q: "What happens if I do nothing at the end of the contract?",
        a: "Some contracts renew or move to another fee; some stop. Ask your provider how yours is written. See [install, prepay, contract](/guides/contract-fees).",
      },
    ],
  },
  {
    slug: "broadband-stability",
    minutes: 8,
    category: "fiber",
    seoTitle: "寬頻邊間最穩｜打機 WFH 點揀｜齊Quote",
    h1: "香港邊間寬頻最穩？打機同在家工作點揀",
    description:
      "想要寬頻穩定，打機同在家工作應先睇延遲，而唔係只睇月費。光纖多數比 5G 家居穩，樓內線路同路由器擺位亦會改變手感。實際覆蓋、速度同穩定性都要以電訊商現場確認為準。",
    title: "香港邊間寬頻最穩？打機同在家工作點揀",
    excerpt: "穩定性受覆蓋、樓內線路同路由器影響。光纖通常較穩，1000M 多數夠用。",
    titleEn: "Which Hong Kong broadband is most stable for gaming and WFH?",
    excerptEn: "Stability depends on coverage, in-building wiring and the router. Fibre is usually more stable than 5G home.",
    descriptionEn:
      "Gaming and working from home need stable broadband and low latency more than a low price. Fibre is usually steadier than 5G home. Confirm it on site.",
    h1En: "Which Hong Kong broadband is most stable for gaming and working from home?",
    published: "2026-10-21",
    modified: "2026-10-21",
    related: [
      "fiber-vs-5g",
      "is-1000m-enough",
      "1000m-or-2500m",
      "home5g",
      "fiber",
      "broadband-renewal",
    ],
    plans: [
      { href: "/plans?cat=broadband", label: "去光纖格價" },
      { href: "/plans?cat=home5g", label: "去 5G 家居格價" },
    ],
    estates: [{ href: "/estates", label: "屋苑目錄" }],
    body: [
      {
        heading: "「最穩」唔等於最平",
        paragraphs: [
          "穩定性受覆蓋、樓內線路、路由器位置同屋企有幾多人同時用影響，唔係單靠月費高低決定。站內列出嘅月費只係參考，實際體驗要現場確認。",
          "打機同在家工作，延遲通常比峰值下載速度更重要。標示 1000M 或者更高，唔代表遊戲或者視像會議一定順。光纖入屋多數比 5G 家居穩定，但樓入面嘅線路同擺位仍然可以拖低手感。",
        ],
      },
      {
        heading: "影響穩定性嘅因素",
        paragraphs: [
          "覆蓋：電訊商確認呢個地址有光纖入到你個單位，先有得談穩定。未確認之前，廣告速度都只係參考。樓內線路：走廊、電箱、舊線或者分線太多，入屋之後都可以慢或者斷。呢部分要師傅現場先知，唔好靠屋苑名估。",
          "路由器同擺位：部機舊、收埋櫃入面，或者離常用房間好遠，Wi-Fi 手感會差過線本身。同時使用：幾個人開會、備份、睇片一齊發生，感覺會似不穩，有時只係頻寬分薄咗。",
          "5G 家居仲多兩樣：現場訊號，同合約入面嘅高速用量或者公平使用。用到某個用量之後降速，手感可以似斷線。點睇條款見 [5G 家居數據上限](/guides/home5g-data-cap)。",
        ],
      },
      {
        heading: "光纖同 5G 家居嘅延遲",
        paragraphs: [
          "光纖用固定線路入屋，延遲通常較平穩，少受附近有幾多人用流動網絡影響。啱打機、在家工作、要上傳嘅情況。本頁唔會寫死幾多毫秒：同一條線、同一個遊戲伺服器，數字都可以唔同，實測先算。",
          "5G 家居用流動網絡。窗邊同屋入面可以差好遠，繁忙時段附近用戶多，延遲同速度都可以浮動。可以做後備，或者暫時未有光纖嘅地址，唔好當固定光纖。比較見 [5G家居定光纖](/guides/fiber-vs-5g)。村屋或舊樓暫時拉唔到線，先喺打算放路由器嘅位置試訊號，見 [香港 5G 家居點揀](/guides/home5g)。",
        ],
      },
      {
        heading: "1000M 定 2500M+ 先夠",
        paragraphs: [
          "一般打機、開會、一兩路 4K，1000M 多數已經夠用。屋企人多、經常同時上傳大檔，或者想預留頻寬，先考慮 2500M 或以上。再高一檔下載速度，唔會自動解決延遲或者 Wi-Fi 死角。詳見 [1000M 夠唔夠](/guides/is-1000m-enough) 同 [1000M 同 2500M 寬頻點揀](/guides/1000m-or-2500m)。",
        ],
      },
      {
        heading: "路由器點擺",
        paragraphs: [
          "放喺常用區域中間、少少高，避開金屬櫃、鏡、厚牆同微波爐。房門長期關住，訊號要再穿一層。打機或者在家工作嘅位置如果離路由器遠，先試搬位，或者用線接電腦，再考慮加擴展。",
          "Wi-Fi 6 對一般家庭多數夠用。Wi-Fi 7 要手機同電腦都支援，先有分別。點揀同部機係送定借，見 [寬頻路由器點揀](/guides/router-wifi)。5G 家居路由器多數要靠訊號較強嘅位置，例如窗邊，唔好鎖喺電箱櫃。擺完再喺你實際坐嘅位置試一次。",
        ],
      },
      {
        heading: "下一步",
        paragraphs: [
          "返首頁輸入屋苑，或開 [光纖格價](/plans?cat=broadband) 對適用計劃。打機或在家工作可優先問覆蓋得到嘅光纖，再喺現場確認穩定性。",
          "以上只供參考。實際覆蓋、速度同穩定性以電訊商現場確認為準。",
        ],
      },
    ],
    bodyEn: [
      {
        heading: "Stability is not the same as the lowest price",
        paragraphs: [
          "Stability depends on coverage, in-building wiring, where the router sits, and how many people use the line at once. A listed monthly fee is only a reference. The feel of the line is confirmed on site.",
          "For gaming and working from home, latency usually matters more than peak download speed. A 1000M label, or a higher one, does not mean a game or a video call will feel smooth. Fibre into the flat is usually steadier than 5G home, but the wiring inside the building and the router placement can still drag it down.",
        ],
      },
      {
        heading: "What affects stability",
        paragraphs: [
          "Coverage: stability only starts once a carrier confirms fibre can reach your flat. Until then, an advertised speed is a reference. In-building wiring: the corridor, the meter cupboard, an old cable, or too many splits can still make the line slow or drop after it enters. A technician sees that on site. Do not guess from the estate name.",
          "The router and where it sits: an old unit, a cupboard, or a long walk from the rooms you use can make Wi-Fi feel worse than the line itself. Several people on calls, backups and video at once can feel unstable when the bandwidth is only being shared.",
          "5G home adds two more: the signal where you are, and any high-speed allowance or fair-use clause. After that usage, a slowdown can feel like a drop. How to read it: [5G home data caps](/guides/home5g-data-cap).",
        ],
      },
      {
        heading: "Fibre and 5G home latency",
        paragraphs: [
          "Fibre uses a fixed line into the flat. Latency is usually steadier, and less tied to how busy the mobile network nearby is. That suits gaming, working from home, and uploads. This page does not state a millisecond figure. The same line and the same game server can still differ. Measure it.",
          "5G home uses the mobile network. A window and the inside of the flat can differ, and busy hours can move both latency and speed. It can be a backup, or a temporary option where fibre is not in. Do not treat it as fixed fibre. See [fibre vs 5G home](/guides/fiber-vs-5g). If a village house or older building cannot be cabled yet, test the signal where you would leave the router. See [5G home](/guides/home5g).",
        ],
      },
      {
        heading: "1000M or 2500M+",
        paragraphs: [
          "For gaming, video calls and one or two 4K streams, 1000M is usually enough. A busier home, frequent large uploads, or spare bandwidth is when 2500M or above is worth asking about. A higher download tier does not by itself fix latency or a Wi-Fi dead spot. See [is 1000M enough](/guides/is-1000m-enough) and [1000M or 2500M](/guides/1000m-or-2500m).",
        ],
      },
      {
        heading: "Where to put the router",
        paragraphs: [
          "Leave it near the middle of the rooms you use, a little raised, away from metal cabinets, mirrors, thick walls and the microwave. A door that stays shut is another wall. If the desk is far from the router, try moving it, or use a cable to the computer, before you add an extender.",
          "Wi-Fi 6 is enough for many homes. Wi-Fi 7 only helps when the phone and computer support it. How to choose, and whether the unit is a gift or a loan: [choosing a router](/guides/router-wifi). A 5G home router usually wants a stronger-signal spot, such as near a window, not the inside of a meter cupboard. After you place it, test the seat you actually use.",
        ],
      },
      {
        heading: "Next step",
        paragraphs: [
          "Compare reference plans on the [fibre page](/plans?cat=broadband). For gaming or working from home, ask first about fibre that can actually reach the flat, then confirm stability on site.",
          "The above is for reference only. Coverage, speed and stability are confirmed by the carrier on site.",
        ],
      },
    ],
    faq: [
      {
        q: "邊間寬頻最穩？",
        a: "穩定性主要睇覆蓋同樓內線路，唔係單靠供應商。光纖通常比 5G 家居穩定。實際體驗要現場確認。",
      },
      {
        q: "打機用 1000M 夠唔夠？",
        a: "一般夠用。延遲比峰值速度更重要。屋企人多或經常上傳大檔，可考慮 2500M+。詳見 [1000M 夠唔夠](/guides/is-1000m-enough)。",
      },
      {
        q: "5G 家居夠唔夠穩用嚟打機？",
        a: "視現場訊號而定，通常不如光纖穩定。可先實測。詳見 [5G 家居點揀](/guides/home5g)。",
      },
      {
        q: "擺位唔好，買高一檔會唔會穩啲？",
        a: "未必。延遲同 Wi-Fi 死角多數唔係靠再高一檔下載速度解決。先試中央、少少高、避開金屬櫃同厚牆。見 [寬頻路由器點揀](/guides/router-wifi) 同 [1000M 夠唔夠](/guides/is-1000m-enough)。",
      },
    ],
    faqEn: [
      {
        q: "Which broadband is the most stable?",
        a: "Stability depends more on coverage and in-building wiring than the provider. Fibre is usually more stable than 5G home.",
      },
      {
        q: "Is 1000M enough for gaming?",
        a: "Usually yes. Latency matters more than peak speed. See [is 1000M enough](/guides/is-1000m-enough).",
      },
      {
        q: "Is 5G home stable enough for gaming?",
        a: "It depends on the signal on site, and it is usually less steady than fibre. Test it first. See [5G home](/guides/home5g).",
      },
      {
        q: "If placement is poor, will a higher speed tier be more stable?",
        a: "Not necessarily. Latency and Wi-Fi dead spots are rarely fixed by the next download tier. Try a central, slightly raised spot away from metal cabinets and thick walls first. See [choosing a router](/guides/router-wifi) and [is 1000M enough](/guides/is-1000m-enough).",
      },
    ],
  },
  {
    slug: "old-building-broadband",
    minutes: 7,
    category: "fiber",
    seoTitle: "舊樓唐樓寬頻點算｜冇光纖有咩選擇｜齊Quote",
    h1: "舊樓同唐樓寬頻點算：冇光纖有咩選擇",
    description:
      "舊樓同唐樓寬頻，先問光纖入唔入到你個單位，唔好睇廣告就假設有線。拉唔到先比較 5G 家居，現場試訊號再簽約。覆蓋同安裝以電訊商確認為準。業主未點頭就未算。",
    title: "舊樓同唐樓寬頻點算：冇光纖有咩選擇",
    excerpt: "舊樓先查有冇光纖。拉唔到就比較 5G 家居，再喺現場試訊號同路由器擺位。",
    titleEn: "Broadband in older walk-ups: options when fibre is not in",
    excerptEn: "Ask about fibre first. If it cannot be pulled in, compare 5G home and test the signal on site.",
    descriptionEn:
      "In an older walk-up, ask if fibre can reach the flat before you sign. If not, compare 5G home and test the signal on site. The carrier confirms coverage.",
    h1En: "Broadband in older walk-ups: what to do without fibre",
    published: "2026-10-21",
    modified: "2026-10-21",
    related: ["fiber", "fiber-vs-5g", "home5g", "village", "estate-filter", "switch-broadband"],
    plans: [
      { href: "/plans?cat=broadband", label: "去光纖格價" },
      { href: "/plans?cat=home5g", label: "去 5G 家居格價" },
    ],
    estates: [{ href: "/estates", label: "屋苑目錄" }],
    body: [
      {
        heading: "先確認光纖入唔入到",
        paragraphs: [
          "舊樓、唐樓唔等於一定冇光纖，亦唔等於一定拉到。樓齡、走廊、電箱、管理處或者業主同唔同意穿牆，都會影響。第一步係用地址問覆蓋，而唔係睇廣告就假設有線。",
          "喺齊Quote 輸入屋苑或者街道，先對樓類。點用屋苑名見 [齊Quote 點用屋苑篩](/guides/estate-filter)。光纖同 5G 家居點分，見 [5G家居定光纖](/guides/fiber-vs-5g)。",
        ],
      },
      {
        heading: "拉唔到先比較 5G 家居",
        paragraphs: [
          "電訊商確認暫時入唔到光纖，先睇 5G 家居：插電路由器，用流動網絡開家用 Wi-Fi。速度快慢視現場訊號，唔好當固定光纖。詳見 [香港 5G 家居點揀](/guides/home5g)。",
          "村屋或者入線特別難嘅地址，光纖同 5G 可以一齊問。需要現場睇路經，見 [村屋寬頻點算](/guides/village) 同 [實地視察](/guides/village)。",
        ],
        table: {
          caption: "舊樓先問邊樣",
          headers: ["情況", "點做"],
          rows: [
            {
              label: "未知有冇光纖",
              value: "用完整地址查核覆蓋同可唔可以入線。",
              href: "/guides/estate-filter",
            },
            {
              label: "確認拉唔到",
              value: "再比較 5G 家居，唔好當固定線替代。",
              href: "/guides/home5g",
            },
            {
              label: "業主唔批准穿牆",
              value: "問有冇唔使穿牆嘅方案，再決定。",
              href: "/guides/fiber-vs-5g",
            },
          ],
        },
      },
      {
        heading: "現場試訊號",
        paragraphs: [
          "5G 家居唔好只靠地圖色塊。簽約前最好喺你個單位、你打算放路由器嘅位置試一次。窗邊、大廳同睡房可以差好遠。試完先決定做主線定後備。",
          "試到嘅速度只代表嗰一下。繁忙時段、隔牆、天氣都可能唔同。實際可唔可以申請，仍然以電訊商確認為準。",
        ],
      },
      {
        heading: "路由器點擺",
        paragraphs: [
          "光纖入到屋之後，路由器放喺常用區域中間、少少高、避開金屬櫃同厚牆，通常比再買高一檔月費更有用。見 [1000M 夠唔夠](/guides/is-1000m-enough)。",
          "5G 家居路由器多數要靠窗或者訊號較強嘅位置，唔好鎖喺電箱櫃入面。合約寫「包路由器」定「送出、到期要還」，簽約前問清楚，見 [月費以外](/guides/contract-fees)。",
          "部機係邊隻、Wi-Fi 6 定 Wi-Fi 7，見 [寬頻路由器點揀](/guides/router-wifi)。5G 家居用到某個用量之後會唔會降速，見 [5G 家居數據上限](/guides/home5g-data-cap)。管理處或者業主未批准穿牆，就未算安裝期已定。",
        ],
      },
      {
        heading: "下一步",
        paragraphs: [
          "返首頁輸入地址，或者開 [光纖格價](/plans?cat=broadband) 同 [5G 家居格價](/plans?cat=home5g) 對參考計劃。轉台步驟見 [轉台寬頻](/guides/switch-broadband)。",
          DISCLAIMER,
        ],
      },
    ],
    bodyEn: [
      {
        heading: "Confirm fibre before you assume there is none",
        paragraphs: [
          "An older walk-up is not automatically without fibre, and fibre is not automatically installable. Age, the corridor, the meter cupboard and whether the owner allows drilling all matter. Check the address first.",
          "How to type an estate: [estate filter](/guides/estate-filter). Fibre or 5G home: [fibre vs 5G home](/guides/fiber-vs-5g).",
        ],
      },
      {
        heading: "Compare 5G home only after fibre is ruled out",
        paragraphs: [
          "If the carrier says fibre cannot be pulled in, compare 5G home: a plug-in router on the mobile network. It is not a fixed line. See [5G home](/guides/home5g).",
          "Village houses and difficult routes can compare both. See [village broadband](/guides/village) and [an on-site visit](/guides/village).",
        ],
        table: {
          caption: "What to ask first",
          headers: ["Situation", "What to do"],
          rows: [
            {
              label: "Fibre unknown",
              value: "Check coverage and whether a line can be pulled in.",
              href: "/guides/estate-filter",
            },
            {
              label: "Fibre ruled out",
              value: "Then compare 5G home. Do not treat it as a fixed line.",
              href: "/guides/home5g",
            },
            {
              label: "No drilling allowed",
              value: "Ask about an option that does not need a new hole.",
              href: "/guides/fiber-vs-5g",
            },
          ],
        },
      },
      {
        heading: "Test the signal on site",
        paragraphs: [
          "Do not rely on a coverage map alone. Try the router where you would actually leave it. A window, the living room and a bedroom can differ.",
          "A short test is one moment. Busy hours and walls can change it. Whether you can apply is still confirmed by the carrier.",
        ],
      },
      {
        heading: "Where to put the router",
        paragraphs: [
          "Once fibre is in, a central, slightly raised router away from metal cabinets often helps more than the next speed tier. See [is 1000M enough](/guides/is-1000m-enough).",
          "A 5G home router usually wants a stronger-signal spot, not the inside of a cupboard. Ask whether the router is a gift or must be returned. See [install, prepay, contract](/guides/contract-fees).",
          "Which unit, and Wi-Fi 6 or Wi-Fi 7: [choosing a router](/guides/router-wifi). Whether 5G home slows after the allowance: [5G home data caps](/guides/home5g-data-cap). Until the owner allows drilling, the install date is not fixed.",
        ],
      },
      {
        heading: "Next step",
        paragraphs: [
          "Enter the address on the home page, or open [fibre plans](/plans?cat=broadband) and [5G home plans](/plans?cat=home5g). Switching: [switching broadband](/guides/switch-broadband).",
          DISCLAIMER_EN,
        ],
      },
    ],
    faq: [
      {
        q: "舊樓係咪一定冇光纖？",
        a: "唔係。有啲舊樓已經入到線，有啲要現場先知道。用完整地址向電訊商查核，唔好靠樓齡估。",
      },
      {
        q: "確認拉唔到光纖，下一步係咩？",
        a: "再比較 5G 家居，並喺你打算放路由器嘅位置試訊號。見 [香港 5G 家居點揀](/guides/home5g)。",
      },
      {
        q: "路由器放邊先穩啲？",
        a: "光纖路由器放常用區域中間、避開厚牆。5G 家居多數要靠訊號較強嘅位置。實際擺位同安裝以電訊商確認為準。",
      },
    ],
    faqEn: [
      {
        q: "Do older buildings never have fibre?",
        a: "No. Some already have a route in, and some need a site check. Confirm the full address with the carrier.",
      },
      {
        q: "What if fibre cannot be installed?",
        a: "Compare 5G home and test the signal where the router would sit. See [5G home](/guides/home5g).",
      },
      {
        q: "Where should the router go?",
        a: "For fibre, keep it central and clear of thick walls. A 5G home router usually needs a stronger-signal spot. Placement is still confirmed on site.",
      },
    ],
  },
  {
    slug: "home5g-data-cap",
    minutes: 7,
    category: "home5g",
    seoTitle: "5G家居數據上限同公平使用｜點睇合約｜齊Quote",
    h1: "5G 家居寬頻數據上限同公平使用點睇",
    description:
      "5G 家居要睇數據上限同公平使用，用到某個用量之後可能降速或者降低優先權。唔好當無限全速。簽約前對條款再比較光纖。實際以電訊商確認為準。問完先至簽約。",
    title: "5G 家居寬頻數據上限同公平使用點睇",
    excerpt: "5G 家居唔好只睇標示速度。問清楚用量上限、公平使用同用完之後點算。",
    titleEn: "5G home data caps and fair-use clauses",
    excerptEn: "Do not stop at the headline speed. Read the usage cap, the fair-use clause and what happens after it.",
    descriptionEn:
      "Check a 5G home data cap and fair-use clause before you sign. Speed can drop after the allowance. Compare it with fibre. The carrier confirms the terms.",
    h1En: "How to read a 5G home data cap and fair-use clause",
    published: "2026-10-21",
    modified: "2026-11-29",
    related: [
      "home5g",
      "fiber-vs-5g",
      "fiber",
      "is-1000m-enough",
      "contract-fees",
      "broadband-total-cost",
      "hk-telecom-broadband-price-comparison",
      "new-estate-intake-broadband-timeline",
    ],
    plans: [
      { href: "/plans?cat=home5g", label: "去 5G 家居格價" },
      { href: "/plans?cat=broadband", label: "去光纖格價" },
    ],
    estates: [
      { href: "/estates", label: "屋苑目錄" },
      { href: "/guides/home5g", label: "5G 家居攻略" },
    ],
    body: [
      {
        heading: "公平使用唔等於無限全速",
        paragraphs: [
          "5G 家居用流動網絡做家用 Wi-Fi。有啲計劃寫「無限」或者「任上」，但合約入面可以另有公平使用（fair use）或者高速數據上限。用到某個用量之後，速度或者優先權可以下降。",
          "齊Quote 列出嘅月費係參考，**唔係**每一條計劃嘅用量條款。上限幾多、用完點計，要睇你將要簽嘅合約原文，再向電訊商確認。背景見 [香港 5G 家居點揀](/guides/home5g)。",
        ],
      },
      {
        heading: "五間電訊商代表計劃",
        paragraphs: [
          "下表每間電訊商一張代表計劃，月費、合約、高速數據、用完之後同路由器字眼都抄自該張計劃卡。數碼通嗰張卡自己寫「所示月費為平均月費，已包租借路由器」，唔好再計多一次平均月費。計劃卡冇寫嘅欄就寫冇寫，唔補數。",
        ],
        matrix: {
          caption:
            "5G 家居代表計劃。牌面或計劃卡月費、合約、數據上限同路由器條款以該張卡為準，實際以電訊商確認為準。",
          headers: ["電訊商", "代表計劃", "計劃卡月費", "合約", "高速數據", "用完之後", "路由器同按金"],
          rows: [
            [
              "3香港",
              "[5G 家居寬頻真無限（48 個月・公屋居屋）](/plans/three-home5g-unlimited-48-138-public)",
              "HK$138／月",
              "48 個月",
              "計劃卡寫真無限，冇列 GB 上限",
              "計劃卡寫「真無限上網」，冇另列用完之後速度",
              "呢張卡冇寫路由器送出、租借或按金。只限公屋及居屋",
            ],
            [
              "中國移動香港",
              "[5G 家居 350GB（48 個月，租借 Wi-Fi 7）](/plans/cmhk-home5g-350-48-88)",
              "HK$88／月",
              "48 個月",
              "350GB",
              "其後按公平使用政策；P2P 及 Thunder 下載限速至 128kbps",
              "租借 Wi-Fi 7 路由器。以信用卡自動轉賬可豁免按金 HK$1,500",
            ],
            [
              "數碼通",
              "[5G 家居 Wi-Fi 6 雙頻 200GB（36 個月）](/plans/smartone-home5g-w6-36-118)",
              "HK$118／月（卡寫所示月費為平均月費，已包租借路由器）",
              "36 個月",
              "200GB",
              "200GB 後仍可上網，按公平使用政策降低優先次序，不設另行限速",
              "租借 Wi-Fi 6 雙頻路由器（月費已包）。須以信用卡自動轉賬，否則按金 HK$1,500",
            ],
            [
              "csl",
              "[5G 家居寬頻包 Wi-Fi 6 路由器](/plans/csl-home5g-wifi6)",
              "HK$108／月",
              "36 個月",
              "計劃卡冇列高速 GB 上限",
              "計劃卡冇另列用完之後速度",
              "包指定 Wi-Fi 6 路由器。豁免第一個月月費",
            ],
            [
              "香港寬頻",
              "[5G 家居寬頻連路由器](/plans/hkbn-home5g)",
              "HK$168／月",
              "30 個月",
              "300GB",
              "其後無限任用，惟降低網絡優先權",
              "計劃包含指定路由器。必須信用卡付款。7 日免費試用",
            ],
          ],
        },
      },
      {
        heading: "用完之後可能降速",
        paragraphs: [
          "常見寫法係：高速用量用完，其後降速、降低優先，或者繁忙時間先受限。字眼每份合約唔同，唔好用另一間電訊商嘅例子套落自己張單。",
          "屋企如果成日 4K、雲端備份、視像會議，要問「用完之後仲用唔用得」，而唔係只問廣告最高速度。一般家用幾多先夠，見 [1000M 夠唔夠](/guides/is-1000m-enough)。",
        ],
      },
      {
        heading: "用量點估，同用完之後嘅寫法點樣唔同",
        paragraphs: [
          "以下說明目錄用字點分，唔係排行。實際條款以計劃卡同電訊商確認為準。",
          "一般上網、視像會議同高清串流，同日日 4K、雲端備份或下載大型遊戲，用量可以差好遠。夠唔夠用，要對你將會簽嗰張卡嘅高速上限，而唔好假設 250GB 或 350GB 一定夠、或者一定唔夠。呢頁唔把「每小時耗幾多 GB」寫成保證數字。",
          "用完之後嘅寫法因計劃而異，唔好用一間嘅例子套去全部。目錄可見嘅用字包括：其後按公平使用政策、降低網絡優先權、其後提供任用數據，或者個別計劃另列 P2P／Thunder 下載限速。實際速度、係咪另有 Mbps 上限，以合約同電訊商確認為準。長時間 P2P／BT 或作商業用途，好多計劃都會限制，簽約前要問清。",
          "行政費 HK$18 或 HK$28 只見於部分手機計劃，唔好套去 5G 家居當標準收費。總覽見 [香港 5G 家居點揀](/guides/home5g)。新居等固網，見 [新入伙屋苑寬頻](/new-intake) 同 [2027 新入伙收樓時間表](/guides/new-estate-intake-broadband-timeline)。系列總樞紐見 [2027 香港電訊及寬頻月費比較](/guides/hk-telecom-broadband-price-comparison)。",
        ],
      },
      {
        heading: "合約要對邊幾行",
        paragraphs: [
          "簽約前對一次：高速數據係幾多、公平使用點寫、用完係降速定停、計費週期由邊日開始、路由器係包用定到期要還。月費以外見 [安裝費、預繳、合約](/guides/contract-fees)。計平均月費見 [寬頻合約總成本點計](/guides/broadband-total-cost)。",
        ],
        table: {
          caption: "睇 5G 家居合約",
          headers: ["條款", "問咩"],
          rows: [
            {
              label: "高速用量",
              value: "有冇上限，定係公平使用先限制。",
              href: "/guides/home5g",
            },
            {
              label: "用完之後",
              value: "降速、降低優先，定仍然全速。",
              href: "/guides/contract-fees",
            },
            {
              label: "計費週期",
              value: "用量幾時重置，跨月點計。",
              href: "/guides/broadband-total-cost",
            },
            {
              label: "路由器",
              value: "送出、包用，定合約後要還。",
              href: "/guides/contract-fees",
            },
          ],
        },
      },
      {
        heading: "同光纖點比",
        paragraphs: [
          "可以拉光纖，多數人會用光纖做主線，因為唔使靠現場流動訊號。5G 家居啱未有光纖、租樓、或者等安裝期間做後備。兩邊分別見 [5G家居定光纖](/guides/fiber-vs-5g)。",
          "比較之前最好喺你個單位試一次訊號。試到嘅速度只係參考，繁忙時段可以唔同。村屋更加要喺放機位置試，見 [村屋 5G 家居實測](/guides/village)。降速之後手感差，有時係擺位而唔係用量，見 [寬頻路由器點揀](/guides/router-wifi)。",
        ],
      },
      {
        heading: "下一步",
        paragraphs: [
          "開 [5G 家居格價](/plans?cat=home5g) 睇參考月費，再用 WhatsApp 問該計劃嘅用量上限同公平使用原文。可以拉線就一併睇 [光纖格價](/plans?cat=broadband)。",
          DISCLAIMER,
        ],
      },
    ],
    bodyEn: [
      {
        heading: "Fair use is not the same as full speed without a limit",
        paragraphs: [
          "5G home is household Wi-Fi on a mobile network. A plan can say unlimited and still have a fair-use clause or a high-speed allowance. After that usage, speed or priority can drop.",
          "Fees on this site are a reference. They are **not** the usage clause of every plan. Read the contract you will sign. Background: [5G home](/guides/home5g).",
        ],
      },
      {
        heading: "One listed plan from each of five carriers",
        paragraphs: [
          "One listed plan per carrier. The fee, term, high-speed allowance, post-cap wording and router line are copied from that plan card. The SmarTone card itself calls the figure an average monthly fee that already includes the rented router. Where the card is silent, the cell says so.",
        ],
        matrix: {
          caption:
            "Representative 5G home plans. The fee, term, data cap and router terms are the plan card’s. The carrier confirms them.",
          headers: ["Carrier", "Plan", "Card fee", "Term", "High-speed data", "After the allowance", "Router and deposit"],
          rows: [
            [
              "3 Hong Kong",
              "[Unlimited 5G home (48 months, public / HOS)](/plans/three-home5g-unlimited-48-138-public)",
              "HK$138/month",
              "48 months",
              "Card says unlimited. No GB cap is listed",
              "Card says unlimited data. No separate post-cap speed",
              "This card does not state a router gift, rental or deposit. Public housing and HOS only",
            ],
            [
              "CMHK",
              "[5G home 350GB (48 months, Wi-Fi 7 rental)](/plans/cmhk-home5g-350-48-88)",
              "HK$88/month",
              "48 months",
              "350GB",
              "Fair-use policy afterwards; P2P and Thunder downloads limited to 128kbps",
              "Wi-Fi 7 router on rental. Credit-card autopay can waive the HK$1,500 deposit",
            ],
            [
              "SmarTone",
              "[5G home Wi-Fi 6 dual-band 200GB (36 months)](/plans/smartone-home5g-w6-36-118)",
              "HK$118/month (the card calls this an average fee, router rental included)",
              "36 months",
              "200GB",
              "After 200GB, service continues at lower priority under fair use. No separate speed cap",
              "Wi-Fi 6 dual-band router rental, included in the fee. Credit-card autopay, or a HK$1,500 deposit",
            ],
            [
              "csl",
              "[5G home with Wi-Fi 6 router](/plans/csl-home5g-wifi6)",
              "HK$108/month",
              "36 months",
              "Card does not list a high-speed GB cap",
              "Card does not list a post-cap speed",
              "Named Wi-Fi 6 router included. First month’s fee waived",
            ],
            [
              "HKBN",
              "[5G home with router](/plans/hkbn-home5g)",
              "HK$168/month",
              "30 months",
              "300GB",
              "Unlimited afterwards, at lower network priority",
              "Named router included. Credit-card payment required. 7-day free trial",
            ],
          ],
        },
      },
      {
        heading: "Speed can change after the allowance",
        paragraphs: [
          "Typical wording is a slower speed, lower priority, or a limit only at busy times. The words differ by contract. Do not copy another carrier’s example onto your own bill.",
          "If the home streams, backs up and takes video calls all day, ask what happens after the allowance. See [is 1000M enough](/guides/is-1000m-enough).",
        ],
      },
      {
        heading: "How to estimate usage, and why the after-cap wording differs",
        paragraphs: [
          "This is how catalogue wording differs. It is not a fully checked price table and not a ranking.",
          "Everyday browsing, video calls and HD streaming can use far less than daily 4K, cloud backup or large game downloads. Whether an allowance is enough depends on the high-speed cap on the card you will sign. Do not assume 250GB or 350GB is always enough, or never enough. This page does not turn “gigabytes per hour” into a guaranteed figure.",
          "What happens after the allowance differs by plan. Do not copy one carrier’s sentence onto every plan. Catalogue wording includes: fair-use policy afterwards, lower network priority, data that continues, or a separate limit on P2P or Thunder downloads. Actual speed, and whether there is a separate Mbps cap, follows the contract and the carrier. Long-running P2P or BT, or business use, is restricted on many plans. Ask before you sign.",
          "An admin fee of HK$18 or HK$28 appears only on some mobile plans. Do not treat it as a standard 5G home charge. Overview: [how to choose 5G home](/guides/home5g). Waiting for fibre in a new estate: [new-intake estates](/new-intake) and the [2027 intake timeline](/guides/new-estate-intake-broadband-timeline). Series hub: [2027 fee comparison](/guides/hk-telecom-broadband-price-comparison).",
        ],
      },
      {
        heading: "Lines to read in the contract",
        paragraphs: [
          "Check the high-speed allowance, how fair use is written, what happens after it, when the cycle resets, and whether the router is returned. See [install, prepay, contract](/guides/contract-fees) and [total contract cost](/guides/broadband-total-cost).",
        ],
        table: {
          caption: "Reading a 5G home contract",
          headers: ["Clause", "Ask"],
          rows: [
            {
              label: "High-speed data",
              value: "Is there a cap, or only a fair-use limit?",
              href: "/guides/home5g",
            },
            {
              label: "After the allowance",
              value: "Slower speed, lower priority, or still full speed.",
              href: "/guides/contract-fees",
            },
            {
              label: "Billing cycle",
              value: "When usage resets.",
              href: "/guides/broadband-total-cost",
            },
            {
              label: "Router",
              value: "Gift, included, or returned at the end.",
              href: "/guides/contract-fees",
            },
          ],
        },
      },
      {
        heading: "Compared with fibre",
        paragraphs: [
          "Where fibre can be installed, most homes use it as the main line. 5G home fits when fibre is not in yet, for a rental, or as a backup while you wait. See [fibre vs 5G home](/guides/fiber-vs-5g).",
          "Test the signal in the flat first. One test is a reference; busy hours can differ. Village houses need the test where the router would sit: [village 5G home test](/guides/village). A slow feel after the allowance is sometimes placement: [choosing a router](/guides/router-wifi).",
        ],
      },
      {
        heading: "Next step",
        paragraphs: [
          "Open [5G home plans](/plans?cat=home5g), then ask on WhatsApp for that plan’s allowance and fair-use wording. If a line can be pulled in, also see [fibre plans](/plans?cat=broadband).",
          DISCLAIMER_EN,
        ],
      },
    ],
    faq: [
      {
        q: "5G 家居寫無限係咪就唔會降速？",
        a: "唔一定。合約可以另有公平使用或者高速用量。用完之後點計，要以該份合約同電訊商確認為準。",
      },
      {
        q: "用量上限喺邊度睇？",
        a: "睇合約入面高速數據、公平使用、計費週期同用完之後嘅速度。頁上月費只係參考，唔代替條款原文。",
      },
      {
        q: "有光纖仲使唔使用 5G 家居？",
        a: "可以拉光纖，多數用光纖做主線。5G 家居可以做後備或者過渡。見 [5G家居定光纖](/guides/fiber-vs-5g)。",
      },
      {
        q: "5G 家居每月 250GB 至 350GB 高速數據夠唔夠全屋用？用完會點？",
        a: "視乎屋企點用。一般上網、視像會議同高清串流，同日日 4K 或者經常下載大型檔案，用量可以差好遠，呢頁唔保證某個 GB 數一定夠或者唔夠。用完之後，有計劃按公平使用降低優先權，有計劃另有限速或者其他寫法，要以你將會簽嘅合約同電訊商確認為準，唔好用另一間嘅例子套用。",
      },
    ],
    faqEn: [
      {
        q: "Does unlimited 5G home stay at full speed?",
        a: "Not always. The contract can still have a fair-use clause or a high-speed allowance. Confirm that wording with the carrier.",
      },
      {
        q: "Where is the data cap written?",
        a: "In the high-speed allowance, the fair-use clause, the billing cycle and the speed after the allowance. Listed fees are only a reference.",
      },
      {
        q: "Do I still want 5G home if fibre is available?",
        a: "Most homes use fibre as the main line when it can be installed. 5G home can be a backup or a stopgap. See [fibre vs 5G home](/guides/fiber-vs-5g).",
      },
      {
        q: "Is 250GB to 350GB of high-speed data enough for a whole home, and what happens after it?",
        a: "It depends how the home is used. Everyday browsing, video calls and HD streaming can be far from daily 4K or frequent large downloads. This page does not guarantee that a given number of gigabytes is enough or not enough. After the allowance, some plans lower priority under a fair-use clause, and some write a speed limit or another rule. Follow the contract you will sign and the carrier. Do not copy another carrier’s example onto your plan.",
      },
    ],
  },
  {
    slug: "move-broadband",
    minutes: 7,
    category: "fiber",
    seoTitle: "搬屋寬頻點做｜舊約搬遷費同新裝｜齊Quote",
    h1: "搬屋寬頻點做：舊約、搬遷費同新裝",
    description:
      "搬屋寬頻先查舊約完約日、可唔可以搬遷、搬遷費同新址安裝期。新線測好先停舊線，避免中間冇網。路由器點處理都要問清。安排以電訊商確認為準。舊址設備點還都問。",
    title: "搬屋寬頻點做：舊約、搬遷費同新裝",
    excerpt: "先查完約日同搬遷費，再約新址安裝。新線測好先停舊線，路由器點處理亦要問清楚。",
    titleEn: "Moving home with broadband: contract, relocation fee, new install",
    excerptEn: "Check the contract end date and any relocation fee, then book the new install. Test the new line before you stop the old one.",
    descriptionEn:
      "Before you move, check the end date, any relocation fee and the new install date. Test the new line before you stop the old one. The carrier confirms it.",
    h1En: "Moving home: old contract, relocation fee and a new install",
    published: "2026-10-21",
    modified: "2026-11-19",
    related: ["switch-broadband", "contract-fees", "fiber", "broadband-renewal", "estate-filter", "port-in"],
    plans: [{ href: "/plans?cat=broadband", label: "去光纖格價" }],
    estates: [{ href: "/estates", label: "屋苑目錄" }],
    body: [
      {
        heading: "先查舊約完約日",
        paragraphs: [
          "搬屋唔等於自動可以帶走舊約。先睇完約日、提早終止點計、合約有冇寫搬遷。未約滿就停，可能要俾終止費或者補回優惠。點計、可唔可以提早終止，要以你簽嘅合約同電訊商確認為準；呢頁只幫你對住合約原文，問清未完約期、終止費同優惠補回。",
          "寬頻**唔能夠攜號**。手機先至係攜號，見 [攜號轉台](/guides/port-in)。寬頻係新址安裝，步驟同轉台一樣要**先裝後停**，見 [轉台寬頻](/guides/switch-broadband)。",
        ],
      },
      {
        heading: "搬遷費同新裝期",
        paragraphs: [
          "有啲合約包一次搬遷，有啲要另計上門費，有啲新址根本搬唔到、要當新申請。金額同日數每間電訊商、每個地址都唔同，唔好用別人嘅例子當自己張單。",
          "問清楚：新址可唔可以入線、最早幾時上門、要唔要管理處或者業主批准、舊址幾時要交還設備。月費以外見 [安裝費、預繳、合約](/guides/contract-fees)。未完約就停，點理解終止費見 [提早終止](/guides/early-termination)。新址如果係舊樓，入線同 5G 後備見 [舊樓寬頻](/guides/old-building-broadband)。",
        ],
        table: {
          caption: "搬屋對一次",
          headers: ["事項", "問咩"],
          rows: [
            {
              label: "完約日",
              value: "舊約幾時完，未完就搬點計。",
              href: "/guides/contract-fees",
            },
            {
              label: "搬遷費",
              value: "包一次、另計，定新址要重新申請。",
              href: "/guides/contract-fees",
            },
            {
              label: "新裝期",
              value: "幾時上門，要唔要管理處批准。",
              href: "/guides/switch-broadband",
            },
            {
              label: "先裝後停",
              value: "新線測好先停舊線，避免空窗。",
              href: "/guides/switch-broadband",
            },
          ],
        },
      },
      {
        heading: "新址冇覆蓋時，終止費點計",
        paragraphs: [
          "根據香港通訊業聯會《電訊服務合約實務守則》（通訊辦稱為《業界守則》）第 11 段：如服務供應商因未有網絡覆蓋而無法在你擬遷至的處所提供服務，你有權選擇繼續在原址使用服務，或終止合約。",
          "呢種情況下，終止服務的費用（如適用）不會包括剩餘合約期的任何服務月費；但仍可能包括涉及或已被豁免的安裝費、已經給予的迎新禮品價值，以及按比例計算的優惠價值（包括優惠月費）。終止服務收費須以某公式計算或是指明的最高金額，並且客戶在簽約前須獲告知。",
          "以上安排只適用於個人或住宅用戶，並且只適用於 2023 年 10 月 1 日或之後訂立、續簽、延長或更換的電訊服務合約。更早簽訂、其後未有續簽、延長或更換的合約，唔好自動當同一套規則。",
          "《業界守則》係業界自願計劃，唔係法例。主要固定同流動網絡營辦商已實施，但在某些特定條件下，部分條文並不適用。你須向現有供應商提供令對方滿意的證明，證實你將確實居住在該新地址，並以對方書面確認覆蓋同終止費用為準。",
          "移民、移居海外，或者新址其實有覆蓋、只係你想轉台，都唔等於同一種自動豁免。守則講嘅係：你將會住喺新地址，而供應商因未有網絡覆蓋而無法搬遷服務。",
        ],
      },
      {
        heading: "新線測好先停舊線",
        paragraphs: [
          "新址未測到上網，就唔好先取消舊址。理想係兩頭重疊短時間，新線穩陣先停舊約。完全銜接唔到，可能要短暫用 5G 家居或者手機熱點，但嗰啲只係權宜，穩定度視現場。",
          "新址先用屋苑篩對樓類，再睇參考計劃。見 [齊Quote 點用屋苑篩](/guides/estate-filter)。",
        ],
      },
      {
        heading: "路由器搬走定換機",
        paragraphs: [
          "「搬路由器」同「換新機」唔同。舊機可能綁住舊址、要還、或者新址要另一隻型號。送出嘅機通常可以帶走；包用或者借用就要問遺失同歸還點計。",
          "如果舊約就嚟完，一併問續約價同新址新客價差幾遠。見 [寬頻續約點做](/guides/broadband-renewal)。",
        ],
      },
      {
        heading: "下一步",
        paragraphs: [
          "新址開 [光纖格價](/plans?cat=broadband)，再用 WhatsApp 問舊約搬遷費、新址安裝期同路由器點處理。",
          DISCLAIMER,
        ],
      },
    ],
    bodyEn: [
      {
        heading: "Start with the old contract end date",
        paragraphs: [
          "Moving does not automatically take the old contract with you. Read the end date, early termination and any relocation clause. This page does not explain how to exit a contract.",
          "Broadband **cannot port a number**. Number porting is for mobile: [port-in](/guides/port-in). At the new address, **install first, then stop** the old line. See [switching broadband](/guides/switch-broadband).",
        ],
      },
      {
        heading: "Relocation fee and the new install window",
        paragraphs: [
          "Some contracts include one move, some charge a visit, and some addresses cannot take the old line at all and need a new application. Do not reuse someone else’s fee.",
          "Ask whether the new address can be cabled, the earliest visit, whether management must approve, and when equipment must go back. See [install, prepay, contract](/guides/contract-fees). If the term is not finished, read [early termination](/guides/early-termination) before you cancel. An older new address: [older walk-ups](/guides/old-building-broadband).",
        ],
        table: {
          caption: "Moving checklist",
          headers: ["Item", "Ask"],
          rows: [
            {
              label: "End date",
              value: "When the old term ends, and what an early move costs.",
              href: "/guides/contract-fees",
            },
            {
              label: "Relocation fee",
              value: "Included once, charged, or a new application.",
              href: "/guides/contract-fees",
            },
            {
              label: "Install window",
              value: "When they can visit, and whether management must approve.",
              href: "/guides/switch-broadband",
            },
            {
              label: "Install first",
              value: "Test the new line before you stop the old one.",
              href: "/guides/switch-broadband",
            },
          ],
        },
      },
      {
        heading: "Test the new line before you stop the old one",
        paragraphs: [
          "Do not cancel the old address before the new one is online. A short overlap is safer. If the dates cannot overlap, a short 5G home or phone hotspot is only a stopgap.",
          "Match the new estate’s housing type first. See [estate filter](/guides/estate-filter).",
        ],
      },
      {
        heading: "Move the router or replace it",
        paragraphs: [
          "Taking the old router and getting a new one are different. The old unit may be tied to the old address, due back, or the wrong model. A gifted router is usually yours; a loaned one needs a return rule.",
          "If the old term is almost over, also compare the renewal price with a new-customer price at the new address. See [renewing broadband](/guides/broadband-renewal).",
        ],
      },
      {
        heading: "Next step",
        paragraphs: [
          "Open [fibre plans](/plans?cat=broadband) for the new address, then ask on WhatsApp about the relocation fee, the install window and the router.",
          DISCLAIMER_EN,
        ],
      },
    ],
    faq: [
      {
        q: "搬屋可唔可以原約搬走？",
        a: "視合約同新址覆蓋。有啲包搬遷，有啲要重新申請。完約日、搬遷費同新裝期要向現有電訊商確認。",
      },
      {
        q: "幾時先停舊址寬頻？",
        a: "新址測到上網先停。寬頻不能攜號。見 [轉台寬頻](/guides/switch-broadband)。",
      },
      {
        q: "舊路由器可唔可以搬去新屋？",
        a: "送出嘅機多數可以帶走。包用或者借用就要問歸還。新址亦可能要另一隻型號。以合約為準。",
      },
      {
        q: "搬屋去一個冇覆蓋嘅新址，仲要唔要俾剩餘月份月費？",
        a: "若合約適用 2023 年 10 月 1 日起生效嘅《業界守則》，而供應商因未有網絡覆蓋而無法搬遷服務，終止費不應包括剩餘合約期的服務月費；但仍可能包括已豁免安裝費、迎新禮品同按比例計算的優惠。移民唔等於同一種自動豁免。以供應商書面確認為準。",
      },
    ],
    faqEn: [
      {
        q: "Can I move the same contract to the new flat?",
        a: "It depends on the contract and coverage at the new address. Some include a move; some need a new application. Confirm the end date, fee and install window with your provider.",
      },
      {
        q: "When do I stop the old line?",
        a: "After the new address is online. Broadband cannot port a number. See [switching broadband](/guides/switch-broadband).",
      },
      {
        q: "Can I take the old router?",
        a: "A gifted router is usually yours. A loaned one may have to go back, and the new address may need a different model. Follow the contract.",
      },
    ],
  },
  {
    slug: "yuen-long",
    minutes: 7,
    category: "fiber",
    seoTitle: "元朗寬頻比較｜公屋居屋私樓參考月費｜齊Quote",
    h1: "元朗寬頻點揀：公屋、居屋同私樓分開睇",
    description:
      "元朗寬頻先分公屋、居屋同私樓，朗屏同私樓唔好用同一張價。天水圍另有專頁。用屋苑名對參考月費再查地址。覆蓋同安裝以電訊商確認為準。唔好用天水圍價估元朗。",
    title: "元朗寬頻點揀：公屋、居屋同私樓分開睇",
    excerpt: "元朗唔係一區一價。公屋、居屋、私樓分開睇參考月費，天水圍另見天水圍頁。",
    titleEn: "Yuen Long broadband: public, HOS and private estates separately",
    excerptEn:
      "Yuen Long is not one district price. Compare public, HOS and private estates separately. Tin Shui Wai has its own page.",
    descriptionEn:
      "Yuen Long broadband splits by public, HOS and private housing. Tin Shui Wai has its own page. Compare by estate name. Coverage is confirmed by the carrier.",
    h1En: "Yuen Long broadband: sort public, HOS and private estates first",
    published: "2026-10-21",
    modified: "2026-11-01",
    related: [
      "public-hos-fees",
      "private-1000-fees",
      "tin-shui-wai",
      "sha-tin",
      "tseung-kwan-o",
      "fiber",
      "estate-filter",
      "home-broadband-2026",
      "public-vs-hos",
      "village",
    ],
    plans: [
      { href: "/plans?cat=broadband&housing=public", label: "公屋光纖計劃" },
      { href: "/plans?cat=broadband&housing=hos", label: "居屋光纖計劃" },
      { href: "/plans?cat=broadband&housing=private", label: "私樓光纖計劃" },
    ],
    estates: [
      { href: "/estates/long-ping", label: "朗屏邨" },
      { href: "/estates/shui-pin-wai", label: "水邊圍邨" },
      { href: "/estates/fung-ting-court", label: "鳳庭苑" },
      { href: "/estates/yoho", label: "YOHO Town" },
      { href: "/estates", label: "屋苑目錄" },
    ],
    inquiry: { district: "元朗" },
    cta: {
      lead: "填完整元朗地址同座數，用 WhatsApp 查核覆蓋同參考月費。僅供參考，以電訊商確認為準。",
      leadEn: "Send the full Yuen Long address on WhatsApp to check coverage and a reference fee. For reference only; the carrier confirms.",
      button: "WhatsApp 查核元朗報價",
      buttonEn: "WhatsApp a Yuen Long quote",
      waText: salesQuoteMessage({ serviceType: "光纖寬頻", address: "元朗", source: "filter" }),
      waTextEn: salesQuoteMessage({ serviceType: "光纖寬頻", address: "元朗", source: "filter" }),
    },
    body: [
      {
        heading: "元朗唔係一區一價",
        paragraphs: [
          "搜「元朗寬頻」見到嘅，多數仍然要先分樓類。朗屏邨、水邊圍邨係公屋；鳳庭苑、宏富苑係居屋；YOHO Town、YOHO Midtown、加州花園、錦繡花園、峻巒係私樓。同一條 1000M，三種樓類計劃可以完全唔同。",
          "全港用同一套表：公居屋 1000M 站內有一條有線指定屋苑例子 HK$58／月（48 個月），見 [公屋／居屋 1000M 參考月費](/guides/public-hos-fees)；私樓見 [私樓 1000M 參考月費](/guides/private-1000-fees)；村屋見 [村屋光纖月費](/guides/village)。呢區用全港同一套樓類參考月費，請按你嘅樓類睇對應月費頁。天水圍地址喺齊Quote 歸入元朗區，但天耀邨、嘉湖山莊**唔好**用呢頁嘅例子混埋，見 [天水圍寬頻](/guides/tin-shui-wai)。下列月費係**站內列出**例子，**僅供參考**，唔代表你座樓一定有。呢張表**唔係排名**。公屋同居屋點分，見 [公屋同居屋有咩分別](/guides/public-vs-hos)。",
        ],
      },
      {
        heading: "公屋／居屋參考 1000M",
        paragraphs: [
          "朗屏、水邊圍等公屋，同鳳庭苑等居屋，用公居屋表，**唔好**用 YOHO 私樓價去估。居屋亦唔好用村屋價。完整表見 [公屋／居屋 1000M 參考月費](/guides/public-hos-fees)。",
        ],
        table: {
          caption: "站內列出｜僅供參考",
          headers: ["計劃例子", "樓類／參考月費"],
          rows: [
            {
              label: "有線 1000M（48 個月）",
              value: "公屋、居屋、私樓｜HK$58",
              href: "/plans/icable-ftth-1000-48m-58",
            },
            {
              label: "HGC 轉台 1000M（36 個月）",
              value: "公屋、居屋｜HK$75",
              href: "/plans/hgc-ftth-1000-public-36m",
            },
            {
              label: "中國移動香港 1000M（36 個月）",
              value: "公屋、居屋、私樓｜HK$88",
              href: "/plans/cmhk-ftth-2500",
            },
            {
              label: "香港寬頻 1000M 連 Wi-Fi 7（36 個月）",
              value: "公屋、居屋、私樓｜HK$98",
              href: "/plans/hkbn-ftth-1000-36m-98",
            },
          ],
        },
      },
      {
        heading: "YOHO 等私樓",
        paragraphs: [
          "YOHO Town、YOHO Midtown 同附近私樓用私樓表。**唔好**用朗屏邨公屋價去估。完整表見 [私樓 1000M 參考月費](/guides/private-1000-fees)。",
        ],
        table: {
          caption: "站內列出｜僅供參考",
          headers: ["計劃例子", "樓類／參考月費"],
          rows: [
            {
              label: "中國移動香港 1000M（36 個月）",
              value: "公屋、居屋、私樓｜HK$88",
              href: "/plans/cmhk-ftth-2500",
            },
            {
              label: "有線私人樓宇 1000M（36 個月）",
              value: "私樓｜HK$88",
              href: "/plans/icable-ftth-1000-private-36m",
            },
            {
              label: "HGC 私人樓宇 1000M（39 個月）",
              value: "私樓｜HK$89",
              href: "/plans/hgc-ftth-1000-private-39m",
            },
            {
              label: "香港寬頻 1000M 連 Wi-Fi 7（36 個月）",
              value: "公屋、居屋、私樓｜HK$98",
              href: "/plans/hkbn-ftth-1000-36m-98",
            },
          ],
        },
      },
      {
        heading: "常見屋苑入口",
        paragraphs: [
          "公屋：[朗屏邨](/estates/long-ping)、[水邊圍邨](/estates/shui-pin-wai)。居屋：[鳳庭苑](/estates/fung-ting-court)、[宏富苑](/estates/wang-fu-court)。私樓：[YOHO Town](/estates/yoho)、[YOHO Midtown](/estates/yoho-midtown)、[加州花園](/estates/palm-springs)、[錦繡花園](/estates/fairview-park)、[峻巒](/estates/park-yoho)。",
          "屋苑頁列出適用樓類計劃。指定屋苑計劃只會喺搜該屋苑時出現，**唔入**上面摘要表。點用屋苑名見 [齊Quote 點用屋苑篩](/guides/estate-filter)。全部見 [屋苑目錄](/estates)。",
        ],
      },
      {
        heading: "下一步",
        paragraphs: [
          "返首頁輸入座數同街道，或者開 [公屋光纖格價](/plans?cat=broadband&housing=public)。天水圍見 [天水圍寬頻](/guides/tin-shui-wai)。其他地區：[沙田寬頻](/guides/sha-tin)、[將軍澳寬頻](/guides/tseung-kwan-o)。錦田、八鄉、屏山、洪水橋等村屋見 [村屋光纖月費](/guides/village)。六大電訊 1000M 表見 [2026 家居寬頻 1000M](/guides/home-broadband-2026)。",
          "附近屯門見 [屯門寬頻](/guides/tuen-mun)。轉台要新線裝好先停舊線，見 [轉台寬頻](/guides/switch-broadband)。屋苑頁先於區表，唔好用區名估座數。",
          DISCLAIMER,
        ],
      },
    ],
    bodyEn: [
      {
        heading: "Not one district price",
        paragraphs: [
          "Yuen Long searches still start with housing type. Long Ping and Shui Pin Wai are public; Fung Ting Court is HOS; YOHO Town is private. The same 1000M line can be a different plan in each.",
          "Use the same Hong Kong tables: one listed public / HOS 1000M example is i-Cable designated-estate HK$58/month for 48 months ([public / HOS 1000M](/guides/public-hos-fees)); private estates ([private 1000M](/guides/private-1000-fees)); villages ([village fibre fees](/guides/village)). This page does not copy a second price list. Tin Shui Wai is filed under Yuen Long, but Tin Yiu and Kingswood **do not** use this page. See [Tin Shui Wai](/guides/tin-shui-wai). Fees below are **listed on this site**, **for reference only**. This table is **not a ranking**. Public vs HOS: [public vs HOS](/guides/public-vs-hos).",
        ],
      },
      {
        heading: "Public / HOS 1000M examples",
        paragraphs: [
          "Use the public / HOS table for Long Ping and Fung Ting Court. Do **not** guess from a YOHO private-estate row. Full table: [public / HOS 1000M](/guides/public-hos-fees).",
        ],
        table: {
          caption: "Listed on this site, for reference only",
          headers: ["Example", "Housing / reference fee"],
          rows: [
            {
              label: "有線 1000M（48 個月）",
              value: "公屋、居屋、私樓｜HK$58",
              href: "/plans/icable-ftth-1000-48m-58",
            },
            {
              label: "HGC 轉台 1000M（36 個月）",
              value: "公屋、居屋｜HK$75",
              href: "/plans/hgc-ftth-1000-public-36m",
            },
            {
              label: "中國移動香港 1000M（36 個月）",
              value: "公屋、居屋、私樓｜HK$88",
              href: "/plans/cmhk-ftth-2500",
            },
            {
              label: "香港寬頻 1000M 連 Wi-Fi 7（36 個月）",
              value: "公屋、居屋、私樓｜HK$98",
              href: "/plans/hkbn-ftth-1000-36m-98",
            },
          ],
        },
      },
      {
        heading: "YOHO and other private estates",
        paragraphs: [
          "Use the private-estate table. Do **not** guess a YOHO fee from Long Ping. Full table: [private-estate 1000M](/guides/private-1000-fees).",
        ],
        table: {
          caption: "Listed on this site, for reference only",
          headers: ["Example", "Housing / reference fee"],
          rows: [
            {
              label: "中國移動香港 1000M（36 個月）",
              value: "公屋、居屋、私樓｜HK$88",
              href: "/plans/cmhk-ftth-2500",
            },
            {
              label: "有線私人樓宇 1000M（36 個月）",
              value: "私樓｜HK$88",
              href: "/plans/icable-ftth-1000-private-36m",
            },
            {
              label: "HGC 私人樓宇 1000M（39 個月）",
              value: "私樓｜HK$89",
              href: "/plans/hgc-ftth-1000-private-39m",
            },
            {
              label: "香港寬頻 1000M 連 Wi-Fi 7（36 個月）",
              value: "公屋、居屋、私樓｜HK$98",
              href: "/plans/hkbn-ftth-1000-36m-98",
            },
          ],
        },
      },
      {
        heading: "Estate pages",
        paragraphs: [
          "Public: [Long Ping](/estates/long-ping), [Shui Pin Wai](/estates/shui-pin-wai). HOS: [Fung Ting Court](/estates/fung-ting-court). Private: [YOHO Town](/estates/yoho). Named-estate offers stay off this summary. See [estate filter](/guides/estate-filter).",
        ],
      },
      {
        heading: "Next step",
        paragraphs: [
          "Type the block and street on the home page, or open [public fibre plans](/plans?cat=broadband&housing=public). Tin Shui Wai: [Tin Shui Wai](/guides/tin-shui-wai). Also: [Sha Tin](/guides/sha-tin), [Tseung Kwan O](/guides/tseung-kwan-o). Nearby villages: [village fibre fees](/guides/village).",
          "Nearby Tuen Mun: [Tuen Mun](/guides/tuen-mun). To switch, install the new line first: [switching broadband](/guides/switch-broadband). Use the estate page, not the district name alone.",
          DISCLAIMER_EN,
        ],
      },
    ],
    faq: [
      {
        q: "元朗寬頻月費係咪全區一樣？",
        a: "公屋 1000M 站內有一條有線指定屋苑例子 HK$58／月（48 個月），完整表見 [公屋／居屋 1000M 參考月費](/guides/public-hos-fees)；私樓見 [私樓 1000M 參考月費](/guides/private-1000-fees)。元朗唔係全區一價。天水圍見 [天水圍寬頻](/guides/tin-shui-wai)。頁上數字僅供參考。",
      },
      {
        q: "朗屏邨可唔可以用 YOHO 嗰行價？",
        a: "唔可以。朗屏邨係公屋，YOHO Town 係私樓。公居屋例子見 [公屋／居屋 1000M 參考月費](/guides/public-hos-fees)。",
      },
      {
        q: "元朗村屋用唔用得公屋表？",
        a: "唔得。錦田、八鄉、屏山、洪水橋等村屋係另一套計劃，見 [村屋光纖月費](/guides/village)。",
      },
    ],
    faqEn: [
      {
        q: "Is Yuen Long one broadband fee?",
        a: "One listed public / HOS 1000M example is i-Cable designated-estate HK$58/month for 48 months. Full table: [public / HOS 1000M](/guides/public-hos-fees). Private estates: [private 1000M](/guides/private-1000-fees). Yuen Long is not one fee. Tin Shui Wai has its own page. Figures here are for reference only.",
      },
      {
        q: "Can Long Ping use a YOHO row?",
        a: "No. Long Ping is public housing. See [public / HOS 1000M](/guides/public-hos-fees).",
      },
      {
        q: "Can a Yuen Long village house use the public table?",
        a: "No. Kam Tin, Pat Heung, Ping Shan and Hung Shui Kiu use a separate set. See [village fibre fees](/guides/village).",
      },
    ],
  },
  {
    slug: "mobile-broadband-bundle",
    minutes: 7,
    category: "mobile",
    seoTitle: "手機加寬頻組合點計｜免月費同合約期｜齊Quote",
    h1: "手機 + 寬頻組合優惠點計最抵",
    description:
      "手機加寬頻組合要分開計兩條合約、免月費同回贈，再先比較一齊申請同分開申請。唔好只睇一句優惠。條款以電訊商確認為準。兩條完約日都寫低，再決定。",
    title: "手機 + 寬頻組合優惠點計最抵",
    excerpt: "組合唔好只睇一句「一齊申請有優惠」。分開計手機同寬頻嘅月數、免月費同回贈。",
    titleEn: "How to add up a mobile and broadband bundle",
    excerptEn: "A bundle is two contracts. Count free months, rebates and the length of each one before you compare it with applying separately.",
    descriptionEn:
      "A mobile plus broadband bundle is two contracts. Count free months and rebates, then compare together with separately. The carrier confirms the terms.",
    h1En: "How to add up a mobile and broadband bundle",
    published: "2026-10-21",
    modified: "2026-10-21",
    related: ["mobile", "fiber", "broadband-total-cost", "contract-fees", "port-in", "broadband-renewal"],
    plans: [
      { href: "/plans?cat=mobile", label: "去手機格價" },
      { href: "/plans?cat=broadband", label: "去光纖格價" },
    ],
    estates: [{ href: "/estates", label: "屋苑目錄" }],
    body: [
      {
        heading: "組合係兩條合約，唔係一個月費",
        paragraphs: [
          "「手機 + 寬頻」多數仍然係兩份合約：一份手機、一份家居寬頻。優惠可以係免幾個月、回贈、或者只要同一個名申請。標示月費加埋，唔等於你實際俾嘅數。",
          "計法同單一線一樣，見 [寬頻合約總成本點計](/guides/broadband-total-cost)。分別係你要計兩次，再加總。月費以外仲有安裝費、預繳、行政費，見 [月費以外](/guides/contract-fees)。",
        ],
      },
      {
        heading: "免月費同回贈點先計得準",
        paragraphs: [
          "先分開寫：手機合約幾多個月、免幾多個月、有冇回贈；寬頻合約幾多個月、免幾多個月、有冇回贈或者預繳。免月費只適用其中一條，就唔好當兩條都平咗。",
          "回贈如果要分期、要預繳、或者要維持兩條線先至有，都要問清楚先至減。頁上列出嘅月費係參考，唔係你張組合單。",
        ],
      },
      {
        heading: "一齊申請，定分開申請",
        paragraphs: [
          "一齊申請有時有額外回贈或者免月費，分開申請有時手機同寬頻各自嘅新客條件更適合你。兩邊都要計完總支出先比較，唔好只睇多咗一句優惠。",
          "手機轉台見 [攜號轉台](/guides/port-in)。寬頻唔能夠攜號，新線裝好先停舊線，見 [轉台寬頻](/guides/switch-broadband)。如果就嚟完約，一併睇 [寬頻續約](/guides/broadband-renewal)。",
          "學生身份先至有嘅優惠，唔好當普通組合，見 [學生計劃](/guides/student-plans)。家居線夠唔夠用，見 [1000M 夠唔夠](/guides/is-1000m-enough)。兩條完約日唔同，就分開寫低再加總。",
        ],
      },
      {
        heading: "合約期長短唔同",
        paragraphs: [
          "手機 24 個月、寬頻 36 個月，係常見情況。唔好用較短嗰條嘅平均月費，當成兩條線之後都係嗰個價。短約完咗，手機可能要續約或者轉台，寬頻仍然綁住。",
          "問：其中一條提早停，另一條嘅組合優惠會唔會收回。點計、可唔可以提早終止，要以你簽嘅合約同電訊商確認為準；呢頁只幫你對住合約原文，問清未完約期、終止費同優惠補回。",
        ],
        table: {
          caption: "組合對一次",
          headers: ["事項", "點計"],
          rows: [
            {
              label: "兩條月費",
              value: "手機同寬頻分開寫低，再加總。",
              href: "/guides/broadband-total-cost",
            },
            {
              label: "免月費／回贈",
              value: "睇清適用邊一條，唔好兩邊都減。",
              href: "/guides/broadband-total-cost",
            },
            {
              label: "合約期",
              value: "長短唔同就分開計，唔好拉勻當一個價。",
              href: "/guides/contract-fees",
            },
            {
              label: "分開申請",
              value: "計完先同組合比，唔好只睇多咗一句優惠。",
              href: "/plans?cat=mobile",
            },
          ],
        },
      },
      {
        heading: "下一步",
        paragraphs: [
          "開 [手機格價](/plans?cat=mobile) 同 [光纖格價](/plans?cat=broadband)，再 WhatsApp 問組合係咪兩份合約、免月費適用邊條、完約日係咪同一日。",
          DISCLAIMER,
        ],
      },
    ],
    bodyEn: [
      {
        heading: "A bundle is two contracts, not one fee",
        paragraphs: [
          "Mobile plus broadband is usually still two contracts. The offer may be free months, a rebate, or a discount only if both are in the same name. Adding the sticker fees is not what you pay.",
          "The method is the same as one line, twice. See [broadband total cost](/guides/broadband-total-cost) and [install, prepay, contract](/guides/contract-fees).",
        ],
      },
      {
        heading: "Free months and rebates",
        paragraphs: [
          "Write the mobile term, free months and rebate on one line, and the broadband term on another. If a free month applies to only one service, do not subtract it twice.",
          "Ask whether a rebate is paid in stages, needs a prepayment, or disappears if you drop one line. Listed fees are a reference, not your bundle bill.",
        ],
      },
      {
        heading: "Together or separately",
        paragraphs: [
          "Applying together can add a rebate. Applying separately can suit the new-customer terms of each service. Compare the totals, not the extra slogan.",
          "Mobile porting: [port-in](/guides/port-in). Broadband cannot port a number. See [switching broadband](/guides/switch-broadband) and, near the end of a term, [renewing broadband](/guides/broadband-renewal).",
          "A student-only offer is not an ordinary bundle. See [student plans](/guides/student-plans). Whether the home line is enough: [is 1000M enough](/guides/is-1000m-enough). If the two end dates differ, write them separately before you add the totals.",
        ],
      },
      {
        heading: "Mismatched contract lengths",
        paragraphs: [
          "A 24-month mobile plan beside a 36-month fibre plan is common. Do not treat the shorter average as the price of both lines after that. When the short term ends, the mobile plan may renew while fibre is still tied.",
          "Ask whether stopping one line claws back the bundle offer. This page does not explain how to exit a contract.",
        ],
        table: {
          caption: "Bundle checklist",
          headers: ["Item", "How to count"],
          rows: [
            {
              label: "Two fees",
              value: "Write mobile and broadband separately, then add them.",
              href: "/guides/broadband-total-cost",
            },
            {
              label: "Free months / rebate",
              value: "See which line they apply to. Do not subtract twice.",
              href: "/guides/broadband-total-cost",
            },
            {
              label: "Term length",
              value: "Different lengths stay separate. Do not blend them into one price.",
              href: "/guides/contract-fees",
            },
            {
              label: "Separate applications",
              value: "Compare the totals with the bundle, not the slogan.",
              href: "/plans?cat=mobile",
            },
          ],
        },
      },
      {
        heading: "Next step",
        paragraphs: [
          "Open [mobile plans](/plans?cat=mobile) and [fibre plans](/plans?cat=broadband), then ask on WhatsApp whether the bundle is two contracts, which line the free months hit, and whether the end dates match.",
          DISCLAIMER_EN,
        ],
      },
    ],
    faq: [
      {
        q: "組合月費係咪兩個標價加埋？",
        a: "唔係。要再計免月費、回贈、預繳同合約期。免月費可能只適用其中一條。見 [寬頻合約總成本點計](/guides/broadband-total-cost)。",
      },
      {
        q: "手機 24 個月、寬頻 36 個月點比？",
        a: "分開計。短約完咗，手機可能要續或者轉，寬頻仍然綁住。唔好拉勻當一個價。",
      },
      {
        q: "分開申請會唔會更平？",
        a: "有機會，亦有機會組合先有回贈。兩邊計完總支出先比較。實際條款以電訊商確認為準。",
      },
    ],
    faqEn: [
      {
        q: "Is the bundle just the two sticker fees added together?",
        a: "No. Count free months, rebates, prepayment and each term. A free month may apply to only one line. See [broadband total cost](/guides/broadband-total-cost).",
      },
      {
        q: "What if mobile is 24 months and broadband is 36?",
        a: "Count them separately. When the shorter term ends, mobile may need a new deal while fibre is still tied. Do not blend them into one price.",
      },
      {
        q: "Can applying separately cost less?",
        a: "Sometimes. Sometimes the bundle rebate wins. Compare the totals. The carrier confirms the terms.",
      },
    ],
  },
  {
    slug: "router-wifi",
    minutes: 7,
    category: "fiber",
    seoTitle: "寬頻路由器點揀｜Wi-Fi 6 同 Wi-Fi 7｜齊Quote",
    h1: "寬頻路由器點揀：Wi-Fi 6／Wi-Fi 7 值唔值得",
    description:
      "寬頻路由器 Wi-Fi 6 對一般家庭多數夠用，Wi-Fi 7 要裝置都支援。包機可能係送出或借用。擺位往往更影響手感。規格以電訊商確認為準。",
    title: "寬頻路由器點揀：Wi-Fi 6／Wi-Fi 7 值唔值得",
    excerpt: "一般家用 Wi-Fi 6 多數夠。人多、打機、部部機都新，先再問 Wi-Fi 7。先問清部機係送定借。",
    titleEn: "Choosing a broadband router: Wi-Fi 6 or Wi-Fi 7",
    excerptEn: "Wi-Fi 6 is enough for many homes. Wi-Fi 7 helps when devices support it. Ask whether the included router is a gift or a loan.",
    descriptionEn:
      "Wi-Fi 6 is enough for many homes. Wi-Fi 7 needs device support. A plan router may be a gift or a loan. Check placement first. The carrier confirms the spec.",
    h1En: "Choosing a broadband router: is Wi-Fi 6 or Wi-Fi 7 worth it?",
    published: "2026-10-21",
    modified: "2026-10-21",
    related: ["fiber", "is-1000m-enough", "1000m-or-2500m", "contract-fees", "broadband-stability", "fiber-vs-5g"],
    plans: [{ href: "/plans?cat=broadband", label: "去光纖格價" }],
    estates: [{ href: "/estates", label: "屋苑目錄" }],
    body: [
      {
        heading: "Wi-Fi 6 同 Wi-Fi 7 差喺邊",
        paragraphs: [
          "Wi-Fi 6 同 Wi-Fi 7 係路由器同裝置之間嘅無線世代，唔係光纖入屋嗰條線嘅速度。線係 1000M，手機唔支援新世代，天花板仍然係部手機。",
          "Wi-Fi 7 通常要路由器同裝置兩邊都支援，先用到較新嘅功能。屋企部部機都舊，換一部寫住 Wi-Fi 7 嘅路由器，手感未必跟住標籤走。一般家用幾多先夠，見 [1000M 夠唔夠](/guides/is-1000m-enough)。",
        ],
      },
      {
        heading: "一般家庭夠唔夠",
        paragraphs: [
          "上網、視像會議、一兩路影片，Wi-Fi 6 同放得啱嘅位置，多數已經夠。牆多、單位大、路由器鎖喺櫃入面，先會覺得慢，呢個唔係單靠換世代就一定好。",
          "1000M 同 2500M 點揀，見 [1000M 同 2500M 寬頻點揀](/guides/1000m-or-2500m)。速度手感亦受覆蓋同樓內線路影響，見 [邊間比較穩](/guides/broadband-stability)。",
        ],
      },
      {
        heading: "打機同屋企人多",
        paragraphs: [
          "打機在意延遲多過峰值下載。可以拉線去機，通常穩過全程靠 Wi-Fi。人多、同時上傳大檔，先再問多頻段、多天線，或者 Wi-Fi 7 係咪有用。",
          "5G 家居路由器跟流動訊號，擺位同光纖路由器唔同，見 [5G家居定光纖](/guides/fiber-vs-5g)。",
        ],
        table: {
          caption: "路由器點睇",
          headers: ["情況", "點揀"],
          rows: [
            {
              label: "一般家用",
              value: "Wi-Fi 6 加啱嘅擺位，多數夠。",
              href: "/guides/is-1000m-enough",
            },
            {
              label: "部部機都新、人多",
              value: "先問裝置支唔支援 Wi-Fi 7，再決定使唔使換。",
              href: "/guides/1000m-or-2500m",
            },
            {
              label: "打機",
              value: "延遲優先。可以就用線，唔好只追標籤。",
              href: "/guides/broadband-stability",
            },
          ],
        },
      },
      {
        heading: "計劃包機，定自己買",
        paragraphs: [
          "合約寫「送路由器」同「包路由器」唔同。送出通常係你嘅；包用或者借用，合約完可能要還，遺失要另計。自己買一部，可以留低，但電訊商借出嗰部仍然要按合約歸還。",
          "簽約前問型號、壞機點換、可唔可以換自己嘅機。見 [月費以外](/guides/contract-fees)。",
        ],
      },
      {
        heading: "擺位",
        paragraphs: [
          "放喺常用區域中間、少少高、避開金屬櫃、厚牆同微波爐。光纖入咗屋，擺位往往比再上一檔月費更明顯。",
          "停約要還機定可以留，見 [提早終止](/guides/early-termination)。搬屋部機帶唔帶走，見 [搬屋寬頻](/guides/move-broadband)。自己買嘅機同電訊商借出嗰部，要分開問。",
          DISCLAIMER,
        ],
      },
    ],
    bodyEn: [
      {
        heading: "What Wi-Fi 6 and Wi-Fi 7 actually change",
        paragraphs: [
          "Wi-Fi 6 and Wi-Fi 7 are the link between the router and your devices, not the fibre speed into the flat. A 1000M line still meets the phone’s own limit.",
          "Wi-Fi 7 usually needs both the router and the device. Older phones may not feel the badge. See [is 1000M enough](/guides/is-1000m-enough).",
        ],
      },
      {
        heading: "Enough for a typical home?",
        paragraphs: [
          "Browsing, calls and one or two video streams are often fine on Wi-Fi 6 if the router is placed well. Thick walls and a router in a cupboard feel slow for reasons a newer badge does not automatically fix.",
          "Speed tiers: [1000M or 2500M](/guides/1000m-or-2500m). Stability: [which broadband is more stable](/guides/broadband-stability).",
        ],
      },
      {
        heading: "Gaming and busy homes",
        paragraphs: [
          "Gaming cares more about latency than peak download. A cable to the computer is usually steadier than Wi-Fi all the way. Ask about Wi-Fi 7 when many new devices upload at once.",
          "A 5G home router follows the mobile signal. See [fibre vs 5G home](/guides/fiber-vs-5g).",
        ],
        table: {
          caption: "How to read the router",
          headers: ["Situation", "How to choose"],
          rows: [
            {
              label: "Typical home",
              value: "Wi-Fi 6 and a sensible spot are often enough.",
              href: "/guides/is-1000m-enough",
            },
            {
              label: "New devices, many people",
              value: "Check that devices support Wi-Fi 7 before you pay for it.",
              href: "/guides/1000m-or-2500m",
            },
            {
              label: "Gaming",
              value: "Latency first. Use a cable when you can.",
              href: "/guides/broadband-stability",
            },
          ],
        },
      },
      {
        heading: "Included router or your own",
        paragraphs: [
          "“Gifted router” and “router included” are not the same. A gift is usually yours. An included or loaned unit often goes back at the end. If you buy your own, you may still have to return the carrier’s unit.",
          "Ask the model, how a fault is swapped, and whether your own router is allowed. See [install, prepay, contract](/guides/contract-fees).",
        ],
      },
      {
        heading: "Placement",
        paragraphs: [
          "Put it near the middle of where you actually sit, slightly raised, away from metal cabinets, thick walls and the microwave. Once fibre is in, placement often matters more than the next monthly tier.",
          "Whether you return the unit if you leave early: [early termination](/guides/early-termination). Whether it moves with you: [moving broadband](/guides/move-broadband). A router you bought and a router the carrier loaned are separate questions.",
          DISCLAIMER_EN,
        ],
      },
    ],
    faq: [
      {
        q: "Wi-Fi 7 係咪一定快過 Wi-Fi 6？",
        a: "唔一定。手機同平板都要支援，而且牆同擺位會蓋過標籤。一般家用 Wi-Fi 6 多數夠。實際規格以電訊商確認為準。",
      },
      {
        q: "計劃包嘅路由器係咪我嘅？",
        a: "要睇合約。送出同包用唔同，包用可能到期要還。見 [月費以外](/guides/contract-fees)。",
      },
      {
        q: "打機使唔使換 Wi-Fi 7？",
        a: "延遲同可唔可以拉線更重要。人多、裝置新，先再問使唔使換。見 [邊間比較穩](/guides/broadband-stability)。",
      },
    ],
    faqEn: [
      {
        q: "Is Wi-Fi 7 always faster than Wi-Fi 6?",
        a: "Not always. Phones have to support it, and walls and placement can matter more than the badge. Wi-Fi 6 is enough for many homes. Specs are confirmed by the carrier.",
      },
      {
        q: "Is the included router mine?",
        a: "Read the contract. A gift and a loan are different. A loan is often returned. See [install, prepay, contract](/guides/contract-fees).",
      },
      {
        q: "Do I need Wi-Fi 7 for gaming?",
        a: "Latency and a cable matter more. Ask about a newer router when many new devices share the line. See [which broadband is more stable](/guides/broadband-stability).",
      },
    ],
  },
  {
    slug: "tuen-mun",
    minutes: 7,
    category: "fiber",
    seoTitle: "屯門寬頻比較｜公屋居屋私樓參考月費｜齊Quote",
    h1: "屯門寬頻點揀：先分樓類再比較月費",
    description:
      "屯門寬頻先分公屋、居屋同私樓，良景邨同黃金海岸唔好用同一張價。用屋苑名對參考月費，再查你個地址。覆蓋同安裝以電訊商確認為準。唔好用元朗價估屯門。",
    title: "屯門寬頻點揀：先分樓類再比較月費",
    excerpt: "屯門唔係一區一價。公屋、居屋、私樓分開睇參考月費，再填地址查核。",
    titleEn: "Tuen Mun broadband: housing type first, then the fee",
    excerptEn: "Tuen Mun is not one district price. Compare public, HOS and private estates separately, then confirm the address.",
    descriptionEn:
      "Tuen Mun broadband splits by public, HOS and private housing. Do not use one district fee. Compare by estate name. Coverage is confirmed by the carrier.",
    h1En: "Tuen Mun broadband: sort housing type before the monthly fee",
    published: "2026-10-21",
    modified: "2026-11-01",
    related: [
      "public-hos-fees",
      "private-1000-fees",
      "yuen-long",
      "tin-shui-wai",
      "sha-tin",
      "tseung-kwan-o",
      "fiber",
      "estate-filter",
      "home-broadband-2026",
      "public-vs-hos",
      "village",
    ],
    plans: [
      { href: "/plans?cat=broadband&housing=public", label: "公屋光纖計劃" },
      { href: "/plans?cat=broadband&housing=hos", label: "居屋光纖計劃" },
      { href: "/plans?cat=broadband&housing=private", label: "私樓光纖計劃" },
    ],
    estates: [
      { href: "/estates/leung-king", label: "良景邨" },
      { href: "/estates/shan-king", label: "山景邨" },
      { href: "/estates/siu-hong-court", label: "兆康苑" },
      { href: "/estates/gold-coast", label: "黃金海岸" },
      { href: "/estates", label: "屋苑目錄" },
    ],
    inquiry: { district: "屯門" },
    cta: {
      lead: "填完整屯門地址同座數，用 WhatsApp 查核覆蓋同參考月費。僅供參考，以電訊商確認為準。",
      leadEn: "Send the full Tuen Mun address on WhatsApp to check coverage and a reference fee. For reference only; the carrier confirms.",
      button: "WhatsApp 查核屯門報價",
      buttonEn: "WhatsApp a Tuen Mun quote",
      waText: salesQuoteMessage({ serviceType: "光纖寬頻", address: "屯門", source: "filter" }),
      waTextEn: salesQuoteMessage({ serviceType: "光纖寬頻", address: "屯門", source: "filter" }),
    },
    body: [
      {
        heading: "屯門唔係一區一價",
        paragraphs: [
          "搜「屯門寬頻」見到嘅，多數仍然要先分樓類。良景邨、山景邨、大興邨、安定邨係公屋；兆康苑、兆翠苑係居屋；黃金海岸、瓏門、愛琴灣係私樓。同一條 1000M，三種樓類計劃可以完全唔同。",
          "全港用同一套表：公居屋 1000M 站內有一條有線指定屋苑例子 HK$58／月（48 個月），見 [公屋／居屋 1000M 參考月費](/guides/public-hos-fees)；私樓見 [私樓 1000M 參考月費](/guides/private-1000-fees)；村屋見 [村屋光纖月費](/guides/village)。呢區用全港同一套樓類參考月費，請按你嘅樓類睇對應月費頁。下列月費係**站內列出**例子，**僅供參考**，唔代表你座樓一定有。呢張表**唔係排名**。公屋同居屋點分，見 [公屋同居屋有咩分別](/guides/public-vs-hos)。",
        ],
      },
      {
        heading: "公屋／居屋參考 1000M",
        paragraphs: [
          "良景、山景等公屋，同兆康苑等居屋，用公居屋表，**唔好**用黃金海岸私樓價去估。完整表見 [公屋／居屋 1000M 參考月費](/guides/public-hos-fees)。",
        ],
        table: {
          caption: "站內列出｜僅供參考",
          headers: ["計劃例子", "樓類／參考月費"],
          rows: [
            {
              label: "有線 1000M（48 個月）",
              value: "公屋、居屋、私樓｜HK$58",
              href: "/plans/icable-ftth-1000-48m-58",
            },
            {
              label: "HGC 轉台 1000M（36 個月）",
              value: "公屋、居屋｜HK$75",
              href: "/plans/hgc-ftth-1000-public-36m",
            },
            {
              label: "中國移動香港 1000M（36 個月）",
              value: "公屋、居屋、私樓｜HK$88",
              href: "/plans/cmhk-ftth-2500",
            },
            {
              label: "香港寬頻 1000M 連 Wi-Fi 7（36 個月）",
              value: "公屋、居屋、私樓｜HK$98",
              href: "/plans/hkbn-ftth-1000-36m-98",
            },
          ],
        },
      },
      {
        heading: "黃金海岸等私樓",
        paragraphs: [
          "黃金海岸、瓏門、愛琴灣用私樓表。**唔好**用良景邨公屋價去估。完整表見 [私樓 1000M 參考月費](/guides/private-1000-fees)。",
        ],
        table: {
          caption: "站內列出｜僅供參考",
          headers: ["計劃例子", "樓類／參考月費"],
          rows: [
            {
              label: "中國移動香港 1000M（36 個月）",
              value: "公屋、居屋、私樓｜HK$88",
              href: "/plans/cmhk-ftth-2500",
            },
            {
              label: "有線私人樓宇 1000M（36 個月）",
              value: "私樓｜HK$88",
              href: "/plans/icable-ftth-1000-private-36m",
            },
            {
              label: "HGC 私人樓宇 1000M（39 個月）",
              value: "私樓｜HK$89",
              href: "/plans/hgc-ftth-1000-private-39m",
            },
            {
              label: "香港寬頻 1000M 連 Wi-Fi 7（36 個月）",
              value: "公屋、居屋、私樓｜HK$98",
              href: "/plans/hkbn-ftth-1000-36m-98",
            },
          ],
        },
      },
      {
        heading: "常見屋苑入口",
        paragraphs: [
          "公屋：[良景邨](/estates/leung-king)、[山景邨](/estates/shan-king)、[大興邨](/estates/tai-hing)、[安定邨](/estates/on-ting)。居屋：[兆康苑](/estates/siu-hong-court)、[兆翠苑](/estates/siu-chui-court)。私樓：[黃金海岸](/estates/gold-coast)、[瓏門](/estates/century-gateway)、[愛琴灣](/estates/aegean-coast)。",
          "屋苑頁列出適用樓類計劃。指定屋苑計劃只會喺搜該屋苑時出現，**唔入**上面摘要表。點用屋苑名見 [齊Quote 點用屋苑篩](/guides/estate-filter)。全部見 [屋苑目錄](/estates)。",
        ],
      },
      {
        heading: "下一步",
        paragraphs: [
          "返首頁輸入座數同街道，或者開 [公屋光纖格價](/plans?cat=broadband&housing=public)。附近地區：[元朗寬頻](/guides/yuen-long)、[天水圍寬頻](/guides/tin-shui-wai)。其他：[沙田寬頻](/guides/sha-tin)、[將軍澳寬頻](/guides/tseung-kwan-o)。龍鼓灘、青山村等村屋見 [村屋光纖月費](/guides/village)。六大電訊 1000M 表見 [2026 家居寬頻 1000M](/guides/home-broadband-2026)。",
          "就嚟搬家先問搬遷定終止，見 [搬屋寬頻](/guides/move-broadband)。轉台要先裝後停，見 [轉台寬頻](/guides/switch-broadband)。用屋苑名，唔好只搜「屯門」。",
          DISCLAIMER,
        ],
      },
    ],
    bodyEn: [
      {
        heading: "Not one district price",
        paragraphs: [
          "Tuen Mun searches still start with housing type. Leung King and Shan King are public; Siu Hong Court is HOS; Gold Coast and Century Gateway are private. The same 1000M line can be a different plan in each.",
          "Use the same Hong Kong tables: one listed public / HOS 1000M example is i-Cable designated-estate HK$58/month for 48 months ([public / HOS 1000M](/guides/public-hos-fees)); private estates ([private 1000M](/guides/private-1000-fees)); villages ([village fibre fees](/guides/village)). This page does not copy a second price list. Fees below are **listed on this site**, **for reference only**. This table is **not a ranking**. Public vs HOS: [public vs HOS](/guides/public-vs-hos).",
        ],
      },
      {
        heading: "Public / HOS 1000M examples",
        paragraphs: [
          "Use the public / HOS table for Leung King and Siu Hong Court. Do **not** guess from a Gold Coast private-estate row. Full table: [public / HOS 1000M](/guides/public-hos-fees).",
        ],
        table: {
          caption: "Listed on this site, for reference only",
          headers: ["Example", "Housing / reference fee"],
          rows: [
            {
              label: "有線 1000M（48 個月）",
              value: "公屋、居屋、私樓｜HK$58",
              href: "/plans/icable-ftth-1000-48m-58",
            },
            {
              label: "HGC 轉台 1000M（36 個月）",
              value: "公屋、居屋｜HK$75",
              href: "/plans/hgc-ftth-1000-public-36m",
            },
            {
              label: "中國移動香港 1000M（36 個月）",
              value: "公屋、居屋、私樓｜HK$88",
              href: "/plans/cmhk-ftth-2500",
            },
            {
              label: "香港寬頻 1000M 連 Wi-Fi 7（36 個月）",
              value: "公屋、居屋、私樓｜HK$98",
              href: "/plans/hkbn-ftth-1000-36m-98",
            },
          ],
        },
      },
      {
        heading: "Gold Coast and other private estates",
        paragraphs: [
          "Use the private-estate table. Do **not** guess a Gold Coast fee from Leung King. Full table: [private-estate 1000M](/guides/private-1000-fees).",
        ],
        table: {
          caption: "Listed on this site, for reference only",
          headers: ["Example", "Housing / reference fee"],
          rows: [
            {
              label: "中國移動香港 1000M（36 個月）",
              value: "公屋、居屋、私樓｜HK$88",
              href: "/plans/cmhk-ftth-2500",
            },
            {
              label: "有線私人樓宇 1000M（36 個月）",
              value: "私樓｜HK$88",
              href: "/plans/icable-ftth-1000-private-36m",
            },
            {
              label: "HGC 私人樓宇 1000M（39 個月）",
              value: "私樓｜HK$89",
              href: "/plans/hgc-ftth-1000-private-39m",
            },
            {
              label: "香港寬頻 1000M 連 Wi-Fi 7（36 個月）",
              value: "公屋、居屋、私樓｜HK$98",
              href: "/plans/hkbn-ftth-1000-36m-98",
            },
          ],
        },
      },
      {
        heading: "Estate pages",
        paragraphs: [
          "Public: [Leung King](/estates/leung-king), [Shan King](/estates/shan-king). HOS: [Siu Hong Court](/estates/siu-hong-court). Private: [Gold Coast](/estates/gold-coast). Named-estate offers stay off this summary. See [estate filter](/guides/estate-filter).",
        ],
      },
      {
        heading: "Next step",
        paragraphs: [
          "Type the block and street on the home page, or open [public fibre plans](/plans?cat=broadband&housing=public). Nearby: [Yuen Long](/guides/yuen-long), [Tin Shui Wai](/guides/tin-shui-wai). Also: [Sha Tin](/guides/sha-tin), [Tseung Kwan O](/guides/tseung-kwan-o). Nearby villages: [village fibre fees](/guides/village).",
          "If you are about to move, see [moving broadband](/guides/move-broadband). To switch, install first: [switching broadband](/guides/switch-broadband). Search the estate name, not only “Tuen Mun”.",
          DISCLAIMER_EN,
        ],
      },
    ],
    faq: [
      {
        q: "屯門寬頻月費係咪全區一樣？",
        a: "公屋 1000M 站內有一條有線指定屋苑例子 HK$58／月（48 個月），完整表見 [公屋／居屋 1000M 參考月費](/guides/public-hos-fees)；私樓見 [私樓 1000M 參考月費](/guides/private-1000-fees)。屯門唔係全區一價，公屋、居屋、私樓分開報。頁上數字僅供參考。",
      },
      {
        q: "良景邨可唔可以用黃金海岸嗰行價？",
        a: "唔可以。良景邨係公屋，黃金海岸係私樓。公居屋例子見 [公屋／居屋 1000M 參考月費](/guides/public-hos-fees)。",
      },
      {
        q: "屯門村屋用唔用得公屋表？",
        a: "唔得。龍鼓灘、青山村等村屋係另一套計劃，見 [村屋光纖月費](/guides/village)。",
      },
    ],
    faqEn: [
      {
        q: "Is Tuen Mun one broadband fee?",
        a: "One listed public / HOS 1000M example is i-Cable designated-estate HK$58/month for 48 months. Full table: [public / HOS 1000M](/guides/public-hos-fees). Private estates: [private 1000M](/guides/private-1000-fees). Tuen Mun is not one fee. Figures here are for reference only.",
      },
      {
        q: "Can Leung King use a Gold Coast row?",
        a: "No. Leung King is public housing. See [public / HOS 1000M](/guides/public-hos-fees).",
      },
      {
        q: "Can a Tuen Mun village house use the public table?",
        a: "No. Places such as Lung Kwu Tan use a separate set. See [village fibre fees](/guides/village).",
      },
    ],
  },
  {
    slug: "student-plans",
    minutes: 7,
    category: "mobile",
    seoTitle: "學生寬頻同手機計劃點揀｜資格同用量｜齊Quote",
    h1: "學生寬頻同手機計劃點揀最抵",
    description:
      "學生寬頻同手機計劃要電訊商核實學生身份，優惠先用得。先睇本地數據夠唔夠，再決定分開定一齊計。資格同月費以電訊商確認為準。畢業之後點算都要問。",
    title: "學生寬頻同手機計劃點揀最抵",
    excerpt: "學生優惠要先核實身份。本地數據、分開定組合、合約期，三樣計完先好簽約。",
    titleEn: "Student broadband and mobile plans",
    excerptEn: "Student offers usually need proof of status. Count local data, whether to bundle, and the contract length before you sign.",
    descriptionEn:
      "Student plans need the carrier to confirm student status before the offer applies. Check local data, then compare a bundle. The carrier confirms eligibility.",
    h1En: "Student broadband and mobile plans: how to choose",
    published: "2026-10-21",
    modified: "2026-10-21",
    related: ["mobile", "port-in", "gba-mobile", "contract-fees", "broadband-total-cost", "fiber", "mobile-broadband-bundle"],
    plans: [
      { href: "/plans?cat=mobile", label: "去手機格價" },
      { href: "/plans?cat=broadband", label: "去光纖格價" },
    ],
    estates: [
      { href: "/estates", label: "屋苑目錄" },
      { href: "/guides/mobile", label: "手機月費攻略" },
    ],
    body: [
      {
        heading: "學生身份要電訊商核實",
        paragraphs: [
          "市面上有時會見到學生手機或者學生寬頻，條件通常係在學證明、學生證，或者某個年齡。呢頁唔列出邊間有、優惠幾多。有定冇、你合唔合格，申請時先由電訊商確認。",
          "未核實之前，唔好當自己一定用得學生價。普通計劃同學生計劃要並排睇，見 [手機月費點揀](/guides/mobile)。",
        ],
      },
      {
        heading: "先睇數據夠唔夠",
        paragraphs: [
          "上課、短片、熱點開電腦，本地數據先決。漫遊或者大灣區係額外一層，額度好多時同本地分開計，見 [大灣區手機計劃](/guides/gba-mobile)。",
          "宿舍或者屋企要另開一條寬頻，就唔好將手機用量當成屋企 Wi-Fi。家居線見 [光纖寬頻](/guides/fiber)。",
        ],
      },
      {
        heading: "分開申請定一齊計",
        paragraphs: [
          "學生優惠有時只覆蓋手機，寬頻仍然係普通家居計劃；有時兩條一齊先有回贈。分開寫低每條嘅月費、免月費同合約期，再同分開申請比較。計法見 [手機加寬頻組合](/guides/mobile-broadband-bundle) 同 [寬頻合約總成本點計](/guides/broadband-total-cost)。",
          "轉手機號碼見 [攜號轉台](/guides/port-in)。唔好為咗學生優惠提早取消未完嘅舊約。",
        ],
        table: {
          caption: "學生計劃對一次",
          headers: ["事項", "問咩"],
          rows: [
            {
              label: "資格",
              value: "要咩證明、讀到幾時、畢業之後點算。",
              href: "/guides/mobile",
            },
            {
              label: "本地數據",
              value: "夠唔夠課堂同熱點，漫遊係咪另計。",
              href: "/guides/gba-mobile",
            },
            {
              label: "組合",
              value: "優惠係咪只覆蓋手機，寬頻使唔使另計。",
              href: "/guides/mobile-broadband-bundle",
            },
            {
              label: "預算",
              value: "合約期、免月費、預繳，唔好只睇首月。",
              href: "/guides/broadband-total-cost",
            },
          ],
        },
      },
      {
        heading: "預算",
        paragraphs: [
          "首月平，唔代表合約期內平。問免月費有幾多、完約之後恢復咩價、行政費同預繳。見 [月費以外](/guides/contract-fees)。",
          "宿舍或者租住如果人多，家居線夠唔夠見 [1000M 夠唔夠](/guides/is-1000m-enough)。學期中搬屋，舊約點處理見 [搬屋寬頻](/guides/move-broadband)。畢業之後學生條件仲用唔用得，簽約前問。",
          "頁上月費係市場參考，唔係學生專屬價。合資格先至有嘅條件，以電訊商確認為準。",
          DISCLAIMER,
        ],
      },
    ],
    bodyEn: [
      {
        heading: "The carrier confirms student status",
        paragraphs: [
          "A student mobile or broadband offer usually needs proof of study, a student card, or an age rule. This page does not list who has one or what it costs. The carrier confirms whether you qualify.",
          "Until that check, do not assume the student price applies. Compare it with a regular plan. See [mobile plans](/guides/mobile).",
        ],
      },
      {
        heading: "Data first",
        paragraphs: [
          "Classes, video and a laptop hotspot use local data first. Roaming or Greater Bay Area quota is often a separate pot. See [GBA mobile](/guides/gba-mobile).",
          "A home or dorm line is not the same as the phone’s data. See [fibre](/guides/fiber).",
        ],
      },
      {
        heading: "Separate or together",
        paragraphs: [
          "A student offer may cover only the phone, while broadband stays a normal home plan. Sometimes the rebate needs both. Write each fee, free months and term, then compare with applying separately. See [mobile and broadband bundles](/guides/mobile-broadband-bundle) and [broadband total cost](/guides/broadband-total-cost).",
          "Changing number: [port-in](/guides/port-in). Do not cancel an unfinished contract early just to chase a student offer.",
        ],
        table: {
          caption: "Student-plan checklist",
          headers: ["Item", "Ask"],
          rows: [
            {
              label: "Eligibility",
              value: "What proof, until when, and what happens after you graduate.",
              href: "/guides/mobile",
            },
            {
              label: "Local data",
              value: "Enough for class and a hotspot, and whether roaming is separate.",
              href: "/guides/gba-mobile",
            },
            {
              label: "Bundle",
              value: "Whether the offer is phone-only and broadband is extra.",
              href: "/guides/mobile-broadband-bundle",
            },
            {
              label: "Budget",
              value: "Term, free months and prepayment, not just the first month.",
              href: "/guides/broadband-total-cost",
            },
          ],
        },
      },
      {
        heading: "Budget",
        paragraphs: [
          "A cheap first month is not the cost over the term. Ask how many months are free, the price after that, and any admin or prepay fee. See [install, prepay, contract](/guides/contract-fees).",
          "A busy dorm: [is 1000M enough](/guides/is-1000m-enough). Moving mid-term: [moving broadband](/guides/move-broadband). Ask whether the student condition still applies after you graduate.",
          "Fees on this site are a market reference, not a student price. Eligibility is confirmed by the carrier.",
          DISCLAIMER_EN,
        ],
      },
    ],
    faq: [
      {
        q: "有學生證係咪一定有學生價？",
        a: "唔一定。電訊商先確認你合唔合格、證明要咩、讀到幾時。未確認之前，當普通計劃一齊比較。",
      },
      {
        q: "學生優惠包唔包屋企寬頻？",
        a: "有時只包手機。寬頻要另計月費、免月費同合約期。見 [手機加寬頻組合](/guides/mobile-broadband-bundle)。",
      },
      {
        q: "點樣先唔會估錯預算？",
        a: "計合約期、免月費、回贈同預繳，唔好只睇首月。見 [寬頻合約總成本點計](/guides/broadband-total-cost)。實際以電訊商確認為準。",
      },
    ],
    faqEn: [
      {
        q: "Does a student card guarantee a student price?",
        a: "No. The carrier confirms whether you qualify, what proof they need, and until when. Until then, compare a regular plan as well.",
      },
      {
        q: "Does a student offer include home broadband?",
        a: "Sometimes it is the phone only. Broadband still has its own fee, free months and term. See [mobile and broadband bundles](/guides/mobile-broadband-bundle).",
      },
      {
        q: "How do I budget it?",
        a: "Count the term, free months, rebates and prepayment, not just the first month. See [broadband total cost](/guides/broadband-total-cost). The carrier confirms the figures.",
      },
    ],
  },
  {
    slug: "elderly-broadband",
    minutes: 7,
    category: "fiber",
    seoTitle: "長者寬頻優惠點睇｜資格同月費｜齊Quote",
    h1: "長者寬頻優惠有邊間？月費幾多",
    description:
      "長者寬頻優惠唔係全港一個價，要核實年齡或者身份先至有。呢頁唔報邊間幾多。先問好不好用同穩唔穩。資格同月費以電訊商確認為準。設定簡唔簡單都問。",
    title: "長者寬頻優惠有邊間？月費幾多",
    excerpt: "冇一張全港長者價。先核實資格，再同普通計劃比較月費、穩定性同好唔好用。",
    titleEn: "Senior broadband offers: eligibility and the monthly fee",
    excerptEn: "There is no single senior price for the whole city. Confirm eligibility, then compare the fee, stability and how simple the service is.",
    descriptionEn:
      "A senior broadband offer is not one fee and usually needs an age check. This page quotes no price. Ask if it is simple to use. The carrier confirms it.",
    h1En: "Senior broadband offers: what they look like and what to confirm",
    published: "2026-10-21",
    modified: "2026-10-21",
    related: ["fiber", "is-1000m-enough", "contract-fees", "broadband-total-cost", "estate-filter", "fiber-vs-5g", "home5g"],
    plans: [{ href: "/plans?cat=broadband", label: "去光纖格價" }],
    estates: [{ href: "/estates", label: "屋苑目錄" }],
    body: [
      {
        heading: "呢頁唔報一個全港長者價",
        paragraphs: [
          "「長者寬頻幾多」要睇邊個地址、邊種樓、以及電訊商認唔認定你符合長者條件。齊Quote 呢頁**唔列出**邊間有長者價、月費係幾多。站內其他頁嘅月費係一般參考計劃，唔等於長者優惠。",
          "想對一般參考月費，用屋苑篩分樓類，見 [齊Quote 點用屋苑篩](/guides/estate-filter) 同 [光纖寬頻](/guides/fiber)。",
        ],
      },
      {
        heading: "常見係點樣嘅優惠",
        paragraphs: [
          "常見形式係：要出示年齡或者身份證明，先至用另一個月費；或者計劃功能較少、合約寫法較簡單；又或者同普通家居計劃差在免月費、合約期。每一間嘅門檻都唔同，唔好用街坊嘅例子套落自己。",
          "問清楚：幾多歲先算、要咩文件、優惠維持幾耐、完約之後恢復邊個價。計平均月費見 [寬頻合約總成本點計](/guides/broadband-total-cost)。",
        ],
      },
      {
        heading: "簡單、穩，先至好用",
        paragraphs: [
          "長者用嚟打電話、視像見家人、睇新聞，穩定同好上手通常比峰值速度重要。一般家用 1000M 多數夠，見 [1000M 夠唔夠](/guides/is-1000m-enough)。",
          "路由器放喺常用嘅廳，少啲功能、大個按鈕，往往好過一部設定繁複嘅機。光纖入到屋，通常穩過靠流動訊號；拉唔到先再問 5G 家居，見 [5G家居定光纖](/guides/fiber-vs-5g) 同 [5G 家居](/guides/home5g)。",
          "擺位同部機係送定借，見 [寬頻路由器點揀](/guides/router-wifi)。打機或者視像不穩，先睇延遲而唔係再高一檔，見 [寬頻穩定](/guides/broadband-stability)。問邊個可以幫手重設密碼。",
        ],
        table: {
          caption: "長者優惠對一次",
          headers: ["事項", "問咩"],
          rows: [
            {
              label: "資格",
              value: "年齡、文件、優惠維持幾耐。",
              href: "/guides/contract-fees",
            },
            {
              label: "月費",
              value: "同普通計劃並排，唔好只聽口頭一個數。",
              href: "/guides/broadband-total-cost",
            },
            {
              label: "好唔好用",
              value: "設定簡唔簡單、壞機點換。",
              href: "/guides/is-1000m-enough",
            },
            {
              label: "穩唔穩",
              value: "光纖入唔入到，定要靠 5G 家居。",
              href: "/guides/fiber-vs-5g",
            },
          ],
        },
      },
      {
        heading: "同普通計劃比較",
        paragraphs: [
          "長者價如果合約更長、免月費更少、或者路由器要還，總支出可以同普通計劃差不多。兩邊都計完合約期先比較。見 [月費以外](/guides/contract-fees)。",
          "未確認資格之前，當普通參考計劃睇。確認咗先用長者條件。",
          DISCLAIMER,
        ],
      },
    ],
    bodyEn: [
      {
        heading: "This page does not quote one senior fee",
        paragraphs: [
          "“How much is senior broadband?” depends on the address, the housing type, and whether the carrier accepts the senior status. This page **does not list** which carrier has a senior price or what it is. Other fees on the site are ordinary reference plans, not a senior offer.",
          "For ordinary reference fees, filter by housing type. See [estate filter](/guides/estate-filter) and [fibre](/guides/fiber).",
        ],
      },
      {
        heading: "What these offers usually look like",
        paragraphs: [
          "Common forms: proof of age or identity before a different monthly fee; a simpler plan; or a different free-month or contract length from the regular home plan. The threshold differs. Do not reuse a neighbour’s example.",
          "Ask the age rule, the documents, how long the offer lasts, and the price after the term. See [broadband total cost](/guides/broadband-total-cost).",
        ],
      },
      {
        heading: "Simple and stable comes first",
        paragraphs: [
          "Calls, family video and news need stability and a simple setup more than peak speed. 1000M is enough for many homes. See [is 1000M enough](/guides/is-1000m-enough).",
          "Keep the router in the living room. Fibre, where it can be installed, is usually steadier than a mobile signal. If it cannot, ask about 5G home. See [fibre vs 5G home](/guides/fiber-vs-5g) and [5G home](/guides/home5g).",
          "Placement, and whether the router is a gift or a loan: [choosing a router](/guides/router-wifi). If video calls feel unstable, look at latency before the next speed tier: [broadband stability](/guides/broadband-stability). Ask who can reset the password.",
        ],
        table: {
          caption: "Senior-offer checklist",
          headers: ["Item", "Ask"],
          rows: [
            {
              label: "Eligibility",
              value: "Age, documents, and how long the offer lasts.",
              href: "/guides/contract-fees",
            },
            {
              label: "Monthly fee",
              value: "Compare it with a regular plan. Do not rely on one spoken number.",
              href: "/guides/broadband-total-cost",
            },
            {
              label: "Ease of use",
              value: "How simple the setup is, and how a fault is swapped.",
              href: "/guides/is-1000m-enough",
            },
            {
              label: "Stability",
              value: "Whether fibre can be installed, or 5G home is the option.",
              href: "/guides/fiber-vs-5g",
            },
          ],
        },
      },
      {
        heading: "Compare with a regular plan",
        paragraphs: [
          "A senior price with a longer term, fewer free months, or a router that must be returned can land close to a regular plan. Count both over the term. See [install, prepay, contract](/guides/contract-fees).",
          "Until eligibility is confirmed, read the ordinary reference plans. Use the senior terms only after the carrier accepts them.",
          DISCLAIMER_EN,
        ],
      },
    ],
    faq: [
      {
        q: "長者寬頻月費係幾多？",
        a: "冇一個全港價。要電訊商確認你合唔符合長者條件，同埋該地址用邊個計劃。頁上其他月費係一般參考，唔係長者優惠。",
      },
      {
        q: "邊間有長者優惠？",
        a: "呢頁唔點名、唔報價。申請時問年齡門檻、要咩文件、優惠維持幾耐。以電訊商確認為準。",
      },
      {
        q: "長者使唔使追求高速計劃？",
        a: "打電話、視像、睇新聞，穩定同簡單通常更重要。一般家用見 [1000M 夠唔夠](/guides/is-1000m-enough)。",
      },
    ],
    faqEn: [
      {
        q: "What is the senior broadband fee?",
        a: "There is no single city-wide fee. The carrier confirms senior status and which plan fits the address. Other fees on this site are ordinary references, not a senior offer.",
      },
      {
        q: "Which carrier has a senior offer?",
        a: "This page does not name one or quote a price. Ask the age rule, the documents and how long the offer lasts. The carrier confirms it.",
      },
      {
        q: "Do seniors need the fastest plan?",
        a: "Calls, video and news usually need stability and a simple setup more than peak speed. See [is 1000M enough](/guides/is-1000m-enough).",
      },
    ],
  },
  {
    slug: "kwun-tong",
    minutes: 7,
    category: "fiber",
    seoTitle: "觀塘寬頻比較｜九龍灣公屋私樓參考月費｜齊Quote",
    h1: "觀塘／九龍灣寬頻點揀：先分樓類",
    description:
      "觀塘同九龍灣寬頻先分公屋、居屋同私樓，唔好用一個區價。德福同坪石要分開對。用屋苑名查地址。覆蓋同安裝以電訊商確認為準。九龍灣都係觀塘區，先分樓類。",
    title: "觀塘／九龍灣寬頻點揀：先分樓類",
    excerpt: "觀塘同九龍灣唔係一區一價。公屋、居屋、私樓分開睇參考月費，再填地址查核。",
    titleEn: "Kwun Tong and Kowloon Bay broadband: sort housing type first",
    excerptEn:
      "Kwun Tong and Kowloon Bay are not one district price. Compare public, HOS and private estates separately, then confirm the address.",
    descriptionEn:
      "Kwun Tong and Kowloon Bay broadband splits by housing type, not one district fee. Compare by estate name. Coverage is confirmed by the carrier.",
    h1En: "Kwun Tong and Kowloon Bay broadband: sort housing type first",
    published: "2026-10-21",
    modified: "2026-11-01",
    related: [
      "public-hos-fees",
      "private-1000-fees",
      "public-vs-hos",
      "estate-filter",
      "fiber",
      "home-broadband-2026",
      "sha-tin",
      "tseung-kwan-o",
      "village",
    ],
    plans: [
      { href: "/plans?cat=broadband&housing=public", label: "公屋光纖計劃" },
      { href: "/plans?cat=broadband&housing=hos", label: "居屋光纖計劃" },
      { href: "/plans?cat=broadband&housing=private", label: "私樓光纖計劃" },
    ],
    estates: [
      { href: "/estates/kwun-tong-estate", label: "觀塘邨" },
      { href: "/estates/ping-shek", label: "坪石邨" },
      { href: "/estates/telford-gardens", label: "德福花園" },
      { href: "/estates/laguna-city", label: "麗港城" },
      { href: "/estates", label: "屋苑目錄" },
    ],
    inquiry: { district: "觀塘" },
    cta: {
      lead: "填完整觀塘或九龍灣地址同座數，用 WhatsApp 查核覆蓋同參考月費。僅供參考，以電訊商確認為準。",
      leadEn: "Send the full Kwun Tong or Kowloon Bay address on WhatsApp to check coverage and a reference fee. For reference only; the carrier confirms.",
      button: "WhatsApp 查核觀塘報價",
      buttonEn: "WhatsApp a Kwun Tong quote",
      waText: salesQuoteMessage({ serviceType: "光纖寬頻", address: "觀塘", source: "filter" }),
      waTextEn: salesQuoteMessage({ serviceType: "光纖寬頻", address: "觀塘", source: "filter" }),
    },
    body: [
      {
        heading: "觀塘同九龍灣唔係一區一價",
        paragraphs: [
          "搜「觀塘寬頻」或者「九龍灣寬頻」見到嘅，多數仍然要先分樓類。觀塘邨、坪石邨、啟業邨、牛頭角上邨、順利邨、秀茂坪邨、藍田邨係公屋；康華苑、鯉安苑、順緻苑係居屋；德福花園、淘大花園、麗晶花園、麗港城、匯景花園係私樓。同一條 1000M，三種樓類計劃可以完全唔同。",
          "全港用同一套表：公居屋 1000M 站內有一條有線指定屋苑例子 HK$58／月（48 個月），見 [公屋／居屋 1000M 參考月費](/guides/public-hos-fees)；私樓見 [私樓 1000M 參考月費](/guides/private-1000-fees)；村屋見 [村屋光纖月費](/guides/village)。呢區用全港同一套樓類參考月費，請按你嘅樓類睇對應月費頁。九龍灣喺觀塘區入面，唔係另一張區價。德福花園、麗晶花園、啟業邨、坪石邨都要按自己嘅樓類睇。下列月費係**站內列出**例子，**僅供參考**，唔代表你座樓一定有。呢張表**唔係排名**。公屋同居屋點分，見 [公屋同居屋有咩分別](/guides/public-vs-hos)。",
        ],
      },
      {
        heading: "公屋／居屋參考 1000M",
        paragraphs: [
          "觀塘邨、坪石邨等公屋，同康華苑等居屋，用公居屋表，**唔好**用麗港城或者德福花園嘅私樓價去估。居屋亦唔好用村屋價。完整表見 [公屋／居屋 1000M 參考月費](/guides/public-hos-fees)。",
        ],
        table: {
          caption: "站內列出｜僅供參考",
          headers: ["計劃例子", "樓類／參考月費"],
          rows: [
            {
              label: "有線 1000M（48 個月）",
              value: "公屋、居屋、私樓｜HK$58",
              href: "/plans/icable-ftth-1000-48m-58",
            },
            {
              label: "HGC 轉台 1000M（36 個月）",
              value: "公屋、居屋｜HK$75",
              href: "/plans/hgc-ftth-1000-public-36m",
            },
            {
              label: "中國移動香港 1000M（36 個月）",
              value: "公屋、居屋、私樓｜HK$88",
              href: "/plans/cmhk-ftth-2500",
            },
            {
              label: "香港寬頻 1000M 連 Wi-Fi 7（36 個月）",
              value: "公屋、居屋、私樓｜HK$98",
              href: "/plans/hkbn-ftth-1000-36m-98",
            },
          ],
        },
      },
      {
        heading: "德福、麗港等私樓",
        paragraphs: [
          "德福花園、淘大花園、麗港城同附近私樓用私樓表。**唔好**用觀塘邨公屋價去估。完整表見 [私樓 1000M 參考月費](/guides/private-1000-fees)。",
        ],
        table: {
          caption: "站內列出｜僅供參考",
          headers: ["計劃例子", "樓類／參考月費"],
          rows: [
            {
              label: "中國移動香港 1000M（36 個月）",
              value: "公屋、居屋、私樓｜HK$88",
              href: "/plans/cmhk-ftth-2500",
            },
            {
              label: "有線私人樓宇 1000M（36 個月）",
              value: "私樓｜HK$88",
              href: "/plans/icable-ftth-1000-private-36m",
            },
            {
              label: "HGC 私人樓宇 1000M（39 個月）",
              value: "私樓｜HK$89",
              href: "/plans/hgc-ftth-1000-private-39m",
            },
            {
              label: "香港寬頻 1000M 連 Wi-Fi 7（36 個月）",
              value: "公屋、居屋、私樓｜HK$98",
              href: "/plans/hkbn-ftth-1000-36m-98",
            },
          ],
        },
      },
      {
        heading: "常見屋苑入口",
        paragraphs: [
          "公屋：[觀塘邨](/estates/kwun-tong-estate)、[坪石邨](/estates/ping-shek)、[啟業邨](/estates/kai-yip)、[牛頭角上邨](/estates/upper-ngau-tau-kok)、[牛頭角下邨](/estates/lower-ngau-tau-kok)、[順利邨](/estates/shun-lee)、[秀茂坪邨](/estates/sau-mau-ping)、[藍田邨](/estates/lam-tin-estate)。居屋：[康華苑](/estates/hong-wah-court)、[鯉安苑](/estates/lei-on-court)、[順緻苑](/estates/shun-chi-court)。私樓：[德福花園](/estates/telford-gardens)、[淘大花園](/estates/amoy-gardens)、[麗晶花園](/estates/richland-gardens)、[麗港城](/estates/laguna-city)、[匯景花園](/estates/sceneway-garden)。",
          "屋苑頁列出適用樓類計劃。指定屋苑計劃只會喺搜該屋苑時出現，**唔入**上面摘要表。點用屋苑名見 [齊Quote 點用屋苑篩](/guides/estate-filter)。全部見 [屋苑目錄](/estates)。",
        ],
      },
      {
        heading: "下一步",
        paragraphs: [
          "返首頁輸入座數同街道，或者開 [公屋光纖格價](/plans?cat=broadband&housing=public) 同 [私樓光纖格價](/plans?cat=broadband&housing=private)。茶果嶺、鯉魚門等村屋見 [村屋光纖月費](/guides/village)。其他地區：[沙田寬頻](/guides/sha-tin)、[將軍澳寬頻](/guides/tseung-kwan-o)。六大電訊 1000M 表見 [2026 家居寬頻 1000M](/guides/home-broadband-2026)。",
          "舊樓唐樓入唔入到線，見 [舊樓寬頻](/guides/old-building-broadband)。轉台步驟見 [轉台寬頻](/guides/switch-broadband)。搜「九龍灣」仍然要揀樓類。",
          DISCLAIMER,
        ],
      },
    ],
    bodyEn: [
      {
        heading: "Not one district price",
        paragraphs: [
          "Kwun Tong and Kowloon Bay searches still start with housing type. Kwun Tong Estate, Ping Shek and Kai Yip are public; Hong Wah Court is HOS; Telford Gardens and Laguna City are private. The same 1000M line can be a different plan in each.",
          "Use the same Hong Kong tables: one listed public / HOS 1000M example is i-Cable designated-estate HK$58/month for 48 months ([public / HOS 1000M](/guides/public-hos-fees)); private estates ([private 1000M](/guides/private-1000-fees)); villages ([village fibre fees](/guides/village)). This page does not copy a second price list. Kowloon Bay sits inside Kwun Tong district. It is not a second price list. Fees below are **listed on this site**, **for reference only**. This table is **not a ranking**. Public vs HOS: [public vs HOS](/guides/public-vs-hos).",
        ],
      },
      {
        heading: "Public / HOS 1000M examples",
        paragraphs: [
          "Use the public / HOS table for Kwun Tong Estate and Hong Wah Court. Do **not** guess from a Laguna City or Telford Gardens private-estate row. Full table: [public / HOS 1000M](/guides/public-hos-fees).",
        ],
        table: {
          caption: "Listed on this site, for reference only",
          headers: ["Example", "Housing / reference fee"],
          rows: [
            {
              label: "有線 1000M（48 個月）",
              value: "公屋、居屋、私樓｜HK$58",
              href: "/plans/icable-ftth-1000-48m-58",
            },
            {
              label: "HGC 轉台 1000M（36 個月）",
              value: "公屋、居屋｜HK$75",
              href: "/plans/hgc-ftth-1000-public-36m",
            },
            {
              label: "中國移動香港 1000M（36 個月）",
              value: "公屋、居屋、私樓｜HK$88",
              href: "/plans/cmhk-ftth-2500",
            },
            {
              label: "香港寬頻 1000M 連 Wi-Fi 7（36 個月）",
              value: "公屋、居屋、私樓｜HK$98",
              href: "/plans/hkbn-ftth-1000-36m-98",
            },
          ],
        },
      },
      {
        heading: "Telford, Laguna City and other private estates",
        paragraphs: [
          "Use the private-estate table. Do **not** guess a Telford Gardens fee from Kwun Tong Estate. Full table: [private-estate 1000M](/guides/private-1000-fees).",
        ],
        table: {
          caption: "Listed on this site, for reference only",
          headers: ["Example", "Housing / reference fee"],
          rows: [
            {
              label: "中國移動香港 1000M（36 個月）",
              value: "公屋、居屋、私樓｜HK$88",
              href: "/plans/cmhk-ftth-2500",
            },
            {
              label: "有線私人樓宇 1000M（36 個月）",
              value: "私樓｜HK$88",
              href: "/plans/icable-ftth-1000-private-36m",
            },
            {
              label: "HGC 私人樓宇 1000M（39 個月）",
              value: "私樓｜HK$89",
              href: "/plans/hgc-ftth-1000-private-39m",
            },
            {
              label: "香港寬頻 1000M 連 Wi-Fi 7（36 個月）",
              value: "公屋、居屋、私樓｜HK$98",
              href: "/plans/hkbn-ftth-1000-36m-98",
            },
          ],
        },
      },
      {
        heading: "Estate pages",
        paragraphs: [
          "Public: [Kwun Tong Estate](/estates/kwun-tong-estate), [Ping Shek](/estates/ping-shek), [Kai Yip](/estates/kai-yip). HOS: [Hong Wah Court](/estates/hong-wah-court). Private: [Telford Gardens](/estates/telford-gardens), [Laguna City](/estates/laguna-city). Named-estate offers stay off this summary. See [estate filter](/guides/estate-filter).",
        ],
      },
      {
        heading: "Next step",
        paragraphs: [
          "Type the block and street on the home page, or open [public fibre plans](/plans?cat=broadband&housing=public) and [private fibre plans](/plans?cat=broadband&housing=private). Nearby villages: [village fibre fees](/guides/village). Also: [Sha Tin](/guides/sha-tin), [Tseung Kwan O](/guides/tseung-kwan-o).",
          "Older walk-ups: [older buildings](/guides/old-building-broadband). Switching: [switching broadband](/guides/switch-broadband). “Kowloon Bay” still needs a housing type.",
          DISCLAIMER_EN,
        ],
      },
    ],
    faq: [
      {
        q: "觀塘寬頻月費係咪全區一樣？",
        a: "公屋 1000M 站內有一條有線指定屋苑例子 HK$58／月（48 個月），完整表見 [公屋／居屋 1000M 參考月費](/guides/public-hos-fees)；私樓見 [私樓 1000M 參考月費](/guides/private-1000-fees)。觀塘同九龍灣唔係全區一價，仍然要先分樓類。頁上數字僅供參考。",
      },
      {
        q: "坪石邨可唔可以用德福花園嗰行價？",
        a: "唔可以。坪石邨係公屋，德福花園係私樓。公居屋例子見 [公屋／居屋 1000M 參考月費](/guides/public-hos-fees)。",
      },
      {
        q: "茶果嶺村用唔用得公屋表？",
        a: "唔得。茶果嶺、鯉魚門等村屋係另一套計劃，見 [村屋光纖月費](/guides/village)。",
      },
    ],
    faqEn: [
      {
        q: "Is Kwun Tong one broadband fee?",
        a: "One listed public / HOS 1000M example is i-Cable designated-estate HK$58/month for 48 months. Full table: [public / HOS 1000M](/guides/public-hos-fees). Private estates: [private 1000M](/guides/private-1000-fees). Kwun Tong and Kowloon Bay are not one fee. Figures here are for reference only.",
      },
      {
        q: "Can Ping Shek use a Telford Gardens row?",
        a: "No. Ping Shek is public housing. See [public / HOS 1000M](/guides/public-hos-fees).",
      },
      {
        q: "Can Cha Kwo Ling Village use the public table?",
        a: "No. Cha Kwo Ling and Lei Yue Mun villages use a separate set. See [village fibre fees](/guides/village).",
      },
    ],
  },
  {
    slug: "ma-on-shan",
    minutes: 7,
    category: "fiber",
    seoTitle: "馬鞍山寬頻比較｜私樓同公屋參考月費｜齊Quote",
    h1: "馬鞍山寬頻點揀：私樓同公屋分別",
    description:
      "馬鞍山寬頻先分私樓同公屋，新港城同耀安邨唔好混用月費。沙田其他屋苑見沙田頁。用屋苑名對一對再查。覆蓋以電訊商確認為準。私樓同公屋分開對，再查地址。",
    title: "馬鞍山寬頻點揀：私樓同公屋分別",
    excerpt: "馬鞍山要先分私樓同公屋。新港城、迎海唔好同耀安邨用同一張月費表。",
    titleEn: "Ma On Shan broadband: private estates and public housing separately",
    excerptEn:
      "Ma On Shan splits by housing type. Do not use a Sunshine City row for Yiu On Estate. Sha Tin’s wider area has its own page.",
    descriptionEn:
      "Ma On Shan splits private estates from public housing. See the Sha Tin page for the rest. Compare by estate name. The carrier confirms coverage.",
    h1En: "Ma On Shan broadband: private estates and public housing separately",
    published: "2026-10-21",
    modified: "2026-11-01",
    related: [
      "sha-tin",
      "public-hos-fees",
      "private-1000-fees",
      "public-vs-hos",
      "estate-filter",
      "fiber",
      "home-broadband-2026",
      "tseung-kwan-o",
      "village",
    ],
    plans: [
      { href: "/plans?cat=broadband&housing=private", label: "私樓光纖計劃" },
      { href: "/plans?cat=broadband&housing=public", label: "公屋光纖計劃" },
      { href: "/plans?cat=broadband&housing=hos", label: "居屋光纖計劃" },
    ],
    estates: [
      { href: "/estates/yiu-on", label: "耀安邨" },
      { href: "/estates/heng-on", label: "恆安邨" },
      { href: "/estates/sunshine-city", label: "新港城" },
      { href: "/estates/double-cove", label: "迎海" },
      { href: "/estates", label: "屋苑目錄" },
    ],
    inquiry: { district: "沙田" },
    cta: {
      lead: "填完整馬鞍山地址同座數，用 WhatsApp 查核覆蓋同參考月費。僅供參考，以電訊商確認為準。",
      leadEn: "Send the full Ma On Shan address on WhatsApp to check coverage and a reference fee. For reference only; the carrier confirms.",
      button: "WhatsApp 查核馬鞍山報價",
      buttonEn: "WhatsApp a Ma On Shan quote",
      waText: salesQuoteMessage({ serviceType: "光纖寬頻", address: "馬鞍山", source: "filter" }),
      waTextEn: salesQuoteMessage({ serviceType: "光纖寬頻", address: "馬鞍山", source: "filter" }),
    },
    body: [
      {
        heading: "馬鞍山要同沙田其他屋苑分開睇樓類",
        paragraphs: [
          "行政區上馬鞍山屬沙田，但搜「馬鞍山寬頻」仍然要先分樓類。耀安邨、恆安邨係公屋；錦英苑、錦豐苑、富安花園係居屋；新港城、迎海、銀禧花園、聽濤雅苑、馬鞍山中心係私樓。同一條 1000M，公屋價同私樓價可以唔同。",
          "全港用同一套表：公居屋 1000M 站內有一條有線指定屋苑例子 HK$58／月（48 個月），見 [公屋／居屋 1000M 參考月費](/guides/public-hos-fees)；私樓見 [私樓 1000M 參考月費](/guides/private-1000-fees)；村屋見 [村屋光纖月費](/guides/village)。呢區用全港同一套樓類參考月費，請按你嘅樓類睇對應月費頁。沙田第一城、瀝源邨、禾輋邨**唔好**用呢頁嘅例子混埋，見 [沙田寬頻](/guides/sha-tin)。下列月費係**站內列出**例子，**僅供參考**，唔代表你座樓一定有。呢張表**唔係排名**。公屋同居屋點分，見 [公屋同居屋有咩分別](/guides/public-vs-hos)。",
        ],
      },
      {
        heading: "公屋／居屋參考 1000M",
        paragraphs: [
          "耀安邨、恆安邨等公屋，同錦英苑等居屋，用公居屋表，**唔好**用新港城或者迎海嘅私樓價去估。居屋亦唔好用村屋價。完整表見 [公屋／居屋 1000M 參考月費](/guides/public-hos-fees)。",
        ],
        table: {
          caption: "站內列出｜僅供參考",
          headers: ["計劃例子", "樓類／參考月費"],
          rows: [
            {
              label: "有線 1000M（48 個月）",
              value: "公屋、居屋、私樓｜HK$58",
              href: "/plans/icable-ftth-1000-48m-58",
            },
            {
              label: "HGC 轉台 1000M（36 個月）",
              value: "公屋、居屋｜HK$75",
              href: "/plans/hgc-ftth-1000-public-36m",
            },
            {
              label: "中國移動香港 1000M（36 個月）",
              value: "公屋、居屋、私樓｜HK$88",
              href: "/plans/cmhk-ftth-2500",
            },
            {
              label: "香港寬頻 1000M 連 Wi-Fi 7（36 個月）",
              value: "公屋、居屋、私樓｜HK$98",
              href: "/plans/hkbn-ftth-1000-36m-98",
            },
          ],
        },
      },
      {
        heading: "新港城、迎海等私樓",
        paragraphs: [
          "新港城、迎海同附近私樓用私樓表。**唔好**用耀安邨公屋價去估。私樓參考月費同公屋參考月費要分開對，唔好拉勻當馬鞍山一個價。完整表見 [私樓 1000M 參考月費](/guides/private-1000-fees)。",
        ],
        table: {
          caption: "站內列出｜僅供參考",
          headers: ["計劃例子", "樓類／參考月費"],
          rows: [
            {
              label: "中國移動香港 1000M（36 個月）",
              value: "公屋、居屋、私樓｜HK$88",
              href: "/plans/cmhk-ftth-2500",
            },
            {
              label: "有線私人樓宇 1000M（36 個月）",
              value: "私樓｜HK$88",
              href: "/plans/icable-ftth-1000-private-36m",
            },
            {
              label: "HGC 私人樓宇 1000M（39 個月）",
              value: "私樓｜HK$89",
              href: "/plans/hgc-ftth-1000-private-39m",
            },
            {
              label: "香港寬頻 1000M 連 Wi-Fi 7（36 個月）",
              value: "公屋、居屋、私樓｜HK$98",
              href: "/plans/hkbn-ftth-1000-36m-98",
            },
          ],
        },
      },
      {
        heading: "常見屋苑入口",
        paragraphs: [
          "公屋：[耀安邨](/estates/yiu-on)、[恆安邨](/estates/heng-on)。居屋：[錦英苑](/estates/kam-ying-court)、[錦豐苑](/estates/kam-fung-court)、[富安花園](/estates/chevalier-garden)。私樓：[新港城](/estates/sunshine-city)、[迎海](/estates/double-cove)、[銀禧花園](/estates/jubilee-garden)、[聽濤雅苑](/estates/vista-paradiso)、[馬鞍山中心](/estates/ma-on-shan-centre)。",
          "屋苑頁列出適用樓類計劃。指定屋苑計劃只會喺搜該屋苑時出現，**唔入**上面摘要表。點用屋苑名見 [齊Quote 點用屋苑篩](/guides/estate-filter)。全部見 [屋苑目錄](/estates)。",
        ],
      },
      {
        heading: "下一步",
        paragraphs: [
          "返首頁輸入座數同街道，或者開 [私樓光纖格價](/plans?cat=broadband&housing=private) 同 [公屋光纖格價](/plans?cat=broadband&housing=public)。沙田其他屋苑見 [沙田寬頻](/guides/sha-tin)。馬鞍山村、烏溪沙村等村屋見 [村屋光纖月費](/guides/village)。六大電訊 1000M 表見 [2026 家居寬頻 1000M](/guides/home-broadband-2026)。",
          "村屋 5G 要現場試訊號，見 [村屋 5G 家居實測](/guides/village)。轉台見 [轉台寬頻](/guides/switch-broadband)。私樓表同公屋表分開對，唔好拉勻。",
          DISCLAIMER,
        ],
      },
    ],
    bodyEn: [
      {
        heading: "Sort Ma On Shan by housing type",
        paragraphs: [
          "Ma On Shan is in Sha Tin district, but a search still starts with housing type. Yiu On and Heng On are public; Kam Ying Court is HOS; Sunshine City and Double Cove are private. The same 1000M line can be a different plan in each.",
          "Use the same Hong Kong tables: one listed public / HOS 1000M example is i-Cable designated-estate HK$58/month for 48 months ([public / HOS 1000M](/guides/public-hos-fees)); private estates ([private 1000M](/guides/private-1000-fees)); villages ([village fibre fees](/guides/village)). This page does not copy a second price list. City One and Lek Yuen **do not** use this page. See [Sha Tin](/guides/sha-tin). Fees below are **listed on this site**, **for reference only**. This table is **not a ranking**. Public vs HOS: [public vs HOS](/guides/public-vs-hos).",
        ],
      },
      {
        heading: "Public / HOS 1000M examples",
        paragraphs: [
          "Use the public / HOS table for Yiu On and Kam Ying Court. Do **not** guess from a Sunshine City or Double Cove private-estate row. Full table: [public / HOS 1000M](/guides/public-hos-fees).",
        ],
        table: {
          caption: "Listed on this site, for reference only",
          headers: ["Example", "Housing / reference fee"],
          rows: [
            {
              label: "有線 1000M（48 個月）",
              value: "公屋、居屋、私樓｜HK$58",
              href: "/plans/icable-ftth-1000-48m-58",
            },
            {
              label: "HGC 轉台 1000M（36 個月）",
              value: "公屋、居屋｜HK$75",
              href: "/plans/hgc-ftth-1000-public-36m",
            },
            {
              label: "中國移動香港 1000M（36 個月）",
              value: "公屋、居屋、私樓｜HK$88",
              href: "/plans/cmhk-ftth-2500",
            },
            {
              label: "香港寬頻 1000M 連 Wi-Fi 7（36 個月）",
              value: "公屋、居屋、私樓｜HK$98",
              href: "/plans/hkbn-ftth-1000-36m-98",
            },
          ],
        },
      },
      {
        heading: "Sunshine City, Double Cove and other private estates",
        paragraphs: [
          "Use the private-estate table. Do **not** guess a Sunshine City fee from Yiu On. Compare the public reference and the private reference separately. Full table: [private-estate 1000M](/guides/private-1000-fees).",
        ],
        table: {
          caption: "Listed on this site, for reference only",
          headers: ["Example", "Housing / reference fee"],
          rows: [
            {
              label: "中國移動香港 1000M（36 個月）",
              value: "公屋、居屋、私樓｜HK$88",
              href: "/plans/cmhk-ftth-2500",
            },
            {
              label: "有線私人樓宇 1000M（36 個月）",
              value: "私樓｜HK$88",
              href: "/plans/icable-ftth-1000-private-36m",
            },
            {
              label: "HGC 私人樓宇 1000M（39 個月）",
              value: "私樓｜HK$89",
              href: "/plans/hgc-ftth-1000-private-39m",
            },
            {
              label: "香港寬頻 1000M 連 Wi-Fi 7（36 個月）",
              value: "公屋、居屋、私樓｜HK$98",
              href: "/plans/hkbn-ftth-1000-36m-98",
            },
          ],
        },
      },
      {
        heading: "Estate pages",
        paragraphs: [
          "Public: [Yiu On](/estates/yiu-on), [Heng On](/estates/heng-on). HOS: [Kam Ying Court](/estates/kam-ying-court). Private: [Sunshine City](/estates/sunshine-city), [Double Cove](/estates/double-cove). Named-estate offers stay off this summary. See [estate filter](/guides/estate-filter).",
        ],
      },
      {
        heading: "Next step",
        paragraphs: [
          "Type the block and street on the home page, or open [private fibre plans](/plans?cat=broadband&housing=private) and [public fibre plans](/plans?cat=broadband&housing=public). The rest of Sha Tin: [Sha Tin](/guides/sha-tin). Nearby villages: [village fibre fees](/guides/village).",
          "Village 5G needs an on-site test: [village 5G home test](/guides/village). Switching: [switching broadband](/guides/switch-broadband). Keep the private table and the public table apart.",
          DISCLAIMER_EN,
        ],
      },
    ],
    faq: [
      {
        q: "馬鞍山寬頻月費係咪全區一樣？",
        a: "公屋 1000M 站內有一條有線指定屋苑例子 HK$58／月（48 個月），完整表見 [公屋／居屋 1000M 參考月費](/guides/public-hos-fees)；私樓見 [私樓 1000M 參考月費](/guides/private-1000-fees)。馬鞍山唔係全區一價。沙田第一城同瀝源邨見 [沙田寬頻](/guides/sha-tin)。頁上數字僅供參考。",
      },
      {
        q: "耀安邨可唔可以用新港城嗰行價？",
        a: "唔可以。耀安邨係公屋，新港城係私樓。公居屋例子見 [公屋／居屋 1000M 參考月費](/guides/public-hos-fees)。",
      },
      {
        q: "馬鞍山村用唔用得公屋表？",
        a: "唔得。馬鞍山村、烏溪沙村等村屋係另一套計劃，見 [村屋光纖月費](/guides/village)。",
      },
    ],
    faqEn: [
      {
        q: "Is Ma On Shan one broadband fee?",
        a: "One listed public / HOS 1000M example is i-Cable designated-estate HK$58/month for 48 months. Full table: [public / HOS 1000M](/guides/public-hos-fees). Private estates: [private 1000M](/guides/private-1000-fees). Ma On Shan is not one fee. City One and Lek Yuen are on the [Sha Tin](/guides/sha-tin) page. Figures here are for reference only.",
      },
      {
        q: "Can Yiu On use a Sunshine City row?",
        a: "No. Yiu On is public housing. See [public / HOS 1000M](/guides/public-hos-fees).",
      },
      {
        q: "Can Ma On Shan Tsuen use the public table?",
        a: "No. Ma On Shan Tsuen and Wu Kai Sha Village use a separate set. See [village fibre fees](/guides/village).",
      },
    ],
  },
  {
    slug: "early-termination",
    minutes: 7,
    category: "fiber",
    seoTitle: "寬頻提早終止｜違約金點睇合約｜齊Quote",
    h1: "寬頻提早終止合約點計違約金",
    description:
      "寬頻提早終止要睇未完合約期、條款寫明嘅終止費，同路由器要唔要還。呢頁唔放任何金額例子。決定之前，對住合約原文問清未完約期、終止費同路由器點處理。",
    title: "寬頻提早終止合約點計違約金",
    excerpt: "違約金唔係全港一個數。睇未完約期、條款原文同路由器係送定借。",
    titleEn: "How a broadband early-termination charge is worked out",
    excerptEn: "There is no single city-wide penalty. Read the unused term, the clause, and whether the router is a gift or a loan.",
    descriptionEn:
      "Early termination follows the unused term, the clause, and whether the router goes back. This page states no amount. Ask first. The carrier confirms it.",
    h1En: "How a broadband early-termination charge is worked out",
    published: "2026-10-21",
    modified: "2026-11-19",
    related: ["contract-fees", "switch-broadband", "move-broadband", "broadband-renewal", "broadband-total-cost", "fiber"],
    plans: [{ href: "/plans?cat=broadband", label: "去光纖格價" }],
    estates: [{ href: "/estates", label: "屋苑目錄" }],
    body: [
      {
        heading: "違約金唔係全港一個數",
        paragraphs: [
          "未約滿就停、轉台或者取消，通常會觸發提早終止。搬屋、裝修、舖頭結業都可以係原因。點計、計幾多，每份合約唔同，以你簽嗰份為準。呢頁唔放任何金額例子。決定之前，對住合約原文問清未完約期、終止費同路由器點處理。",
          "月費以外仲有安裝費、預繳、路由器，見 [月費以外](/guides/contract-fees)。表面月費同總支出點分，見 [寬頻合約總成本點計](/guides/broadband-total-cost)。",
        ],
      },
      {
        heading: "常見點計，用文字講",
        paragraphs: [
          "合約常見幾種寫法，可以同時出現。一種係按未完嘅合約期計一筆費用：剩低嘅時間愈長，呢種計法通常愈多，但唔係每份都係咁。一種係條款寫明一筆終止費，同剩低幾耐未必掛鉤。一種係補回已經享受嘅優惠，例如免月費、回贈或者禮券。邊種適用，只以原文為準。",
          "唔好用別人嘅單，或者站內列出嘅參考月費，去估你嘅終止費。參考月費係市場例子，唔係你嘅違約金。問現有供應商用書面或者訊息寫低點計，再先決定走定留。",
        ],
      },
      {
        heading: "Cut Form 幾時交、通知期同生約死約",
        paragraphs: [
          "寬頻 Cut Form（終止服務申請表）幾時交，同要預先通知幾耐，每間電訊商、每份合約都可以唔同，唔好當成全行都係 30 日或者 60 日。以你份合約，同該營辦商當時公布嘅終止安排為準。",
          "根據香港通訊業聯會《電訊服務合約實務守則》（通訊辦稱為《業界守則》，2023 年 10 月 1 日起生效嘅版本）第 7.1(a) 段，客戶可選擇就終止合約給予服務供應商不超過 60 日的預先通知，但無須給予服務供應商多於一個月的預先通知。呢條係守則對合約通知期嘅上限，唔等於每一間嘅 Cut Form 都用同一個日數。",
          "同一份守則第 6.1(c) 段訂明，固定期限合約嘅服務供應商，須在合約期滿日前不多於 60 天及不少於 30 天，通知客戶合約即將期滿。但第 6.2 段寫明：如供應商已提供合理方法，讓客戶在任何一日都可以翻查合約期滿日期，第 6.1(c) 段便不適用。呢項係供應商到期通知責任，唔等於客戶交 Cut Form 嘅期限。",
          "以上第 7.1(a)、6.1(c) 同 6.2 段，只適用於個人或住宅用戶，並且只適用於 2023 年 10 月 1 日或之後訂立、續簽、延長或更換的電訊服務合約。更早簽訂、其後未有續簽、延長或更換的合約，同商業合約，唔好自動當同一套規則。《業界守則》係業界自願計劃，唔係法例。",
          "以通訊辦《家居寬頻服務的終止服務安排》（文件頁腳註明二〇二六年四月更新；資料由各營辦商提交，或會更改）為例，以下只係個別營辦商當時向通訊辦提交嘅安排，唔好寫成全行統一：香港寬頻寫明，除非另有所指，客戶須給予不少於三十天預先通知，並只接受終止服務生效期於六十天內的申請；中國移動香港寫明不少於三十天但不多於六十天；HKT（網上行）寫明不少於三十天，並可早至終止前六十天提交申請。實際仍以該營辦商當時安排同你份合約為準。",
          "行內有人將仍在固定合約期內叫「生約」，將固定合約期已完、服務可能按月繼續叫「死約」。呢兩個係行內叫法，唔係《業界守則》用詞。生約未完就停，通常會有提早終止費，點計以你份合約為準。死約唔等於自動停；多數仍要按該營辦商指定途徑提交終止通知或 Cut Form，通知期亦以該營辦商為準。合約期滿後若繼續提供服務，月費可能轉去較高嘅正價月費。",
          "新址因未有網絡覆蓋而無法搬遷時，終止費點計，見[搬屋寬頻](https://www.chaiquote.hk/guides/move-broadband#新址冇覆蓋時，終止費點計)。",
        ],
      },
      {
        heading: "路由器要還定可以留",
        paragraphs: [
          "借用或者包用嘅路由器，停約多數要還。遺失、壞機點計，通常同終止條款一齊寫。寫明送出嘅機，都要問提早走會唔會變相要補機價，或者仍然要還。送出同包用唔好當同一件事。",
          "細節見 [月費以外](/guides/contract-fees)。部機係送定借、停約要唔要還，亦見 [寬頻路由器點揀](/guides/router-wifi)。新址如果係舊樓，入唔入到線見 [舊樓寬頻](/guides/old-building-broadband)。搬家唔等於可以免費終止。",
        ],
      },
      {
        heading: "轉台、搬家、就嚟完約",
        paragraphs: [
          "想轉台：新線裝好、試過用到，先停舊線。寬頻唔能夠攜號，先停後裝就會有一段冇網。步驟見 [轉台寬頻](/guides/switch-broadband)。",
          "就嚟搬家：先問可唔可以將現有合約搬去新址，同搬遷費同終止費邊樣先適合你。唔好假設一定搬到，亦唔好假設搬屋就一定要終止。見 [搬屋寬頻](/guides/move-broadband)。",
          "就嚟完約：對一下續約報價，同而家離開要處理嘅費用。有時等到完約再揀，比中途終止省事。見 [寬頻續約](/guides/broadband-renewal)。",
        ],
      },
      {
        heading: "下一步",
        paragraphs: [
          "攞出合約或者最近一次嘅確認訊息，問現有供應商：未完約期點計、有冇另外一筆終止費、優惠要唔要補回、路由器點處理。呢頁唔放任何金額例子。決定之前，對住合約原文問清未完約期、終止費同路由器點處理。",
          DISCLAIMER,
        ],
      },
    ],
    bodyEn: [
      {
        heading: "There is no single penalty",
        paragraphs: [
          "Stopping, switching or cancelling before the term usually triggers an early-termination clause. Moving, renovation or a shop closing can all be the reason. How it is worked out is in the contract you signed. This page states no amount and does not explain how to avoid the charge.",
          "Install fees, prepay and the router sit outside the monthly fee. See [install, prepay, contract](/guides/contract-fees) and [broadband total cost](/guides/broadband-total-cost).",
        ],
      },
      {
        heading: "How it is usually described, in words",
        paragraphs: [
          "A contract may use more than one of these. One ties a charge to the unused part of the term: the longer that is left, the larger that kind of charge usually is, and not every contract works this way. One states a termination charge that may not depend on how much time is left. One asks you to pay back offers already taken, such as free months, a rebate or a voucher. Which one applies is only in the wording.",
          "Do not estimate your charge from someone else’s bill, or from a reference fee listed on this site. Those fees are market examples, not your penalty. Ask your provider to write down the method before you decide to leave or stay.",
        ],
      },
      {
        heading: "Returning the router",
        paragraphs: [
          "A loaned or included router usually has to go back. Loss and damage are often in the same clause. Even a unit described as a gift should be asked about: leaving early can mean paying for it, or returning it anyway. A gift and a loan are not the same.",
          "See [install, prepay, contract](/guides/contract-fees). Gift or loan, and whether it must go back: [choosing a router](/guides/router-wifi). An older new address: [older walk-ups](/guides/old-building-broadband). Moving house is not automatically a free exit.",
        ],
      },
      {
        heading: "Switching, moving, or near the end",
        paragraphs: [
          "To switch, install the new line and confirm it works before you stop the old one. Broadband cannot port a number. See [switching broadband](/guides/switch-broadband).",
          "If you are about to move, ask whether the current contract can move with you, and compare a relocation fee with ending the contract. Do not assume either is available. See [moving house broadband](/guides/move-broadband).",
          "Near the end of the term, set a renewal quote beside the cost of leaving now. Waiting until the term ends can be simpler. See [renewing broadband](/guides/broadband-renewal).",
        ],
      },
      {
        heading: "Next step",
        paragraphs: [
          "Take the contract, or the last confirmation message, and ask how the unused term is counted, whether there is a separate termination charge, whether offers are clawed back, and what happens to the router.",
          DISCLAIMER_EN,
        ],
      },
    ],
    faq: [
      {
        q: "提早終止嘅費用係咪全港一樣？",
        a: "唔係。有啲按未完約期計，有啲係條款寫明嘅終止費，有啲要補回優惠。以你簽嘅合約為準。呢頁唔放金額。",
      },
      {
        q: "停約部路由器要唔要還？",
        a: "借用或者包用多數要還。寫明送出都要問提早走會唔會補機價。見 [月費以外](/guides/contract-fees)。",
      },
      {
        q: "轉台會唔會有一段冇網？",
        a: "新線裝好先停舊線，先唔會斷。寬頻唔能夠攜號。見 [轉台寬頻](/guides/switch-broadband)。",
      },
      {
        q: "寬頻 Cut Form 幾時交？",
        a: "Cut Form 幾時交、要預先通知幾耐，每間電訊商、每份合約都可以唔同，唔好當成全行都係 30 日或者 60 日。以你份合約，同該營辦商當時公布嘅終止安排為準。",
      },
    ],
    faqEn: [
      {
        q: "Is the early-termination charge the same everywhere?",
        a: "No. Some follow the unused term, some state a charge, some claw back offers. Your signed contract decides. This page states no amount.",
      },
      {
        q: "Do I return the router if I stop?",
        a: "A loan or an included unit usually goes back. Ask about a gifted unit too. See [install, prepay, contract](/guides/contract-fees).",
      },
      {
        q: "Will switching leave a gap with no internet?",
        a: "Install the new line first. Broadband cannot port a number. See [switching broadband](/guides/switch-broadband).",
      },
    ],
  },
  {
    slug: "10g-broadband",
    minutes: 7,
    category: "fiber",
    seoTitle: "10G寬頻值唔值得｜1000M定更高速度｜齊Quote",
    h1: "10G 寬頻值唔值得用？適合邊類人",
    description:
      "10G 寬頻唔係家家需要。一般家用先睇 1000M 同 2500M 夠唔夠用。路由器、網卡同網線都要支援多千兆先再問。月費以電訊商確認為準。",
    title: "10G 寬頻值唔值得用？適合邊類人",
    excerpt: "10G 唔係人人需要。先睇 1000M 同 2500M 夠唔夠，再問裝置同線路跟唔跟得上。",
    titleEn: "Is 10G broadband worth it, and who it suits",
    excerptEn: "Most homes do not need 10G. Check 1000M and 2500M first, then whether the router, computer and cable can use multi-gig.",
    descriptionEn:
      "Most homes do not need 10G broadband. Check 1000M and 2500M first. Router, port and cable must support multi-gig. The fee is confirmed by the carrier.",
    h1En: "Is 10G broadband worth it, and who it suits",
    published: "2026-10-21",
    modified: "2026-10-21",
    related: ["is-1000m-enough", "1000m-or-2500m", "router-wifi", "fiber", "broadband-stability"],
    plans: [{ href: "/plans?cat=broadband", label: "去光纖格價" }],
    estates: [{ href: "/estates", label: "屋苑目錄" }],
    body: [
      {
        heading: "多數屋企未需要 10G",
        paragraphs: [
          "一般上網、開會、一兩路 4K，1000M 多數已經夠用。屋企人多、經常同時上傳大檔，或者想預留頻寬，先考慮 2500M 或以上。詳見 [1000M 夠唔夠](/guides/is-1000m-enough) 同 [1000M 同 2500M 寬頻點揀](/guides/1000m-or-2500m)。",
          "10G 係再高一檔嘅標示速度。適合成日傳很大檔、屋企好多部機同時用，而且裝置同屋內線路都跟得上嘅人。唔係因為廣告寫住更高，就人人都值得上。",
        ],
      },
      {
        heading: "裝置、路由器同網線都要跟得上",
        paragraphs: [
          "入屋標示 10G，唔等於部電腦或者手機行到。電腦網卡、路由器，同埋條網線，都要支援多千兆（multi-gig）。一部只得千兆網口嘅電腦，天花板仍然係部電腦。Wi-Fi 手感多數低過入屋嗰條線。",
          "部機舊、收埋櫃入面，或者離常用房間好遠，先處理擺位同部路由器，唔好靠再高一檔速度。點揀見 [寬頻路由器點揀](/guides/router-wifi)。",
        ],
      },
      {
        heading: "費用同覆蓋要分開問",
        paragraphs: [
          "值唔值得，仲要睇你個地址可唔可以申請、月費同合約期。呢頁唔列出 10G 月費。站內其他速度嘅參考月費，唔可以拿來當成 10G 嘅價。實際報價以電訊商確認為準。",
          "問價時把安裝費、預繳同合約期同月費一齊睇，唔好只聽一個月費。點對見 [安裝費、預繳、合約](/guides/contract-fees)。光纖點入屋、同其他方案點分，見 [香港光纖寬頻點揀](/guides/fiber)。地址申請唔到，更高標示速度都用唔到。",
          "舊樓、村屋或者管理處唔同意入線，更高標示速度都未必申請到。覆蓋同安裝要現場確認，唔好假設每座樓都拉到。手感不穩多數先睇延遲同擺位，見 [寬頻邊間最穩](/guides/broadband-stability)。",
        ],
      },
      {
        heading: "下一步",
        paragraphs: [
          "先用 [1000M 夠唔夠](/guides/is-1000m-enough) 對一下日常用法。如果仍然想問更高速度，開 [光纖格價](/plans?cat=broadband) 對站內有列出嘅參考計劃，再用 WhatsApp 問你個地址有冇更高速度、路由器同網線包唔包、部機支唔支援。",
          DISCLAIMER,
        ],
      },
    ],
    bodyEn: [
      {
        heading: "Most homes do not need 10G",
        paragraphs: [
          "For browsing, video calls and one or two 4K streams, 1000M is usually enough. A busier home, frequent large uploads, or spare bandwidth is when 2500M or above is worth asking about. See [is 1000M enough](/guides/is-1000m-enough) and [1000M or 2500M](/guides/1000m-or-2500m).",
          "10G is a higher labelled speed. It suits people who move very large files often, with many devices at once, and with gear inside the flat that can keep up. A higher label in an advert is not a reason for every home.",
        ],
      },
      {
        heading: "The device, router and cable have to keep up",
        paragraphs: [
          "A 10G label into the flat does not mean the computer or phone will run at that rate. The network port, the router and the cable all need to support multi-gig. A computer with only a gigabit port is capped by the computer. Wi-Fi usually feels slower than the line into the flat.",
          "An old router, a cupboard, or a long walk from the rooms you use should be fixed before you buy the next speed tier. See [choosing a router](/guides/router-wifi).",
        ],
      },
      {
        heading: "Fee and coverage are separate questions",
        paragraphs: [
          "Whether it is worth it also depends on whether your address can apply, and on the fee and the term. This page does not list a 10G fee. Reference fees for other speeds on this site are not a 10G price. The carrier confirms the quote.",
          "Ask about install, prepay and the contract term together with the monthly fee. Do not judge from the monthly figure alone. How to read those extras: [install, prepay, contract](/guides/contract-fees). How fibre is installed, and how plans differ, is in [Hong Kong fibre](/guides/fiber). If the address cannot apply, a higher label does not help.",
          "An older building, a village house, or a management office that will not allow a new cable may not be able to take a higher label. Coverage and install are confirmed on site. Instability is usually about latency and placement first. See [broadband stability](/guides/broadband-stability).",
        ],
      },
      {
        heading: "Next step",
        paragraphs: [
          "Start with [is 1000M enough](/guides/is-1000m-enough). If you still want to ask about a higher speed, compare listed reference plans on the [fibre page](/plans?cat=broadband), then ask on WhatsApp whether your address can take it, whether the router and cable are included, and whether your devices support it.",
          DISCLAIMER_EN,
        ],
      },
    ],
    faq: [
      {
        q: "一般家庭使唔使上 10G？",
        a: "多數唔使。上網、開會、一兩路 4K，1000M 通常夠。人多或者成日上傳先問 2500M。見 [1000M 夠唔夠](/guides/is-1000m-enough)。",
      },
      {
        q: "標示 10G 部電腦會唔會行到？",
        a: "要網卡、路由器同網線都支援多千兆。只得千兆網口，天花板仍然係部電腦。見 [寬頻路由器點揀](/guides/router-wifi)。",
      },
      {
        q: "10G 月費幾多？",
        a: "呢頁唔報價，亦唔好用其他速度嘅參考月費去估。可唔可以申請同月費以電訊商確認為準。",
      },
    ],
    faqEn: [
      {
        q: "Does a typical home need 10G?",
        a: "Usually no. Browsing, calls and one or two 4K streams are fine on 1000M. Ask about 2500M when the home is busy or uploads a lot. See [is 1000M enough](/guides/is-1000m-enough).",
      },
      {
        q: "Will my computer run at a 10G label?",
        a: "The port, router and cable all need multi-gig. A gigabit-only port caps the computer. See [choosing a router](/guides/router-wifi).",
      },
      {
        q: "What does 10G cost?",
        a: "This page does not quote a fee, and other speeds’ reference fees are not a 10G price. Whether you can apply, and the fee, are confirmed by the carrier.",
      },
    ],
  },
  {
    slug: "village-5g-test",
    minutes: 7,
    category: "home5g",
    seoTitle: "村屋5G家居實測｜訊號同公平使用｜齊Quote",
    h1: "村屋 5G 家居實測：訊號同速度注意事項",
    description:
      "村屋 5G 家居要喺放路由器嘅位置試訊號，唔好只睇地圖色塊。光纖拉到就先比較光纖。公平使用用完可能降速。結果以電訊商現場確認為準。窗邊同屋入面可以差好遠。",
    title: "村屋 5G 家居實測：訊號同速度注意事項",
    excerpt: "村屋先喺現場試 5G 訊號。光纖拉到就分開比較，用量條款同擺位都會影響手感。",
    titleEn: "Village 5G home: what an on-site signal test should check",
    excerptEn: "Test 5G where the router would sit. If fibre can be pulled in, compare it separately. Fair use and placement still change the feel.",
    descriptionEn:
      "Test village 5G home where the router would sit, not from a map. Compare fibre if a line can be pulled in. Fair use can slow it. Confirm on site.",
    h1En: "Village 5G home: what an on-site signal test should check",
    published: "2026-10-21",
    modified: "2026-10-21",
    related: ["village", "home5g", "fiber-vs-5g", "home5g-data-cap", "router-wifi"],
    plans: [
      { href: "/plans?cat=home5g", label: "去 5G 家居格價" },
      { href: "/plans?cat=broadband", label: "去光纖格價" },
    ],
    estates: [
      { href: "/estates", label: "屋苑目錄" },
      { href: "/guides/village", label: "村屋光纖" },
    ],
    body: [
      {
        heading: "地圖有色，唔等於你個位有訊號",
        paragraphs: [
          "村屋 5G 家居用流動網絡做家用 Wi-Fi。地圖色塊、廣告速度，都唔等於你條村、你間屋、你打算放路由器嘅角落。簽約前最好喺嗰個位置試一次。窗邊、廳同房可以差好遠。",
          "試到嘅速度只代表嗰一下。繁忙時段、隔牆、天氣都可以唔同。需要有人上門睇同測，見 [實地視察](/guides/village)。實際可唔可以申請，仍然以電訊商確認為準。",
        ],
      },
      {
        heading: "同光纖點比較",
        paragraphs: [
          "可以拉光纖就優先問光纖。光纖係固定線路，延遲通常較平穩，少受附近流動網絡忙唔忙影響。5G 家居可以係未有光纖、或者等安裝期間嘅選擇，唔好當固定光纖。比較見 [5G家居定光纖](/guides/fiber-vs-5g) 同 [香港 5G 家居點揀](/guides/home5g)。",
          "村屋光纖係另一套計劃，月費同安裝環境同公屋、居屋、私樓**唔好混用**。見 [村屋寬頻點算](/guides/village) 同 [村屋光纖月費](/guides/village)。呢頁唔用公屋參考月費去估村屋。",
          "手感不穩先分係訊號、擺位定用量條款，唔好一開始就換計劃。點分見 [寬頻邊間最穩](/guides/broadband-stability)。用屋苑或者村名對樓類，見 [齊Quote 點用屋苑篩](/guides/estate-filter)。地圖色塊仍然唔可以代替現場試。",
        ],
      },
      {
        heading: "路由器擺位",
        paragraphs: [
          "5G 家居路由器多數要放喺訊號較強嘅位置，例如窗邊，唔好鎖喺金屬櫃或者電箱入面。擺完再喺你實際坐嘅位置試一次，唔好只試窗台。",
          "部機係送出定借用，簽約前問清楚。擺位往往比再換一個標示速度更影響手感，見 [寬頻路由器點揀](/guides/router-wifi)。",
        ],
      },
      {
        heading: "公平使用同速度手感",
        paragraphs: [
          "有啲 5G 家居計劃寫「無限」或者「任上」，合約入面仍然可以有高速用量或者公平使用。用到某個用量之後，速度或者優先權可以下降，手感會似不穩或者變慢。點睇條款見 [5G 家居數據上限](/guides/home5g-data-cap)。",
          "呢頁唔寫死實測應該係幾多。同一條村、同一個時段，數字都可以唔同。以你現場試到嘅，同電訊商確認嘅條款為準。",
        ],
      },
      {
        heading: "下一步",
        paragraphs: [
          "用完整地址問光纖可唔可以入，同時問 5G 家居。開 [5G 家居格價](/plans?cat=home5g) 對參考計劃，再喺打算放機嘅位置試訊號。村屋入線見 [村屋寬頻點算](/guides/village)。",
          DISCLAIMER,
        ],
      },
    ],
    bodyEn: [
      {
        heading: "A coloured map is not the signal at your spot",
        paragraphs: [
          "Village 5G home is household Wi-Fi on the mobile network. A coverage colour and an advertised speed are not your village, your house, or the corner where the router would sit. Test that spot before you sign. A window, the living room and a bedroom can differ.",
          "A short test is one moment. Busy hours, walls and weather can change it. When someone needs to visit and measure, see [an on-site visit](/guides/village). Whether you can apply is still confirmed by the carrier.",
        ],
      },
      {
        heading: "Compare it with fibre",
        paragraphs: [
          "If fibre can be pulled in, ask about fibre first. Fibre is a fixed line. Latency is usually steadier, and less tied to how busy the mobile network nearby is. 5G home can cover a wait, or a house with no fibre yet. Do not treat it as fixed fibre. See [fibre vs 5G home](/guides/fiber-vs-5g) and [5G home](/guides/home5g).",
          "Village fibre is a separate set of plans. Do **not** mix its fees with public, HOS or private housing. See [village broadband](/guides/village) and [village fibre fees](/guides/village). This page does not reuse a public-housing reference fee for a village.",
          "If the line feels unstable, separate signal, placement and the usage clause before you switch plans. How to tell them apart: [broadband stability](/guides/broadband-stability). Match the estate or village name to a housing type with the [estate filter](/guides/estate-filter). A map colour still does not replace a test at the spot.",
        ],
      },
      {
        heading: "Where to put the router",
        paragraphs: [
          "A 5G home router usually wants a stronger-signal spot, such as near a window, not the inside of a metal cupboard or a meter box. After you place it, test the seat you actually use, not only the windowsill.",
          "Ask whether the unit is a gift or a loan. Placement often changes the feel more than the next speed label. See [choosing a router](/guides/router-wifi).",
        ],
      },
      {
        heading: "Fair use and how speed feels",
        paragraphs: [
          "Some 5G home plans say unlimited, and the contract can still include a high-speed allowance or a fair-use clause. After that usage, speed or priority can drop, and the line can feel unstable or slow. How to read it: [5G home data caps](/guides/home5g-data-cap).",
          "This page does not state what a test “should” read. The same village and the same hour can still differ. Use what you measure on site, and the terms the carrier confirms.",
        ],
      },
      {
        heading: "Next step",
        paragraphs: [
          "Ask with the full address whether fibre can come in, and ask about 5G home at the same time. Compare reference plans on the [5G home page](/plans?cat=home5g), then test the signal where the router would sit. Village cabling: [village broadband](/guides/village).",
          DISCLAIMER_EN,
        ],
      },
    ],
    faq: [
      {
        q: "地圖有覆蓋，村屋係咪就有 5G 訊號？",
        a: "唔可以咁假設。要喺打算放路由器嘅位置試。窗邊同屋入面可以差好遠。見 [實地視察](/guides/village)。",
      },
      {
        q: "村屋可唔可以用公屋光纖月費去估？",
        a: "唔可以。村屋光纖係另一套。見 [村屋光纖月費](/guides/village)。",
      },
      {
        q: "5G 家居用耐咗會唔會變慢？",
        a: "如果合約有高速用量或者公平使用，用到之後速度或者優先權可以下降。見 [5G 家居數據上限](/guides/home5g-data-cap)。",
      },
    ],
    faqEn: [
      {
        q: "If the map shows coverage, does the village have 5G signal?",
        a: "Do not assume that. Test where the router would sit. A window and the inside of the house can differ. See [an on-site visit](/guides/village).",
      },
      {
        q: "Can I estimate a village with a public-housing fibre fee?",
        a: "No. Village fibre is a separate set. See [village fibre fees](/guides/village).",
      },
      {
        q: "Can 5G home slow down after heavy use?",
        a: "If the contract has a high-speed allowance or fair use, speed or priority can drop after that usage. See [5G home data caps](/guides/home5g-data-cap).",
      },
    ],
  },
  {
    slug: "spectrum-2-3ghz",
    minutes: 6,
    category: "mobile",
    seoTitle: "香港 2.3 GHz 頻譜拍賣結果｜對 5G 容量有咩影響｜齊Quote",
    h1: "香港 2.3 GHz 頻譜拍賣結果：對 5G 容量有咩影響",
    description:
      "2024 年 11 月 2.3 GHz 頻譜拍賣：中國移動香港 50 MHz，3 香港同 HKT 各 20 MHz。5G 容量多唔等於最快。揀計劃先對覆蓋。以通訊辦公布為準。",
    title: "香港 2.3 GHz 頻譜拍賣結果：對 5G 容量有咩影響",
    excerpt: "2024 年 11 月 2.3 GHz 結果。中國移動香港最多，但頻譜多唔等於 5G 一定快。",
    titleEn: "Hong Kong 2.3 GHz spectrum auction: what it means for 5G capacity",
    excerptEn:
      "November 2024 2.3 GHz results. China Mobile Hong Kong took the most. More spectrum is not a faster plan by itself.",
    descriptionEn:
      "November 2024 2.3 GHz: China Mobile Hong Kong won 50 MHz; 3HK and HKT 20 MHz each. More spectrum is not a faster plan. Compare coverage, then confirm with OFCA.",
    h1En: "Hong Kong 2.3 GHz spectrum auction: impact on 5G capacity",
    published: "2026-10-21",
    modified: "2026-11-14",
    related: ["mobile", "home5g", "gba-mobile"],
    plans: [{ href: "/plans?cat=mobile", label: "去手機月費格價" }],
    estates: [{ href: "/estates", label: "屋苑目錄" }],
    body: [
      {
        heading: "頻譜可以當成行車線",
        paragraphs: [
          "同樣用 5G，有時好順，去到人多嘅地方又會慢。基站、設備、覆蓋之外，頻譜都係容量嘅一部分。",
          "當佢係行車線就得：線多啲，通常容納到更多人一齊用。路闊都唔保證唔塞車，仲要睇有幾多車、路口同路面。",
        ],
      },
      {
        heading: "2024 年 11 月 20 日嘅結果",
        paragraphs: [
          "通訊辦當日公布 2.3 GHz 拍賣結果，同一輪仲有 850/900 MHz。2.3 GHz 每一塊係 10 MHz。中國移動香港投到 5 塊，共 50 MHz。3 香港同香港電訊 HKT 各投到 2 塊，各 20 MHz。數碼通今次冇 2.3 GHz，佢哋投到嘅係 850/900 MHz。",
          "新安排 2027 年 3 月先生效。而家快定慢，唔會因為呢次結果即刻改變。數字以通訊辦公布為準。",
        ],
        table: {
          caption: "2.3 GHz 結果｜通訊辦 2024 年 11 月 20 日公布",
          headers: ["電訊商", "今次 2.3 GHz"],
          rows: [
            {
              label: "中國移動香港",
              value: "50 MHz（5 個 10 MHz 區塊）",
              href: "/plans?cat=mobile",
            },
            {
              label: "3 香港",
              value: "20 MHz（2 個 10 MHz 區塊）",
              href: "/plans?cat=mobile",
            },
            {
              label: "香港電訊 HKT",
              value: "20 MHz（2 個 10 MHz 區塊）",
              href: "/plans?cat=mobile",
            },
            {
              label: "數碼通 SmarTone",
              value: "今次冇 2.3 GHz，投到嘅係 850/900 MHz",
              href: "/plans?cat=mobile",
            },
          ],
        },
      },
      {
        heading: "揀計劃時點用",
        paragraphs: [
          "2.3 GHz 係中頻。電訊商可以繼續做 4G，亦可以改做 5G。頻譜多，唔等於你張卡一定最快或者最穩。收訊仍然睇基站、大廈、你喺邊，同埋當時有幾多人用緊。",
          "揀計劃先對自己屋企同返工嗰度收唔收到、本地數據、月費同合約。見 [香港手機月費點揀](/guides/mobile)。手機同家居寬頻一齊計，見 [手機加寬頻組合](/guides/mobile-broadband-bundle)。",
        ],
      },
      {
        heading: "下一步",
        paragraphs: [
          "頻譜只係一個參考。手感以你現場為準，條款以電訊商確認為準。",
          "以上按通訊辦 2024 年 11 月 20 日公布整理，齊Quote 只係方便對照。",
        ],
      },
    ],
    bodyEn: [
      {
        heading: "Spectrum is like extra lanes",
        paragraphs: [
          "5G can feel fine in one place and slow where it is crowded. Base stations, equipment and coverage all matter. Spectrum is the capacity those stations share.",
          "Think of it as road lanes. More lanes can carry more people at once. A wider road can still jam when the junction and the traffic are heavy.",
        ],
      },
      {
        heading: "The 20 November 2024 result",
        paragraphs: [
          "OFCA announced the 2.3 GHz results that day, in the same auction as 850/900 MHz. Each 2.3 GHz block is 10 MHz. China Mobile Hong Kong won five blocks, 50 MHz. 3 Hong Kong and HKT won two blocks each, 20 MHz. SmarTone won no 2.3 GHz this round. Its win was in the 850/900 MHz band.",
          "The new assignment takes effect in March 2027. It does not change how a phone feels today. Use the OFCA notice if you need the source.",
        ],
        table: {
          caption: "2.3 GHz result announced by OFCA on 20 November 2024",
          headers: ["Carrier", "2.3 GHz this round"],
          rows: [
            {
              label: "China Mobile Hong Kong",
              value: "50 MHz (five 10 MHz blocks)",
              href: "/plans?cat=mobile",
            },
            {
              label: "3 Hong Kong",
              value: "20 MHz (two 10 MHz blocks)",
              href: "/plans?cat=mobile",
            },
            {
              label: "HKT",
              value: "20 MHz (two 10 MHz blocks)",
              href: "/plans?cat=mobile",
            },
            {
              label: "SmarTone",
              value: "No 2.3 GHz this round; it won 850/900 MHz",
              href: "/plans?cat=mobile",
            },
          ],
        },
      },
      {
        heading: "What to do when you pick a plan",
        paragraphs: [
          "2.3 GHz is a mid-band. A carrier can keep it on 4G or move it to 5G. More spectrum does not make one network the fastest or the steadiest everywhere. Signal still depends on base stations, buildings, where you are, and how many people are online.",
          "Check coverage at home and at work, the local data, the monthly fee and the contract. See [Hong Kong mobile plans](/guides/mobile). If you are adding home broadband, see [mobile and broadband bundles](/guides/mobile-broadband-bundle).",
        ],
      },
      {
        heading: "Next step",
        paragraphs: [
          "Spectrum is one reference. Real use depends on the spot, and the contract is confirmed by the carrier.",
          "The figures follow OFCA’s announcement of 20 November 2024. ChaiQuote only lines them up so they are easier to compare.",
        ],
      },
    ],
    faq: [
      {
        q: "2.3 GHz 多係咪上網一定最快？",
        a: "唔係。頻譜影響容量，快定穩仲要睇基站、覆蓋、地點同有幾多人用。唔好單憑投到幾多就判斷。",
      },
      {
        q: "數碼通有冇投得 2.3 GHz？",
        a: "今次冇。佢哋投到嘅係 850/900 MHz。以通訊辦公布為準。",
      },
      {
        q: "新頻譜幾時先用到？",
        a: "2027 年 3 月先生效。而家唔好假設已經快咗。日子以通訊辦公布為準。",
      },
      {
        q: "而家轉台會唔會即刻快啲？",
        a: "唔會因為呢次拍賣就即刻有分別。新安排未生效，手感仍然睇你喺邊同基站。先對覆蓋、數據同月費。",
      },
    ],
    faqEn: [
      {
        q: "Does more 2.3 GHz mean a faster phone?",
        a: "No. Spectrum is capacity. Speed and stability still depend on base stations, coverage, where you are, and how busy the network is.",
      },
      {
        q: "Did SmarTone win any 2.3 GHz?",
        a: "Not this round. SmarTone won spectrum in the 850/900 MHz band. Check the OFCA notice.",
      },
      {
        q: "When can the new spectrum be used?",
        a: "March 2027. Do not assume a phone is already faster. The date is the one OFCA publishes.",
      },
      {
        q: "Will switching today feel faster because of this auction?",
        a: "No. The new assignment is not in use yet. Check coverage, data and the monthly fee for the plan you actually get.",
      },
    ],
  },
  {
    slug: "village-cmhk",
    minutes: 6,
    category: "fiber",
    seoTitle: "村屋光纖新選擇：中國移動香港 1000M｜齊Quote",
    h1: "村屋光纖新選擇：中國移動香港 1000M",
    description: VILLAGE_CMHK_OPENING,
    title: "村屋光纖新選擇：中國移動香港 1000M",
    excerpt: linkCmhkVillageAmounts(VILLAGE_CMHK_OPENING),
    titleEn: "A new village-fibre choice: China Mobile Hong Kong 1000M",
    excerptEn: VILLAGE_CMHK_OPENING_EN,
    descriptionEn: VILLAGE_CMHK_OPENING_EN,
    h1En: "A new village-fibre choice: China Mobile Hong Kong 1000M",
    published: "2026-11-14",
    modified: "2026-11-14",
    plansOnlyCta: true,
    estates: [],
    answer: {
      lead: [],
      cite: linkCmhkVillageAmounts(VILLAGE_CMHK_OPENING),
      afterCite: [
        "完整表見 [村屋光纖月費](/guides/village)。覆蓋同價錢亦見 [村屋光纖點算](/guides/village)。",
      ],
      table: {
        caption: "村屋光纖例子（站內列出，僅供參考）",
        headers: ["計劃", "月費", "安裝費", "適用"],
        rows: [
          [
            "[中國移動香港村屋 1000M（24 個月）正價](/plans/cmhk-ftth-1000-village-24m-378)",
            "HK$378",
            "豁免安裝費",
            "村屋正價，要核對門牌",
          ],
          [
            "[中國移動香港村屋 1000M（24 個月）指定地址優惠](/plans/cmhk-ftth-1000-village-24m-218)",
            "HK$218",
            "豁免安裝費（原價 HK$680）",
            "指定地址，唔等於所有村屋",
          ],
          [
            "[香港寬頻特選村屋 2000M（24 個月）](/plans/hkbn-village-2000-24m)",
            "HK$229",
            "豁免安裝費（原價 HK$680）",
            "特選村屋例子",
          ],
          [
            "[網上行村屋 1000M（24 個月）](/plans/netvigator-ftth-1000-village-24m)",
            "HK$278",
            "豁免安裝費",
            "村屋例子",
          ],
          [
            "[HGC 村屋 1G 連電話（24 個月）](/plans/hgc-village-1g-phone-24m)",
            "HK$319",
            "豁免安裝費",
            "村屋例子，連電話",
          ],
        ],
        notes: [
          "完整表見 [村屋光纖月費](/guides/village)。月費係例子。覆蓋同優惠要核對門牌，以電訊商確認為準。HK$229 只係香港寬頻特選村屋 2000M 例子，唔係全站村屋起步價。",
        ],
      },
    },
    answerEn: {
      lead: [],
      cite: VILLAGE_CMHK_OPENING_EN,
      afterCite: [
        "Full table: [village fibre fees](/guides/village). Coverage and the fee are also on [village fibre](/guides/village).",
      ],
      table: {
        caption: "Village fibre examples listed on this site, for reference only",
        headers: ["Plan", "Monthly fee", "Installation", "Who it is for"],
        rows: [
          [
            "[CMHK village 1000M (24 months), list price](/plans/cmhk-ftth-1000-village-24m-378)",
            "HK$378",
            "Installation waived",
            "Village list price. Check the address.",
          ],
          [
            "[CMHK village 1000M (24 months), specified-address promo](/plans/cmhk-ftth-1000-village-24m-218)",
            "HK$218",
            "Installation waived (was HK$680)",
            "Specified addresses. Not every village house.",
          ],
          [
            "[HKBN selected village 2000M (24 months)](/plans/hkbn-village-2000-24m)",
            "HK$229",
            "Installation waived (was HK$680)",
            "Selected-village example",
          ],
          [
            "[Netvigator village 1000M (24 months)](/plans/netvigator-ftth-1000-village-24m)",
            "HK$278",
            "Installation waived",
            "Village example",
          ],
          [
            "[HGC village 1G with phone (24 months)](/plans/hgc-village-1g-phone-24m)",
            "HK$319",
            "Installation waived",
            "Village example, with a phone line",
          ],
        ],
        notes: [
          "Full table: [village fibre fees](/guides/village). Fees are examples. Coverage and the promo must be checked against the address. The carrier confirms. HK$229 is only the HKBN selected village 2000M example, not the sitewide village starting fee.",
        ],
      },
    },
    related: ["village", "fiber"],
    plans: [
      {
        href: "/plans?cat=broadband&housing=village",
        label: "村屋光纖計劃",
        labelEn: "Village fibre plans",
      },
    ],
    body: [
      {
        heading: "正價同指定地址優惠",
        paragraphs: [
          "正價月費係 [HK$378](/plans/cmhk-ftth-1000-village-24m-378)（24 個月），豁免安裝費。指定地址先有優惠價 [HK$218](/plans/cmhk-ftth-1000-village-24m-218)，同樣 24 個月，並豁免安裝費（原價 HK$680）。",
          "HK$218 唔等於所有村屋都係呢個價。覆蓋同可唔可以享優惠，要核對門牌，以電訊商確認為準。",
        ],
      },
      {
        heading: "覆蓋睇條村同條街",
        paragraphs: [
          "有冇線睇條村、條街，甚至左右鄰。上面月費係站內列出嘅例子，唔等於新界每條村都裝到。",
          "想先了解邊間有村屋光纖，見 [村屋光纖點算](/guides/village)。完整月費表見 [村屋光纖月費](/guides/village)。",
        ],
      },
      {
        heading: "同其他例子一齊睇",
        paragraphs: [
          "表上亦有香港寬頻特選村屋 2000M HK$229、網上行村屋 1000M HK$278、HGC 村屋 1G 連電話 HK$319。呢啲都係例子，唔好用公屋或者私樓價去估村屋。",
          "有線同數碼通嘅家居光纖計劃唔適用村屋。未有光纖可以一併睇 [5G 家居](/guides/home5g)。",
        ],
      },
      {
        heading: "下一步",
        paragraphs: [
          "去 [村屋光纖計劃](/plans?cat=broadband&housing=village) 對卡。實際覆蓋、安裝期同月費以電訊商確認為準。",
        ],
      },
    ],
    bodyEn: [
      {
        heading: "List price and the specified-address promo",
        paragraphs: [
          "The list price is [HK$378](/plans/cmhk-ftth-1000-village-24m-378) for 24 months, with installation waived. A specified address can get [HK$218](/plans/cmhk-ftth-1000-village-24m-218), also for 24 months, with installation waived (the install fee was HK$680).",
          "HK$218 is not the fee for every village house. Coverage, and whether the promo applies, must be checked against the address. The carrier confirms.",
        ],
      },
      {
        heading: "Coverage depends on the village and the street",
        paragraphs: [
          "A line depends on the village, the street, even the house next door. The fees above are examples listed on this site, not a promise for every village in the New Territories.",
          "Who lists village fibre: [village fibre](/guides/village). The full fee table: [village fibre fees](/guides/village).",
        ],
      },
      {
        heading: "Read it next to the other examples",
        paragraphs: [
          "The table also lists HKBN selected village 2000M at HK$229, Netvigator village 1000M at HK$278, and HGC village 1G with a phone line at HK$319. These are examples. Do not reuse a public-housing or private-estate fee.",
          "i-Cable and SmarTone home-fibre plans are not for village houses. Where there is no fibre, also see [5G home](/guides/home5g).",
        ],
      },
      {
        heading: "Next step",
        paragraphs: [
          "Open [village fibre plans](/plans?cat=broadband&housing=village) and read the cards. The carrier confirms coverage, the install date and the fee.",
        ],
      },
    ],
  },
  {
    slug: "hkbn-vs-netvigator",
    minutes: 7,
    category: "fiber",
    seoTitle: "香港寬頻 vs 網上行：月費、計劃同公司比較｜1000M／2500M｜齊Quote",
    h1: "香港寬頻 vs 網上行：月費、計劃同公司比較",
    description:
      "按公居屋、私樓、村屋，用站內可見例子比較香港寬頻同網上行嘅 1000M／2500M 參考月費、合約同公司分別。價錢同覆蓋以電訊商確認為準。",
    title: "香港寬頻 vs 網上行：月費、計劃同公司比較",
    excerpt: "同一句 1000M，兩間喺公居屋、私樓、村屋見到嘅月費同合約都可以唔同。下面用站內可見例子分開睇。",
    titleEn: "HKBN vs Netvigator: monthly fees, plans and the companies",
    excerptEn:
      "The same 1000M can be a different fee and contract for public housing, a private flat, or a village house. The examples below are split that way.",
    descriptionEn:
      "Listed examples compare HKBN and Netvigator 1000M and 2500M reference fees, contracts and the two companies for public housing, private flats and village houses. The carrier confirms the price and coverage.",
    h1En: "HKBN vs Netvigator: monthly fees, plans and the companies",
    published: "2026-11-10",
    modified: "2026-11-19",
    plansOnlyCta: true,
    estates: [],
    answer: {
      lead: [],
      cite: `網上行係 HKT 家居寬頻品牌。全站（各電訊商）光纖參考：公居屋約 HK$58–98／月、私樓約 HK$88–109／月、${VILLAGE_SPECIFIED_ADDRESS_CITE}呢條中國移動香港計劃唔屬呢篇兩間比較。2026 年 11 月站內可見，呢篇只比較香港寬頻同網上行：公居屋／私樓 1000M 香港寬頻約 HK$98／月（24 或 36 個月）、網上行約 HK$108／月（36 個月＋路由器）；村屋係另一套，網上行村屋 1000M 約 HK$278／月，香港寬頻特選村屋 2000M 約 HK$229／月（香港寬頻村屋 1000M（27 個月）約 HK$378／月）。HK$108 只係網上行公居屋／私樓 1000M 例子，唔係全站私樓參考；HK$229 只係香港寬頻特選村屋 2000M 例子，唔係全站村屋起步價。月費、覆蓋同安裝以電訊商確認為準。`,
      afterCite: [
        "你想對香港寬頻同網上行邊份計劃啱自己，唔好用一張全港劃一價去打。兩間都按樓類同速率報價，公居屋、私樓、村屋見到嘅月費、合約期同配備都可以唔同。下面再分開講月費、計劃同公司，最後用一個出口按你嘅樓類去睇光纖計劃。",
      ],
      table: {
        caption: "樓類同速率：站內可見例子（2026 年 11 月）",
        headers: ["樓類／速率", "香港寬頻（站內可見例子）", "網上行（站內可見例子）"],
        rows: [
          [
            "公居屋 1000M",
            "例子：約 HK$98／月（36 個月連 Wi-Fi 7，或 24 個月快閃）",
            "約 HK$108／月（36 個月＋路由器）；HK$128／月（36 個月＋Wi-Fi 6）",
          ],
          [
            "私樓 1000M",
            "例子：約 HK$98／月（同上；另有 HK$109／24 個月）",
            "約 HK$108／月（36 個月＋路由器）；綑綁方案約 HK$186–198／月",
          ],
          [
            "公居屋 2500M",
            "約 HK$148–158／月（24／36 個月快閃例子）",
            "約 HK$158／月（36 個月＋Wi-Fi 7）",
          ],
          [
            "私樓 2500M",
            "例子：約 HK$148–149／月；影視會籍例子 HK$178／36 個月",
            "約 HK$178／月（36 個月＋Wi-Fi 7）；綑綁方案約 HK$244／月",
          ],
          [
            "村屋",
            "特選 2000M 約 HK$229／月（24 個月）；1000M 約 HK$378／月（27 個月）；特選 2500M 約 HK$258／月",
            "1000M 約 HK$278／月（24 或 36 個月）；2500M 約 HK$376／月",
          ],
        ],
        notes: [
          "表上係站內可見例子，唔係全港保證價。部分香港寬頻價錢屬限時快閃，預約安裝有期限；兩間嘅公屋／私樓計劃通常唔適用於村屋。月費、覆蓋同安裝以電訊商確認為準。來源：[香港寬頻光纖計劃](/plans?cat=broadband&provider=hkbn)、[網上行光纖計劃](/plans?cat=broadband&provider=netvigator)。",
        ],
      },
    },
    answerEn: {
      lead: [],
      cite: `Netvigator is HKT’s consumer home-broadband brand. Sitewide fibre references (all carriers): public / HOS about HK$58–98/month, private about HK$88–109/month. ${VILLAGE_SPECIFIED_ADDRESS_CITE_EN} That CMHK plan is not part of this two-carrier comparison. In November 2026, this page only compares HKBN and Netvigator: public / HOS and private 1000M is about HK$98/month for HKBN (24 or 36 months) and about HK$108/month for Netvigator (36 months plus a router). Village houses are a separate set: Netvigator village 1000M is about HK$278/month, and the HKBN selected village 2000M example is about HK$229/month (HKBN village 1000M is about HK$378/month for 27 months). HK$108 is only the Netvigator public / private 1000M example, not the sitewide private-housing reference. HK$229 is only the HKBN selected village 2000M example, not the sitewide village starting fee. The carrier confirms the monthly fee, coverage and installation.`,
      afterCite: [
        "When you compare an HKBN plan with a Netvigator plan, do not use one territory-wide price. Both quote by housing type and speed, so the monthly fee, contract length and what is included can differ across public housing and HOS, private flats, and village houses. The sections below separate the fee, the plan and the company, then one exit opens fibre plans for your housing type.",
      ],
      table: {
        caption: "Housing type and speed: examples listed on this site (November 2026)",
        headers: ["Housing / speed", "HKBN (listed example)", "Netvigator (listed example)"],
        rows: [
          [
            "Public / HOS 1000M",
            "Example: about HK$98/month (36 months with Wi-Fi 7, or a 24-month flash offer)",
            "about HK$108/month (36 months + router); HK$128/month (36 months + Wi-Fi 6)",
          ],
          [
            "Private 1000M",
            "Example: about HK$98/month (same as above; also HK$109 for 24 months)",
            "about HK$108/month (36 months + router); bundled plans about HK$186–198/month",
          ],
          [
            "Public / HOS 2500M",
            "about HK$148–158/month (24/36-month flash examples)",
            "about HK$158/month (36 months + Wi-Fi 7)",
          ],
          [
            "Private 2500M",
            "Example: about HK$148–149/month; a TV-membership example is HK$178 for 36 months",
            "about HK$178/month (36 months + Wi-Fi 7); a bundled plan about HK$244/month",
          ],
          [
            "Village",
            "selected 2000M about HK$229/month (24 months); 1000M about HK$378/month (27 months); selected 2500M about HK$258/month",
            "1000M about HK$278/month (24 or 36 months); 2500M about HK$376/month",
          ],
        ],
        notes: [
          "The table is examples listed on this site, not a territory-wide guaranteed price. Some HKBN prices are limited-time flash offers, and the install booking has a deadline. Public-housing and private-flat plans from either carrier usually do not apply to village houses. The carrier confirms the monthly fee, coverage and installation. Sources: [HKBN fibre plans](/plans?cat=broadband&provider=hkbn), [Netvigator fibre plans](/plans?cat=broadband&provider=netvigator).",
        ],
      },
    },
    related: [
      "fiber",
      "public-hos-fees",
      "private-1000-fees",
      "village",
      "1000m-or-2500m",
      "contract-fees",
    ],
    plans: [
      {
        href: "/plans?cat=broadband",
        label: "按樓類睇光纖計劃",
        labelEn: "Compare fibre by housing type",
      },
    ],
    body: [
      {
        heading: "點樣睇呢張表",
        paragraphs: [
          "對價時，要同一樓類、同一速率一齊睇，再連合約期、路由器同快閃期限。村屋係另一套，唔好用公屋或者私樓價去估。HK$108 同 HK$229 只係表上例子，唔好當成全站私樓或者村屋參考。想先分樓類，可以睇 [香港光纖點揀](/guides/fiber)。",
        ],
      },
      {
        heading: "月費比較",
        paragraphs: [
          "公居屋要同一樓類、同一速率先對。香港寬頻呢欄有時係限時快閃；網上行會標明路由器或者 Wi-Fi。先睇上面張表，更完整嘅公居屋例子見 [公屋／居屋 1000M 參考月費](/guides/public-hos-fees)。",
          "私樓選擇通常密啲，標示月費要連綑綁一齊睇，唔好將淨寬頻同綑綁混成一個價。詳細見 [私樓 1000M 參考月費](/guides/private-1000-fees)。",
          "村屋係另一套，通常唔能夠用公屋或者私樓價去估。覆蓋同完工期要因應你條村、條街再問。可以再睇 [村屋光纖點算](/guides/village) 同 [村屋光纖月費表](/guides/village)。",
        ],
        flow: [
          { kind: "h3", text: "公屋／居屋" },
          {
            kind: "p",
            text: "公居屋要同一樓類、同一速率先對。香港寬頻呢欄有時係限時快閃；網上行會標明路由器或者 Wi-Fi。先睇上面張表，更完整嘅公居屋例子見 [公屋／居屋 1000M 參考月費](/guides/public-hos-fees)。",
          },
          { kind: "h3", text: "私樓" },
          {
            kind: "p",
            text: "私樓選擇通常密啲，標示月費要連綑綁一齊睇，唔好將淨寬頻同綑綁混成一個價。詳細見 [私樓 1000M 參考月費](/guides/private-1000-fees)。",
          },
          { kind: "h3", text: "村屋" },
          {
            kind: "p",
            text: "村屋係另一套，通常唔能夠用公屋或者私樓價去估。覆蓋同完工期要因應你條村、條街再問。可以再睇 [村屋光纖點算](/guides/village) 同 [村屋光纖月費表](/guides/village)。",
          },
        ],
      },
      {
        heading: "計劃比較",
        paragraphs: [
          "兩間喺站內可見嘅分別，主要唔係一句速度名，而係合約同配備點配：",
          "常見有 24 個月、36 個月，香港寬頻村屋 1000M 例子仲有 27 個月。愈長愈要問清楚提早終止點計。",
          "有啲月費已包路由器或 Wi-Fi 6／Wi-Fi 7，有啲要分開睇規格。合約後要唔要還機，簽約前問清。",
          "部分香港寬頻價錢屬限時快閃，預約安裝有期限；過咗期就唔好再用表上嗰個快閃價去估。",
          "網上行私樓可見例子會連其他服務一齊報，月費會高過純寬頻卡。要比「淨寬頻」同「綑綁」，要分開兩行計，唔好混成一個價。",
          "多數家庭 1000M 已經夠用；考慮 2500M 之前，可以先睇 [1000M 同 2500M 點揀](/guides/1000m-or-2500m)。",
          "月費以外仲有安裝費、預繳、回贈、免月費月數。條款同雜費見 [月費以外：安裝費、預繳、合約](/guides/contract-fees)。",
        ],
        flow: [
          {
            kind: "p",
            text: "兩間喺站內可見嘅分別，主要唔係一句速度名，而係合約同配備點配：",
          },
          {
            kind: "ul",
            items: [
              "**合約期**：常見有 24 個月、36 個月，香港寬頻村屋 1000M 例子仲有 27 個月。愈長愈要問清楚提早終止點計。",
              "**路由器／Wi-Fi**：有啲月費已包路由器或 Wi-Fi 6／Wi-Fi 7，有啲要分開睇規格。合約後要唔要還機，簽約前問清。",
              "**快閃同安裝期**：部分香港寬頻價錢屬限時快閃，預約安裝有期限；過咗期就唔好再用表上嗰個快閃價去估。",
              "**綑綁**：網上行私樓可見例子會連其他服務一齊報，月費會高過純寬頻卡。要比「淨寬頻」同「綑綁」，要分開兩行計，唔好混成一個價。",
              "**速率**：多數家庭 1000M 已經夠用；考慮 2500M 之前，可以先睇 [1000M 同 2500M 點揀](/guides/1000m-or-2500m)。",
            ],
          },
          {
            kind: "p",
            text: "月費以外仲有安裝費、預繳、回贈、免月費月數。條款同雜費見 [月費以外：安裝費、預繳、合約](/guides/contract-fees)。",
          },
        ],
      },
      {
        heading: "公司比較",
        paragraphs: [
          "網上行係香港電訊（HKT）嘅家居寬頻品牌，服務由 Hong Kong Telecommunications (HKT) Limited 提供。香港寬頻係另一間獨立電訊商，同樣做家居光纖，但兩間唔屬同一集團。",
          "對用家嚟講，分別主要喺報價同配套點組：網上行同一集團仲有流動同媒體服務，所以站內私樓計劃有時會連電話、電視或者其他會籍一齊報。香港寬頻家居計劃多數以寬頻合約同配備為主，部分價錢屬限時快閃，預約安裝有期限。呢啲只係營運同報價方式嘅分別，唔等於邊間覆蓋更廣、安裝更快，或者整體較好。",
          "控股股東係中國移動香港有限公司，仍然獨立上市、分開報價，呢篇比較嘅係香港寬頻家居光纖計劃，唔等同中國移動香港嘅村屋計劃。",
          "呢篇只比較兩間喺齊Quote 站內可見嘅家居光纖計劃，唔係評邊間公司整體較好，亦唔代表覆蓋、安裝期或者售后一定相同。",
          "揀公司時，建議你先確認自己樓類有邊啲計劃，再問：",
          "你個地址實際可唔可以裝、幾時裝到。合約期、終止條款、路由器係送、包用定要還。而家見到嘅價係常規價定限時快閃。有冇綑綁電話、電視或者其他會籍，總支出係幾多。",
          "呢四樣要以電訊商確認為準。站內計劃卡係幫你收窄，唔取代落單前嘅確認。",
        ],
        flow: [
          {
            kind: "p",
            text: "網上行係香港電訊（HKT）嘅家居寬頻品牌，服務由 Hong Kong Telecommunications (HKT) Limited 提供。香港寬頻係另一間獨立電訊商，同樣做家居光纖，但兩間唔屬同一集團。",
          },
          {
            kind: "p",
            text: "對用家嚟講，分別主要喺報價同配套點組：網上行同一集團仲有流動同媒體服務，所以站內私樓計劃有時會連電話、電視或者其他會籍一齊報。香港寬頻家居計劃多數以寬頻合約同配備為主，部分價錢屬限時快閃，預約安裝有期限。呢啲只係營運同報價方式嘅分別，唔等於邊間覆蓋更廣、安裝更快，或者整體較好。",
          },
          {
            kind: "p",
            text: "控股股東係中國移動香港有限公司，仍然獨立上市、分開報價，呢篇比較嘅係香港寬頻家居光纖計劃，唔等同中國移動香港嘅村屋計劃。",
          },
          {
            kind: "p",
            text: "呢篇只比較兩間喺齊Quote 站內可見嘅家居光纖計劃，唔係評邊間公司整體較好，亦唔代表覆蓋、安裝期或者售后一定相同。",
          },
          { kind: "p", text: "揀公司時，建議你先確認自己樓類有邊啲計劃，再問：" },
          {
            kind: "ol",
            items: [
              "你個地址實際可唔可以裝、幾時裝到",
              "合約期、終止條款、路由器係送、包用定要還",
              "而家見到嘅價係常規價定限時快閃",
              "有冇綑綁電話、電視或者其他會籍，總支出係幾多",
            ],
          },
          {
            kind: "p",
            text: "呢四樣要以電訊商確認為準。站內計劃卡係幫你收窄，唔取代落單前嘅確認。",
          },
        ],
      },
      {
        heading: "下一步：按樓類睇光纖計劃",
        paragraphs: [
          "對完表，下一步係揀自己樓類，睇而家仲有邊啲光纖計劃。",
          "呢頁只留一個出口：[按樓類睇光纖計劃](/plans?cat=broadband)。入去之後可以再篩香港寬頻或者網上行。",
        ],
      },
    ],
    bodyEn: [
      {
        heading: "How to read this table",
        paragraphs: [
          "Compare the same housing type and the same speed, then the contract length, the router and any flash deadline. A village house is a separate set. Do not treat HK$108 or HK$229 as a sitewide private or village reference. For why housing type comes first, see [how to choose Hong Kong fibre](/guides/fiber).",
        ],
      },
      {
        heading: "Monthly fees",
        paragraphs: [
          "For public housing and HOS, compare the same housing type and the same speed. The HKBN column is sometimes a flash offer; Netvigator labels the router or Wi-Fi. Read the table above. A fuller public / HOS set is in [public / HOS 1000M reference fees](/guides/public-hos-fees).",
          "Private flats usually have more combinations, so read a bundle with the labelled fee. Do not fold broadband-only and a bundle into one price. Detail: [private 1000M reference fees](/guides/private-1000-fees).",
          "A village house is a separate set. Do not estimate it with a public-housing or private-flat price. Coverage and how long the install takes depend on the village and the street. See [village fibre](/guides/village) and the [village fibre fee table](/guides/village).",
        ],
        flow: [
          { kind: "h3", text: "Public housing / HOS" },
          {
            kind: "p",
            text: "For public housing and HOS, compare the same housing type and the same speed. The HKBN column is sometimes a flash offer; Netvigator labels the router or Wi-Fi. Read the table above. A fuller public / HOS set is in [public / HOS 1000M reference fees](/guides/public-hos-fees).",
          },
          { kind: "h3", text: "Private" },
          {
            kind: "p",
            text: "Private flats usually have more combinations, so read a bundle with the labelled fee. Do not fold broadband-only and a bundle into one price. Detail: [private 1000M reference fees](/guides/private-1000-fees).",
          },
          { kind: "h3", text: "Village" },
          {
            kind: "p",
            text: "A village house is a separate set. Do not estimate it with a public-housing or private-flat price. Coverage and how long the install takes depend on the village and the street. See [village fibre](/guides/village) and the [village fibre fee table](/guides/village).",
          },
        ],
      },
      {
        heading: "Plans",
        paragraphs: [
          "The listed difference is less about the speed name than how the contract and the equipment are paired.",
          "Common terms are 24 months and 36 months. The HKBN village 1000M example also has 27 months. The longer the term, the more you should ask how early termination is counted.",
          "Some fees already include a router or Wi-Fi 6 / Wi-Fi 7. Others need the spec read separately. Ask before you sign whether the router is returned after the contract.",
          "Some HKBN prices are limited-time flash offers, and the install booking has a deadline. After that deadline, do not keep using the flash price on the table.",
          "Listed Netvigator private examples can be quoted with other services, and that fee is higher than a broadband-only card. Compare “broadband only” and “bundle” on separate lines.",
          "1000M is enough for most homes. Before you look at 2500M, see [1000M or 2500M](/guides/1000m-or-2500m).",
          "Beyond the monthly fee there can be an install fee, prepay, rebates and free months. Terms and extras: [beyond the monthly fee: install, prepay, contract](/guides/contract-fees).",
        ],
        flow: [
          {
            kind: "p",
            text: "The listed difference is less about the speed name than how the contract and the equipment are paired:",
          },
          {
            kind: "ul",
            items: [
              "**Contract length**: 24 months and 36 months are common. The HKBN village 1000M example also has 27 months. The longer the term, the more you should ask how early termination is counted.",
              "**Router / Wi-Fi**: some fees already include a router or Wi-Fi 6 / Wi-Fi 7. Others need the spec read separately. Ask before you sign whether the router is returned after the contract.",
              "**Flash offers and the install window**: some HKBN prices are limited-time flash offers, and the install booking has a deadline. After that deadline, do not keep using the flash price on the table.",
              "**Bundles**: listed Netvigator private examples can be quoted with other services, and that fee is higher than a broadband-only card. Compare “broadband only” and “bundle” on separate lines. Do not fold them into one price.",
              "**Speed**: 1000M is enough for most homes. Before you look at 2500M, see [1000M or 2500M](/guides/1000m-or-2500m).",
            ],
          },
          {
            kind: "p",
            text: "Beyond the monthly fee there can be an install fee, prepay, rebates and free months. Terms and extras: [beyond the monthly fee: install, prepay, contract](/guides/contract-fees).",
          },
        ],
      },
      {
        heading: "The companies",
        paragraphs: [
          "Netvigator is the home-broadband brand of HKT (Hong Kong Telecommunications). The service is provided by Hong Kong Telecommunications (HKT) Limited. HKBN is a separate carrier that also offers home fibre, and the two are not in the same group.",
          "For a household, the difference is mainly how the quote and the extras are put together. Netvigator’s group also has mobile and media services, so private-flat plans listed here are sometimes quoted with a phone line, TV or another membership. HKBN home plans are mostly a broadband contract and the equipment, and some prices are limited-time flash offers with an install-booking deadline. That is a difference in how they operate and quote. It does not mean one has wider coverage, a faster install, or is better overall.",
          "The controlling shareholder is China Mobile Hong Kong Company Limited. HKBN remains separately listed and separately quoted. This page compares HKBN home fibre plans. That is not the same as China Mobile Hong Kong’s village plans.",
          "This page only compares the home fibre plans from the two that are visible on ChaiQuote. It does not rank either company overall, and it does not mean coverage, install timing or after-sales are the same.",
          "When you choose a company, confirm which plans exist for your housing type, then ask:",
          "Whether your address can actually be installed, and when. The contract length, termination terms, and whether the router is a gift, included, or returned. Whether the price you see is the regular price or a limited-time flash offer. Whether phone, TV or another membership is bundled, and what the total outlay is.",
          "The carrier confirms those four points. Plan cards on this site narrow the list. They do not replace that check before you order.",
        ],
        flow: [
          {
            kind: "p",
            text: "Netvigator is the home-broadband brand of HKT (Hong Kong Telecommunications). The service is provided by Hong Kong Telecommunications (HKT) Limited. HKBN is a separate carrier that also offers home fibre, and the two are not in the same group.",
          },
          {
            kind: "p",
            text: "For a household, the difference is mainly how the quote and the extras are put together. Netvigator’s group also has mobile and media services, so private-flat plans listed here are sometimes quoted with a phone line, TV or another membership. HKBN home plans are mostly a broadband contract and the equipment, and some prices are limited-time flash offers with an install-booking deadline. That is a difference in how they operate and quote. It does not mean one has wider coverage, a faster install, or is better overall.",
          },
          {
            kind: "p",
            text: "The controlling shareholder is China Mobile Hong Kong Company Limited. HKBN remains separately listed and separately quoted. This page compares HKBN home fibre plans. That is not the same as China Mobile Hong Kong’s village plans.",
          },
          {
            kind: "p",
            text: "This page only compares the home fibre plans from the two that are visible on ChaiQuote. It does not rank either company overall, and it does not mean coverage, install timing or after-sales are the same.",
          },
          {
            kind: "p",
            text: "When you choose a company, confirm which plans exist for your housing type, then ask:",
          },
          {
            kind: "ol",
            items: [
              "Whether your address can actually be installed, and when",
              "The contract length, the termination terms, and whether the router is a gift, included, or returned",
              "Whether the price you see is the regular price or a limited-time flash offer",
              "Whether phone, TV or another membership is bundled, and what the total outlay is",
            ],
          },
          {
            kind: "p",
            text: "The carrier confirms those four points. Plan cards on this site narrow the list. They do not replace that check before you order.",
          },
        ],
      },
      {
        heading: "Next: fibre plans by housing type",
        paragraphs: [
          "After the table, the next step is to pick your housing type and see which fibre plans are listed now.",
          "This page keeps one exit: [compare fibre by housing type](/plans?cat=broadband). You can filter HKBN or Netvigator after that.",
        ],
      },
    ],
    faq: [
      {
        q: "同一句 1000M，點解兩間價唔同？",
        a: "樓類、合約期、路由器同係唔係快閃／綑綁，都會令標示月費唔一樣。要用同一樓類、同一速率先對。",
      },
      {
        q: "村屋可唔可以用公屋或者私樓價？",
        a: "通常唔得。兩間嘅公屋／私樓計劃通常唔適用於村屋，要分開睇村屋計劃。",
      },
      {
        q: "可唔可以話邊間一定平啲？",
        a: "唔可以。地址、快閃期限同安裝條件都會變。用你樓類嘅計劃卡先對。",
      },
      {
        q: "香港邊間寬頻好？",
        a: "唔可以一句話斷定邊間好。要先分樓類同地址覆蓋，再用同一樓類、同一速率嘅牌面月費並排，必要時自己計真實平均月費同安裝期。呢頁只比較香港寬頻同網上行嘅計劃同公司資料，唔係全港排名，亦唔保證邊間適合你個地址。",
      },
    ],
    faqEn: [
      {
        q: "Why do the two 1000M fees differ?",
        a: "Housing type, contract length, the router, and whether the price is a flash offer or a bundle all change the labelled fee. Compare the same housing type and the same speed.",
      },
      {
        q: "Can a village house use a public-housing or private-flat price?",
        a: "Usually no. Public-housing and private-flat plans from either carrier usually do not apply to village houses. Read the village plans separately.",
      },
      {
        q: "Can you say one is always the lower fee?",
        a: "No. The address, the flash deadline and the install conditions can change. Use the plan card for your housing type.",
      },
    ],
  },
  ...CARRIER_PLAN_GUIDES,
];

export const GUIDE_CATEGORY_META = [
  {
    id: "fiber" as const,
    label: "光纖寬頻",
    labelEn: "Fibre",
    slug: "fiber",
    image: "/images/cat-broadband.jpg",
    planCat: "broadband" as const,
  },
  {
    id: "home5g" as const,
    label: "5G 家居",
    labelEn: "5G home",
    slug: "home5g",
    image: "/images/cat-home5g.jpg",
    planCat: "home5g" as const,
  },
  {
    id: "mobile" as const,
    label: "手機月費",
    labelEn: "Mobile",
    slug: "mobile",
    image: "/images/cat-mobile.jpg",
    planCat: "mobile" as const,
  },
  {
    id: "business" as const,
    label: "商業寬頻",
    labelEn: "Business",
    slug: "business",
    image: "/images/cat-business.jpg",
    planCat: "business" as const,
  },
];
