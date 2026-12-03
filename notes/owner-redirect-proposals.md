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
