import { createFileRoute, Link } from "@tanstack/react-router";
import { JsonLd } from "@/components/json-ld";
import { usePageTitle } from "@/lib/i18n";
import { ABOUT_SEO, aboutJsonLd, canonicalUrl, shareHead } from "@/lib/canonical";
import { AppErrorInner } from "@/lib/error-component";
import { SITE } from "@/lib/site";
import { trackWaClick } from "@/lib/track-client";

/**
 * Signed-off About body, written here so the catalogue restore cannot
 * put the inventory paragraph back on the public page.
 * Contact stays on the site desk (6309 9966), not the last carrier desk.
 */
const linkClass = "text-accent underline-offset-4 hover:underline";

export const Route = createFileRoute("/about")({
  component: AboutPage,
  errorComponent: AppErrorInner,
  head: () => shareHead(ABOUT_SEO, canonicalUrl("/about")),
});

function AboutPage() {
  usePageTitle(ABOUT_SEO.title);
  return (
    <div className="mx-auto max-w-2xl px-4 py-10">
      <JsonLd data={aboutJsonLd()} />
      <h1 className="text-title font-semibold">關於我們</h1>

      <section className="mt-10">
        <h2 className="text-lg font-semibold">我哋係邊個</h2>
        <p className="mt-3 text-sm leading-relaxed text-muted">
          齊Quote（chaiquote.hk）係香港獨立比較網站，唔係電訊商官網或附屬機構。我哋用公開市場資料，按同一標準整理家居寬頻、5G 家居、流動通訊同商業寬頻計劃，方便你自己比較、自己揀計劃。經本站查詢或轉介申請唔會另收費；營運方或會就部分轉介獲得報酬，詳見頁尾。
        </p>
      </section>

      <section className="mt-8">
        <h2 className="text-lg font-semibold">資料點樣整理</h2>
        <p className="mt-3 text-sm leading-relaxed text-muted">
          計劃卡同屋苑名來自公開市場資料，按同一標準抄入目錄。齊Quote 唔係電訊商官網，亦唔係官方客服。頁上月費係參考，安裝、覆蓋同最終收費以電訊商確認，同你簽嘅合約為準。
        </p>
      </section>

      <section className="mt-8">
        <h2 className="text-lg font-semibold">樓類同月費點分</h2>
        <p className="mt-3 text-sm leading-relaxed text-muted">
          公屋、居屋、私樓同村屋分開列。同一句 1000M，唔可以用另一個樓類嘅月費去估。計劃卡上嘅牌面月費，同合約期內計完免月費、回贈、預繳之後嘅總開支，係兩件事，唔好混成一個數。
        </p>
      </section>

      <section className="mt-8">
        <h2 className="text-lg font-semibold">兩條查詢路徑</h2>
        <p className="mt-3 text-sm leading-relaxed text-muted">
          中央查詢用 WhatsApp 或電話 {SITE.phoneDisplay}。有需要時，查詢可以轉去電訊商已授權嘅銷售跟進；轉去邊張台、邊個號碼，以當次回覆為準，呢頁唔另寫一張銷售名單。
        </p>
      </section>

      <section className="mt-8">
        <h2 className="text-lg font-semibold">更新機制同轉介報酬</h2>
        <p className="mt-3 text-sm leading-relaxed text-muted">
          目錄會跟計劃卡同屋苑表更新。頁首嗰行日期係香港曆日，唔代表當日逐張卡重新核價。經本站查詢或轉介申請唔會另收費；營運方或會就部分轉介獲得報酬。
        </p>
      </section>

      <section className="mt-8">
        <h2 className="text-lg font-semibold">點解要有齊Quote</h2>
        <p className="mt-3 text-sm leading-relaxed text-muted">
          市面上合約、額外收費同報價渠道好散。同一個速率，公屋、居屋、私樓同村屋都可以係另一套計劃。我哋按樓類同計劃卡並列參考，方便你自己比較，而唔使四圍問。
        </p>
      </section>

      <section className="mt-8">
        <h2 className="text-lg font-semibold">聯絡我們</h2>
        <p className="mt-3 text-sm leading-relaxed text-muted">WhatsApp、致電或電郵都可以。</p>
        <ul className="mt-3 space-y-2 text-sm leading-relaxed">
          <li>
            WhatsApp／電話：
            <a
              href={`https://wa.me/${SITE.whatsappE164}`}
              target="_blank"
              rel="noopener noreferrer"
              className={linkClass}
              onClick={() => trackWaClick({ source: "about", waPhone: SITE.whatsappE164 })}
            >
              {SITE.phoneDisplay}
            </a>
          </li>
          <li>
            電郵：
            <a href={`mailto:${SITE.leadEmail}`} className={linkClass}>
              {SITE.leadEmail}
            </a>
          </li>
          <li>
            留低電話：
            <Link to="/quote" className={linkClass}>
              填表問價
            </Link>
          </li>
        </ul>
        <p className="mt-3 text-sm leading-relaxed text-muted">
          私隱政策見
          <Link to="/privacy" className={linkClass}>
            私隱政策
          </Link>
          。
        </p>
      </section>
    </div>
  );
}
