# 預覽建議（未上線、未加 301）

這份筆記只給站主批。它不是公開頁，沒有路由，也沒有改 `vercel.json`。下面的網址都是倉庫裡已經存在的路徑。

## `/guides` 重疊舊文合併 301 建議表

| 舊網址 | 建議目標 | 依據 | 今次 |
| --- | --- | --- | --- |
| `/guides/is-1000m-enough` | `/guides/1000m-or-2500m` | `src/lib/guide-redirects.ts` 同 `vercel.json` 已經 301 | 已上線，今次唔改 |
| `/guides/village-fees` | `/guides/village` | 同上 | 已上線，今次唔改 |
| `/guides/village-cmhk` | `/guides/village` | 同上 | 已上線，今次唔改 |
| `/guides/village-onsite` | `/guides/village` | 同上 | 已上線，今次唔改 |
| `/guides/village-5g-test` | `/guides/village` | 同上 | 已上線，今次唔改 |
| `/guides/shop-broadband` | `/guides/business` | 兩篇都係店舖／寫字樓寬頻。`shop-broadband` 標題係「店舖／寫字樓申請寬頻清單」；`business` 標題係「香港商業寬頻點揀：店舖同寫字樓唔好用家居計劃」 | 建議 301，今次未加 |
| `/guides/home-broadband-2026` | 暫不指向 `/guides/hk-telecom-broadband-price-comparison` | 2027 懶人包仍然叫 2026 表做六大電訊 1000M 牌面快照，並連去 `/guides/home-broadband-2026`。而家 301 會拆走呢張快照 | 建議保留兩個網址，等總表自己載到六大電訊表先再考慮 |

## `/estates` 單幢公屋樓名歸併母屋邨方案

`parentEstate()` 已經連到母屋邨嘅公屋「樓／閣」頁，而家由 `publicHousingBlockRedirects()` 去母頁。今次唔加新 301。

下面係目錄別名寫明屬於另一個已有屋苑頁、但 `parentEstate()` 未連上、所以仍然係獨立網址嘅單幢名。

| 單幢名 | 而家網址 | 建議母頁 | 母頁網址 | 目錄依據 | 而家 |
| --- | --- | --- | --- | --- | --- |
| 樂嶺樓 | `/estates/lok-ling-house` | 樂嶺都匯 | `/estates/lok-ling-hub` | 別名有「樂嶺都匯樂嶺樓」「樂嶺都匯第1座」 | 可索引，未有 301 |
| 盛頤居 | `/estates/shing-yee-residence` | 樂嶺都匯 | `/estates/lok-ling-hub` | 別名有「樂嶺都匯盛頤居」「樂嶺都匯第2座」 | noindex，仍然係自己個網址 |

未有母頁網址，所以唔建議造 301（唔發明網址）：

| 名稱 | 而家網址 | 點解未歸併 |
| --- | --- | --- |
| 樂啟樓 | `/estates/delight-tower` | 別名寫「樂啟都匯樂啟樓」，目錄冇「樂啟都匯」屋苑頁 |
| 樂真樓 | `/estates/lok-chun-lau` | 別名寫「樂啟都匯樂真樓」，同樣冇母頁 |
| 漁映樓 | `/estates/yue-ying-lau` | 目錄冇母屋邨 |
| 觀龍樓 | `/estates/kwun-lung-lau` | 目錄冇母屋邨 |
| 康達閣 | `/estates/hong-tat-court-block` | 目錄冇母屋邨 |
| 康智閣 | `/estates/hong-chi-court-block` | 目錄冇母屋邨 |

善樓 `/estates/the-good-house` 今次改標做過渡性房屋，唔係公屋樓座，唔歸入母屋邨。

## `/guides` 40 篇重疊 301 建議表

目錄而家 45 篇。5 篇已經 301，其餘 40 篇仍然係活頁。今次唔加新 301，亦唔刪網址。

### 1000M 同 2500M

| 文章 | 網址 | 建議 |
| --- | --- | --- |
| 1000M 夠唔夠？幾時先要 2500M | `/guides/is-1000m-enough` | 已 301 去 `/guides/1000m-or-2500m`。今次唔改 |
| 1000M 同 2500M 寬頻點揀 | `/guides/1000m-or-2500m` | 保留。呢篇係上面舊文嘅目標 |

### 村屋系列

| 文章 | 網址 | 建議 |
| --- | --- | --- |
| 村屋光纖點算：邊間有、幾多錢 | `/guides/village` | 保留。村屋系列嘅目標頁 |
| 村屋光纖月費幾多？站內列出參考 | `/guides/village-fees` | 已 301 去 `/guides/village` |
| 村屋光纖新選擇：中國移動香港 1000M | `/guides/village-cmhk` | 已 301 去 `/guides/village` |
| 村屋寬頻：實地視察同現場測 5G | `/guides/village-onsite` | 已 301 去 `/guides/village` |
| 村屋 5G 家居實測：訊號同速度注意事項 | `/guides/village-5g-test` | 已 301 去 `/guides/village` |

### 其餘活頁

| 文章 | 網址 | 建議 |
| --- | --- | --- |
| 店舖／寫字樓申請寬頻清單 | `/guides/shop-broadband` | 建議日後 301 去 `/guides/business`。兩篇都係店舖／寫字樓。今次未加 |
| 2026 家居寬頻 1000M：六大電訊商參考月費比較 | `/guides/home-broadband-2026` | 同 2027 懶人包重疊，但懶人包仍然連住呢張快照。暫不 301 |
| 2027 香港電訊及寬頻月費比較懶人包 | `/guides/hk-telecom-broadband-price-comparison` | 保留 |
| 香港光纖點揀：先分樓類，再睇月費 | `/guides/fiber` | 保留。同 2026 表、公居屋表、私樓表分工，唔合併 |
| 公屋居屋寬頻分別 | `/guides/public-vs-hos` | 保留。同 `/guides/public-hos-fees` 一問分別、一問月費 |
| 公屋／居屋 1000M 常見參考月費幾多？ | `/guides/public-hos-fees` | 保留 |
| 私樓 1000M 常見參考月費幾多？ | `/guides/private-1000-fees` | 保留 |
| 5G家居定光纖 | `/guides/fiber-vs-5g` | 保留。同 `/guides/home5g`、`/guides/fiber` 唔係同一篇 |
| 香港 5G 家居點揀：免拉線，速度視現場 | `/guides/home5g` | 保留 |
| 5G 家居寬頻數據上限同公平使用點睇 | `/guides/home5g-data-cap` | 保留 |
| 香港手機月費點揀：先分本地、5G、大灣區 | `/guides/mobile` | 保留 |
| 大灣區數據：邊度用、點計、點避免額外費 | `/guides/gba-mobile` | 保留。係手機篇嘅專題，唔合併 |
| 香港商業寬頻點揀：店舖同寫字樓唔好用家居計劃 | `/guides/business` | 保留。`/guides/shop-broadband` 嘅建議目標 |
| 月費以外：安裝費、預繳、合約 | `/guides/contract-fees` | 保留。同總成本篇一問雜費、一問計法 |
| 寬頻合約總成本點計：標示月費同實際平均月費 | `/guides/broadband-total-cost` | 保留 |
| 2027 轉台寬頻：完約日、先裝後停、先安裝後生效 | `/guides/switch-broadband` | 保留 |
| 搬屋寬頻點做：舊約、搬遷費同新裝 | `/guides/move-broadband` | 保留。搬屋同轉台唔係同一篇 |
| 寬頻續約點做：新客價同續約價點計 | `/guides/broadband-renewal` | 保留 |
| 寬頻提早終止合約點計違約金 | `/guides/early-termination` | 保留 |
| 攜號轉台點樣做，先唔會斷線 | `/guides/port-in` | 保留。手機攜號，唔係寬頻轉台 |
| 香港寬頻 vs 網上行：月費、計劃同公司比較 | `/guides/hkbn-vs-netvigator` | 保留 |
| 2027 新入伙屋苑寬頻：收樓時間表同拉線避伏 | `/guides/new-estate-intake-broadband-timeline` | 保留 |
| 齊Quote 點用屋苑篩？ | `/guides/estate-filter` | 保留 |
| 香港邊間寬頻最穩？打機同在家工作點揀 | `/guides/broadband-stability` | 保留 |
| 舊樓同唐樓寬頻點算：冇光纖有咩選擇 | `/guides/old-building-broadband` | 保留 |
| 手機 + 寬頻組合優惠點計最抵 | `/guides/mobile-broadband-bundle` | 保留 |
| 寬頻路由器點揀：Wi-Fi 6／Wi-Fi 7 值唔值得 | `/guides/router-wifi` | 保留 |
| 10G 寬頻值唔值得用？適合邊類人 | `/guides/10g-broadband` | 保留 |
| 學生寬頻同手機計劃點揀最抵 | `/guides/student-plans` | 保留 |
| 長者寬頻優惠有邊間？月費幾多 | `/guides/elderly-broadband` | 保留 |
| 香港 2.3 GHz 頻譜拍賣結果：對 5G 容量有咩影響 | `/guides/spectrum-2-3ghz` | 保留 |
| 天水圍寬頻點揀：先分公屋、居屋、嘉湖 | `/guides/tin-shui-wai` | 保留。地區篇，唔同區唔合併 |
| 沙田寬頻點揀：第一城、瀝源邨同馬鞍山要分開 | `/guides/sha-tin` | 保留 |
| 將軍澳寬頻點揀：康城、坑口、寶林要分樓類 | `/guides/tseung-kwan-o` | 保留 |
| 元朗寬頻點揀：公屋、居屋同私樓分開睇 | `/guides/yuen-long` | 保留 |
| 屯門寬頻點揀：先分樓類再比較月費 | `/guides/tuen-mun` | 保留 |
| 觀塘／九龍灣寬頻點揀：先分樓類 | `/guides/kwun-tong` | 保留 |
| 馬鞍山寬頻點揀：私樓同公屋分別 | `/guides/ma-on-shan` | 保留 |

活頁 40 篇加已 301 嘅 5 篇，合共 45。建議新 301 只有 `/guides/shop-broadband` → `/guides/business`。其餘活頁保留。
