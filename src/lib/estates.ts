import type { Housing } from "@/lib/plans";
import { districtEnglishName } from "./district-names.ts";
import { EXTRA_RAW } from "./estate-extra-raw.ts";
import { PRH_BLOCKS_RAW } from "./estate-prh-blocks-raw.ts";
import { MESSAGES, type Locale, type MessageKey } from "./messages.ts";
import { VILLAGE_RAW } from "./estate-village-raw.ts";
import { toTraditional } from "./zh-s2t.ts";

export type Estate = {
  name: string;
  aliases: string[];
  district: string;
  housing: Housing;
  area?: string;
  /** Rebuilding / demolished / coverage unknown — UI may only say 覆蓋需查核. */
  coverageCheck?: boolean;
  /** Street / door plate, used for display and address matching. */
  street?: string;
};

const HOUSING_VALUES: Housing[] = ["public", "hos", "private", "village"];

function isKnownHousing(value: string): value is Housing {
  return HOUSING_VALUES.includes(value as Housing);
}

const RAW = `
華富邨|華富,華富一邨,華富二邨,Wah Fu,Wah Fu Estate|南區|public
華貴邨|華貴,Wah Kwai,Wah Kwai Estate|南區|public
利東邨|利東,Lei Tung,Lei Tung Estate|南區|public
石排灣邨|石排灣,Shek Pai Wan,Shek Pai Wan Estate|南區|public
鴨脱洲邨|鴨脱洲,Ap Lei Chau Estate|南區|public
漁灣邨|漁灣,Yue Wan,Yue Wan Estate|東區|public
小西灣邨|小西灣,Siu Sai Wan,Siu Sai Wan Estate|東區|public
興東邨|興東,Hing Tung,Hing Tung Estate|東區|public
愛東邨|愛東,Oi Tung,Oi Tung Estate|東區|public
興華邨|興華,興華一邨,興華二邨,Hing Wah,Hing Wah Estate|東區|public
柴灣邨|柴灣,Chai Wan Estate|東區|public
健康村|北角健康村,Healthy Village|東區|public
模範邨|模範,Model Housing,Model Housing Estate|東區|public
西環邨|西環,Sai Wan Estate|中西區|public
觀塘邨|觀塘,Kwun Tong Estate|觀塘|public
秀茂坪邨|秀茂坪,Sau Mau Ping,Sau Mau Ping Estate|觀塘|public
秀茂坪南邨|秀茂坪南,Sau Mau Ping South,Sau Mau Ping (South) Estate|觀塘|public
順天邨|順天,Shun Tin,Shun Tin Estate|觀塘|public
順安邨|順安,Shun On,Shun On Estate|觀塘|public
牛頭角上邨|牛頭角上,Upper Ngau Tau Kok,Upper Ngau Tau Kok Estate|觀塘|public
牛頭角下邨|牛頭角下,Lower Ngau Tau Kok,Lower Ngau Tau Kok Estate|觀塘|public
彩霞邨|彩霞,Choi Ha,Choi Ha Estate|觀塘|public
啟業邨|啟業,Kai Yip,Kai Yip Estate|觀塘|public
坪石邨|坪石,Ping Shek,Ping Shek Estate|觀塘|public
彩虹邨|彩虹,Choi Hung,Choi Hung Estate|黃大仙|public
黃大仙下邨|黃大仙下,黃大仙下（一）邨,黃大仙下邨一區,黃大仙下二邨,黃大仙下（二）邨,黃大仙下(二)邨,Lower Wong Tai Sin,Lower Wong Tai Sin Estate|黃大仙|public
黃大仙上邨|黃大仙上,Upper Wong Tai Sin,Upper Wong Tai Sin Estate|黃大仙|public
竹園北邨|竹園北,Chuk Yuen North,Chuk Yuen (North) Estate|黃大仙|public
竹園南邨|竹園南,Chuk Yuen South,Chuk Yuen South Estate|黃大仙|public
慈雲山邨|慈雲山,Tsz Wan Shan|黃大仙|public
慈樂邨|慈樂,Tsz Lok,Tsz Lok Estate|黃大仙|public
東頭邨|東頭,東頭二邨,東頭(二)邨,東頭（二）邨,Tung Tau,Tung Tau Estate,Tung Tau II Estate|黃大仙|public
美東邨|美東,Mei Tung,Mei Tung Estate|黃大仙|public
東匯邨|東匯,Tung Wui,Tung Wui Estate|黃大仙|public
美東樓|美東樓,Mei Tung House,美東邨美東樓,東頭邨美東樓|黃大仙|public||check
美寶樓|美寶,Mei Po House,美東邨美寶樓|黃大仙|public||check
美仁樓|美仁,Mei Yan House,美東邨美仁樓|黃大仙|public
美德樓|美德,Mei Tak House,美東邨美德樓|黃大仙|public
康東樓|康東,Hong Tung House,東頭邨康東樓|黃大仙|public
裕東樓|裕東,Yu Tung House,東頭邨裕東樓|黃大仙|public
耀東樓|耀東,Yiu Tung House,東頭邨耀東樓|黃大仙|public
富東樓|富東,Fu Tung House,東頭邨富東樓|黃大仙|public
泰東樓|泰東,Tai Tung House,東頭邨泰東樓|黃大仙|public
欣東樓|欣東,Yan Tung House,東頭邨欣東樓|黃大仙|public
逸東樓|逸東樓,Yat Tung House,東頭邨逸東樓|黃大仙|public
盈東樓|盈東,Ying Tung House,東頭邨盈東樓|黃大仙|public
柏東樓|柏東,Pak Tung House,東頭邨柏東樓|黃大仙|public
偉東樓|偉東,Wai Tung House,東頭邨偉東樓|黃大仙|public
榮東樓|榮東,Wing Tung House,東頭邨榮東樓|黃大仙|public
振東樓|振東,Chun Tung House,東頭邨振東樓|黃大仙|public
貴東樓|貴東,Kwai Tung House,東頭邨貴東樓|黃大仙|public
彩東樓|彩東,Choi Tung House,東頭邨彩東樓|黃大仙|public
興東樓|興東樓,Hing Tung House,東頭邨興東樓|黃大仙|public
祥東樓|祥東,Cheung Tung House,東頭邨祥東樓|黃大仙|public
旺東樓|旺東,Wong Tung House,東頭邨旺東樓|黃大仙|public
安東樓|安東,On Tung House,東頭邨安東樓|黃大仙|public
茂東樓|茂東,Mau Tung House,東頭邨茂東樓|黃大仙|public
盛東樓|盛東,Shing Tung House,東頭邨盛東樓|黃大仙|public
東頭村|東頭村,Tung Tau Village,Tung Tau Tsuen,元朗東頭村,十八鄉東頭村|元朗|village|十八鄉
樂富邨|樂富,Lok Fu,Lok Fu Estate|黃大仙|public
宏康樓|Wang Hong House,樂富邨宏康樓|黃大仙|public
宏樂樓|Wang Lok House,樂富邨宏樂樓|黃大仙|public
宏順樓|Wang Shun House,樂富邨宏順樓|黃大仙|public
宏達樓|Wang Tat House,樂富邨宏達樓|黃大仙|public
宏逸樓|Wang Yat House,樂富邨宏逸樓|黃大仙|public
宏旭樓|Wang Yuk House,樂富邨宏旭樓|黃大仙|public
樂東樓|Lok Tung House,樂富邨樂東樓|黃大仙|public
樂民樓|Lok Man House,樂富邨樂民樓|黃大仙|public
樂謙樓|Lok Him House,樂富邨樂謙樓|黃大仙|public
樂翠樓|Lok Tsui House,樂富邨樂翠樓|黃大仙|public
樂泰樓|Lok Tai House,樂富邨樂泰樓|黃大仙|public
彩雲邨|彩雲,彩雲一邨,彩雲二邨,Choi Wan,Choi Wan Estate|黃大仙|public
橫頭碡邨|橫頭碡,Wang Tau Hom,Wang Tau Hom Estate|黃大仙|public
石硝尾邨|石硝尾,Shek Kip Mei,Shek Kip Mei Estate|深水埗|public
白田邨|白田,Pak Tin,Pak Tin Estate|深水埗|public
李鄭屋邨|李鄭屋,Lei Cheng Uk,Lei Cheng Uk Estate|深水埗|public
蘇屋邨|蘇屋,So Uk,So Uk Estate|深水埗|public
長沙灣邨|長沙灣,Cheung Sha Wan Estate|深水埗|public
南山邨|南山,Nam Shan,Nam Shan Estate|深水埗|public
麗閣邨|麗閣,Lai Kok,Lai Kok Estate|深水埗|public
海麗邨|海麗,Hoi Lai,Hoi Lai Estate|深水埗|public
海達邨|海達,Hoi Tat,Hoi Tat Estate|深水埗|public
富昌邨|富昌,Fu Cheong,Fu Cheong Estate|深水埗|public
元州邨|元州,Un Chau,Un Chau Estate|深水埗|public
紅碡邨|紅碡,Hung Hom Estate|九龍城|public
何文田邨|何文田,Ho Man Tin Estate|九龍城|public
愛民邨|愛民,Oi Man,Oi Man Estate|九龍城|public
家維邨|家維,Ka Wai|九龍城|public
馬頭圍邨|馬頭圍,Ma Tau Wai,Ma Tau Wai Estate|九龍城|public
樂民新村|樂民,Lok Man|九龍城|public
彩虹道邨|彩虹道,Choi Hung Road Estate|黃大仙|public
大坑東邨|大坑東,Tai Hang Tung,Tai Hang Tung Estate|深水埗|public
大坑西邨|大坑西,大坑西新邨,Tai Hang Sai|深水埗|public
梨木樹邨|梨木樹,梨木樹一邨,梨木樹二邨,Lei Muk Shue,Lei Muk Shue Estate|荃灣|public
麗瑤邨|麗瑤,Lai Yiu,Lai Yiu Estate|葵青|public
象山邨|象山,Cheung Shan,Cheung Shan Estate|荃灣|public
福來邨|福來,Fuk Loi,Fuk Loi Estate|荃灣|public
葵芳邨|葵芳,Kwai Fong,Kwai Fong Estate|葵青|public
葵盛東邨|葵盛東,Kwai Shing East,Kwai Shing East Estate|葵青|public
葵盛西邨|葵盛西,Kwai Shing West,Kwai Shing West Estate|葵青|public
葵涌邨|葵涌,Kwai Chung Estate|葵青|public
石籬邨|石籬,石籬一邨,石籬二邨,Shek Lei,Shek Lei Estate|葵青|public
石蔭邨|石蔭,Shek Yam,Shek Yam Estate|葵青|public
石蔭東邨|石蔭東,Shek Yam East,Shek Yam East Estate|葵青|public
安蔭邨|安蔭,On Yam,On Yam Estate|葵青|public
長安邨|長安,Cheung On,Cheung On Estate|葵青|public
長康邨|長康,Cheung Hong,Cheung Hong Estate|葵青|public
長青邨|長青,Cheung Ching,Cheung Ching Estate|葵青|public
長亨邨|長亨,Cheung Hang,Cheung Hang Estate|葵青|public
青衣邨|青衣,Tsing Yi Estate|葵青|public
長發邨|長發,Cheung Fat,Cheung Fat Estate|葵青|public
長宏邨|長宏,Cheung Wang,Cheung Wang Estate|葵青|public
安定邨|安定,On Ting,On Ting Estate|屯門|public
友愛邨|友愛,Yau Oi,Yau Oi Estate|屯門|public
山景邨|山景,Shan King,Shan King Estate|屯門|public
大興邨|大興,大興上邨,大興下邨,Tai Hing,Tai Hing Estate|屯門|public
良景邨|良景,Leung King,Leung King Estate|屯門|public
田景邨|田景,Tin King,Tin King Estate|屯門|public
寶田邨|寶田,Po Tin,Po Tin Estate|屯門|public
富泰邨|富泰,Fu Tai,Fu Tai Estate|屯門|public
欣田邨|欣田,Yan Tin,Yan Tin Estate|屯門|public
兆康苑|兆康,Siu Hong Court|屯門|hos
兆翠苑|兆翠,Siu Chui Court,Siu Tsui Court|屯門|hos|||恒富街26號
悅湖山莊|悅湖,Yuet Wu Villa|屯門|hos|屯門碼頭||湖秀街2號
悅湖山莊第1座|悅湖山莊1座,Yuet Wu Villa Block 1|屯門|hos|屯門碼頭||湖秀街2號
悅湖山莊第2座|悅湖山莊2座,Yuet Wu Villa Block 2|屯門|hos|屯門碼頭||湖秀街2號
悅湖山莊第3座|悅湖山莊3座,Yuet Wu Villa Block 3|屯門|hos|屯門碼頭||湖秀街2號
悅湖山莊第4座|悅湖山莊4座,Yuet Wu Villa Block 4|屯門|hos|屯門碼頭||湖秀街2號
悅湖山莊第5座|悅湖山莊5座,Yuet Wu Villa Block 5|屯門|hos|屯門碼頭||湖秀街2號
悅湖山莊第6座|悅湖山莊6座,Yuet Wu Villa Block 6|屯門|hos|屯門碼頭||湖秀街2號
悅湖山莊第7座|悅湖山莊7座,Yuet Wu Villa Block 7|屯門|hos|屯門碼頭||湖秀街2號
悅湖山莊第8座|悅湖山莊8座,Yuet Wu Villa Block 8|屯門|hos|屯門碼頭||湖秀街2號
悅湖山莊第9座|悅湖山莊9座,Yuet Wu Villa Block 9|屯門|hos|屯門碼頭||湖秀街2號
悅湖山莊第10座|悅湖山莊10座,Yuet Wu Villa Block 10|屯門|hos|屯門碼頭||湖秀街2號
悅湖山莊第11座|悅湖山莊11座,Yuet Wu Villa Block 11|屯門|hos|屯門碼頭||湖秀街2號
悅湖山莊第12座|悅湖山莊12座,Yuet Wu Villa Block 12|屯門|hos|屯門碼頭||湖秀街2號
悅湖山莊第13座|悅湖山莊13座,Yuet Wu Villa Block 13|屯門|hos|屯門碼頭||湖秀街2號
悅湖山莊第14座|悅湖山莊14座,Yuet Wu Villa Block 14|屯門|hos|屯門碼頭||湖秀街2號
悅湖山莊第15座|悅湖山莊15座,Yuet Wu Villa Block 15|屯門|hos|屯門碼頭||湖秀街2號
天耀邨|天耀,天耀一邨,天耀二邨,Tin Yiu,Tin Yiu Estate|元朗|public|天水圍
天瑞邨|天瑞,天瑞一邨,天瑞二邨,Tin Shui,Tin Shui Estate|元朗|public|天水圍
天慈邨|天慈,Tin Tsz,Tin Tsz Estate|元朗|public|天水圍
天華邨|天華,Tin Wah,Tin Wah Estate|元朗|public|天水圍
天恩邨|天恩,Tin Yan,Tin Yan Estate|元朗|public|天水圍
天恒邨|天恒,Tin Heng,Tin Heng Estate|元朗|public|天水圍
天逸邨|天逸,Tin Yat,Tin Yat Estate|元朗|public|天水圍
天晴邨|天晴,Tin Ching,Tin Ching Estate|元朗|public|天水圍
天澤邨|天澤,Tin Chak,Tin Chak Estate|元朗|public|天水圍
天悅邨|天悅,Tin Yuet,Tin Yuet Estate|元朗|public|天水圍
朗屏邨|朗屏,Long Ping,Long Ping Estate|元朗|public
水邊圍邨|水邊圍,Shui Pin Wai,Shui Pin Wai Estate|元朗|public
天水圍北|天水圍,Tin Shui Wai North|元朗|public|天水圍
天富苑|天富,Tin Fu Court|元朗|hos|天水圍
天盛苑|天盛,Tin Shing Court|元朗|hos|天水圍
天愛苑|天愛,Tin Oi Court|元朗|hos|天水圍
天頌苑|天頌,Tin Chung Court|元朗|hos|天水圍
天麗苑|天麗,Tin Lai Court|元朗|hos|天水圍
天祐苑|天祐,Tin Yau Court|元朗|hos|天水圍
鳳庭苑|鳳庭,Fung Ting Court|元朗|hos
屏欣苑|屏欣,Ping Yan Court|元朗|hos|屏山
宏富苑|宏富,Wang Fu Court|元朗|hos
朗天苑|朗天,Long Tin Court|元朗|hos|屏山||青山公路－屏山段130號
朗松閣|朗松,Long Chung House,朗天苑朗松閣,朗天苑A座|元朗|hos|屏山||青山公路－屏山段130號
朗桃閣|朗桃,Long Tao House,朗天苑朗桃閣,朗天苑B座|元朗|hos|屏山||青山公路－屏山段130號
朗杏閣|朗杏,Long Heng House,朗天苑朗杏閣,朗天苑C座|元朗|hos|屏山||青山公路－屏山段130號
朗風苑|朗風,Long Fung Court|元朗|hos|屏山|覆蓋需查核|朗風街18號
匯熙苑|匯熙,Wui Hei Court|元朗|hos|錦田|覆蓋需查核|錦義路1號
御豪山莊|Park Royale|元朗|private|朗屏||公園北路38號
御景園|Scenic Gardens,公園南路25號御景園,元朗御景園|元朗|private|朗屏||公園南路25號
朗逸豪園|朗逸豪園,Park Villa Ping Shan|元朗|private|屏山
綠悅|綠悅,The Greenery|元朗|private|屏山
天晉|天晉,The Wings|西貢|private|將軍澳
將軍澳中心|將軍澳中心,Park Central|西貢|private|將軍澳
東港城|東港城,East Point City|西貢|private|將軍澳
新都城|新都城,Metro City|西貢|private|將軍澳
慧安園|慧安園,Well On Garden|西貢|private|將軍澳
廣明苑|廣明,廣明苑,Kwong Ming Court|西貢|hos|將軍澳
影輝苑|影輝,Ying Fai Court|西貢|hos|將軍澳|覆蓋需查核|影業路16號
英明苑|英明,Ying Ming Court|西貢|hos|將軍澳
唐明苑|唐明,Tong Ming Court|西貢|hos|將軍澳
尚德邨|尚德,Sheung Tak,Sheung Tak Estate|西貢|public|將軍澳
怡明邨|怡明,Yi Ming,Yee Ming Estate|西貢|public|將軍澳
日出康城|康城,LOHAS Park,Lohas Park|西貢|private|將軍澳
維景灣畔|維景灣畔,Ocean Shores|西貢|private|將軍澳
厚德邨|厚德,Hau Tak,Hau Tak Estate|西貢|public|將軍澳
明德邨|明德,Ming Tak,Ming Tak Estate|西貢|public|將軍澳
景林邨|景林,King Lam,King Lam Estate|西貢|public|將軍澳
寶林邨|寶林,Po Lam,Po Lam Estate|西貢|public|將軍澳
翠林邨|翠林,Tsui Lam,Tsui Lam Estate|西貢|public|將軍澳
坑口邨|坑口,Hang Hau|西貢|public|將軍澳
健明邨|健明,Kin Ming,Kin Ming Estate|西貢|public|將軍澳
善明邨|善明,Shin Ming,Shin Ming Estate|西貢|public|將軍澳
彩明邨|彩明邨,Choi Ming Estate|西貢|public|將軍澳
彩明苑|彩明,Choi Ming Court|西貢|hos|將軍澳
彩楊閣|彩楊,Choi Yeung House,彩明苑彩楊閣|西貢|hos|將軍澳
彩柳閣|彩柳,Choi Lau House,彩明苑彩柳閣|西貢|hos|將軍澳
彩松閣|彩松,Choi Chung House,彩明苑彩松閣|西貢|hos|將軍澳
彩柏閣|彩柏,Choi Pak House,彩明苑彩柏閣|西貢|hos|將軍澳
彩桃閣|彩桃,Choi Tao House,彩明苑彩桃閣|西貢|hos|將軍澳
彩梅閣|彩梅,Choi Mui House,彩明苑彩梅閣|西貢|hos|將軍澳
沙田第一城|第一城,City One|沙田|private
沙田中心|沙田中心,Shatin Centre|沙田|private
沙田圍|沙田圍,Sha Tin Wai|沙田|public
漒源邨|漒源,Lek Yuen,Lek Yuen Estate|沙田|public
禾轋邨|禾轋,Wo Che,Wo Che Estate|沙田|public
廣源邨|廣源,Kwong Yuen,Kwong Yuen Estate|沙田|public
水泉澳邨|水泉澳,Shui Chuen O,Shui Chuen O Estate|沙田|public
廣林苑|廣林,Kwong Lam Court|沙田|hos
穗禾苑|穗禾,Sui Wo Court|沙田|hos
豐盛苑|豐盛,Fung Shing Court|沙田|hos
名城|名城,Festival City|沙田|private|大圍
麗城花園|麗城,Belair Gardens|沙田|private
御龍山|御龍山,The Palazzo ST|沙田|private
銀禧花園|銀禧,Jubilee Garden|沙田|private
駿景園|駿景,Royal Ascot|沙田|private
顯徑邨|顯徑,Hin Keng,Hin Keng Estate|沙田|public
秦石邨|秦石,Chun Shek,Chun Shek Estate|沙田|public
新田圍邨|新田圍,Sun Tin Wai,Sun Tin Wai Estate|沙田|public
美林邨|美林,Mei Lam,Mei Lam Estate|沙田|public
美田邨|美田,Mei Tin,Mei Tin Estate|沙田|public
圓洲角|圓洲角,Yuen Chau Kok|沙田|public
馬鞍山中心|馬鞍山中心,Ma On Shan Centre|沙田|private|馬鞍山
新港城|新港城,Sunshine City|沙田|private|馬鞍山
聽濤雅苑|Vista Paradiso|沙田|private|馬鞍山||恆明街2號
迎海|迎海,Double Cove|沙田|private|馬鞍山
錦豐苑|錦豐,Kam Fung Court|沙田|hos|馬鞍山
耀安邨|耀安,Yiu On,Yiu On Estate|沙田|public|馬鞍山
恆安邨|恆安,Heng On,Heng On Estate|沙田|public|馬鞍山
錦英苑|錦英,Kam Ying Court|沙田|hos|馬鞍山
富安花園|富安,Chevalier Garden|沙田|hos|馬鞍山
大埔中心|大埔中心,Tai Po Centre|大埔|private
太和邨|太和,Tai Wo,Tai Wo Estate|大埔|public
富亨邨|富亨,Fu Heng,Fu Heng Estate|大埔|public
富善邨|富善,Fu Shin,Fu Shin Estate|大埔|public
廣福邨|廣福,Kwong Fuk,Kwong Fuk Estate|大埔|public
大元邨|大元,Tai Yuen,Tai Yuen Estate|大埔|public
運頭塘邨|運頭塘,Wan Tau Tong,Wan Tau Tong Estate|大埔|public
寶湖花園|寶湖,Treasure Garden|大埔|private
帝欣苑|帝欣,Parc Versailles|大埔|private|||梅樹坑路8號
粉嶺中心|粉嶺中心,Fanling Centre|北區|private
華明邨|華明,Wah Ming,Wah Ming Estate|北區|public
祥華邨|祥華,Cheung Wah,Cheung Wah Estate|北區|public
嘉福邨|嘉福,Ka Fuk,Ka Fuk Estate|北區|public
清河邨|清河,Ching Ho,Ching Ho Estate|北區|public
天平邨|天平,Tin Ping,Tin Ping Estate|北區|public
彩園邨|彩園,Choi Yuen,Choi Yuen Estate|北區|public
上水匯|上水匯,Sheung Shui Town Centre|北區|private
太古城|太古城,Taikoo Shing|東區|private
康怡花園|康怡,Kornhill|東區|private
杏花邨|杏花邨,Heng Fa Chuen|東區|private
嘉亨灣|嘉亨灣,Grand Promenade|東區|private
南豐新邨|南豐新邨,Nam Fung Sun Chuen|東區|private
北角匯|北角匯,Harbour North|東區|private
城市花園|城市花園,City Garden|東區|private
和富中心|和富,Provident Centre|東區|private
薄扶林花園|薄扶林,Pokfulam Gardens|南區|private
置富花園|置富,Chi Fu Fa Yuen|南區|private
貝沙灣|貝沙灣,Residence Bel-Air|南區|private
深灣軒|深灣軒,Sham Wan Towers|南區|private
海怡半島|海怡,South Horizons|南區|private
黃埔花園|黃埔,Whampoa Garden|九龍城|private
海逸豪園|海逸豪園,Laguna Verde|九龍城|private
翔龍灣|翔龍灣,Grand Waterfront|九龍城|private
麗玥苑|麗玥,Lai Yuet Court|深水埗|hos|長沙灣||東京街3號
麗滿閣|麗滿,Lai Moon House,麗玥苑A座|深水埗|hos|長沙灣||東京街3號
麗淳閣|麗淳,Lai Chun House,麗玥苑B座|深水埗|hos|長沙灣||東京街3號
麗濤閣|麗濤,Lai To House,麗玥苑C座|深水埗|hos|長沙灣||東京街3號
`.trim();

export const ESTATES: Estate[] = `${RAW}\n${EXTRA_RAW}\n${PRH_BLOCKS_RAW}\n${VILLAGE_RAW}`
  .split("\n")
  .map((line) => line.trim())
  .filter(Boolean)
  .flatMap((line): Estate[] => {
    const [name, aliasStr, district, housing, area, flag, street] = line.split("|");
    if (!name || !district || !housing || !isKnownHousing(housing)) return [];
    return [
      {
        name,
        aliases: (aliasStr ?? "")
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean),
        district,
        housing,
        area: area || undefined,
        coverageCheck: flag === "check" || flag === "覆蓋需查核" || undefined,
        street: street?.trim() || undefined,
      },
    ];
  })
  .filter((item, index, list) => list.findIndex((x) => x.name === item.name) === index);

export function compact(value: string) {
  return toTraditional(value)
    .replace(/滙/g, "匯")
    .replace(/[\s\-'\u2019_.．]/g, "")
    .toLowerCase();
}

// ... (rest of the file truncated for brevity in this example, but in real call include full)
