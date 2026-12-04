import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");

test("vite config disables TanStack Start's built-in sitemap writer", () => {
  const viteConfig = readFileSync(join(ROOT, "vite.config.ts"), "utf8");
  assert.match(viteConfig, /tanstackStart\(\{[\s\S]*sitemap:\s*\{\s*enabled:\s*false/);
  assert.match(viteConfig, /serverDir:\s*"\.\/server"/);
});

test("vercel.json 301s production hosts to www and keeps TWA files on the apex", () => {
  const vercel = JSON.parse(readFileSync(join(ROOT, "vercel.json"), "utf8"));
  const redirects = vercel.redirects ?? [];
  const hostRedirects = redirects.filter((rule) => rule.has?.[0]?.type === "host");
  const vercelApp = hostRedirects.filter((rule) => String(rule.has?.[0]?.value ?? "").endsWith("vercel.app"));
  const apex = hostRedirects.filter((rule) => rule.has?.[0]?.value === "chaiquote.hk");
  assert.ok(vercelApp.length >= 1);
  for (const rule of vercelApp) {
    assert.equal(rule.statusCode, 301);
    assert.equal(rule.destination, "https://www.chaiquote.hk/$1");
    assert.equal(rule.has?.[0]?.type, "host");
    assert.match(rule.has?.[0]?.value ?? "", /^((www\.)?chaiquote\.vercel\.app)$/);
    assert.doesNotMatch(rule.has?.[0]?.value ?? "", /^\*\.vercel\.app$/);
  }
  assert.ok(vercelApp.some((rule) => rule.has?.[0]?.value === "chaiquote.vercel.app"));
  assert.equal(apex.length, 1);
  assert.equal(apex[0].statusCode, 301);
  assert.equal(apex[0].destination, "https://www.chaiquote.hk/$1");
  // path-to-regexp 6.1.0 (what @vercel/routing-utils compiles with) turns
  // `\\.` in the source into a literal backslash, so the old lookahead never
  // excluded these files and the edge 301'd assetlinks. Dots stay unescaped.
  assert.equal(
    apex[0].source,
    "/((?!.well-known/assetlinks.json$|manifest.webmanifest$).*)",
  );
  assert.doesNotMatch(apex[0].source, /\\/);
  const vercelCompiled = /^(?:\/((?!.well-known\/assetlinks.json$|manifest.webmanifest$).*))$/;
  assert.equal(vercelCompiled.test("/.well-known/assetlinks.json"), false);
  assert.equal(vercelCompiled.test("/manifest.webmanifest"), false);
  assert.equal(vercelCompiled.test("/"), true);
  assert.equal(vercelCompiled.test("/plans"), true);
  const headers = vercel.headers ?? [];
  const assetHeaders = headers.find((rule) => rule.source === "/.well-known/assetlinks.json");
  const manifestHeaders = headers.find((rule) => rule.source === "/manifest.webmanifest");
  assert.equal(
    assetHeaders?.headers?.find((header) => header.key === "Content-Type")?.value,
    "application/json; charset=utf-8",
  );
  assert.equal(
    manifestHeaders?.headers?.find((header) => header.key === "Content-Type")?.value,
    "application/manifest+json; charset=utf-8",
  );
});

test("bare /plans 301 keeps sitelinks q via middleware, not a vercel.json query rewrite", () => {
  const vercel = JSON.parse(readFileSync(join(ROOT, "vercel.json"), "utf8"));
  const rule = (vercel.redirects ?? []).find((item) => item.source === "/plans");
  assert.equal(rule, undefined);
  const middleware = readFileSync(join(ROOT, "server/middleware/plans-cat.ts"), "utf8");
  const canonical = readFileSync(join(ROOT, "src/lib/canonical.ts"), "utf8");
  assert.match(middleware, /plansCatRedirectLocation/);
  assert.match(middleware, /status:\s*301/);
  assert.match(canonical, /export function plansCatRedirectLocation/);
  assert.match(canonical, /searchParams\.set\("cat", "broadband"\)/);
});

test("root head emits a per-route canonical, not a hardcoded homepage", () => {
  const root = readFileSync(join(ROOT, "src/routes/__root.tsx"), "utf8");
  assert.match(root, /canonicalUrlFromMatches/);
  assert.match(root, /rel:\s*"canonical"/);
  assert.match(root, /property:\s*"og:url"/);
  assert.doesNotMatch(root, /href:\s*`\$\{SITE\.url\}\/`/);
});

test("404 documents override title and robots without changing indexable pages", () => {
  const root = readFileSync(join(ROOT, "src/routes/__root.tsx"), "utf8");
  const canonical = readFileSync(join(ROOT, "src/lib/canonical.ts"), "utf8");
  assert.match(canonical, /robots:\s*"noindex,follow"/);
  assert.match(canonical, /title:\s*"搵唔到呢頁｜齊Quote"/);
  assert.match(canonical, /INDEXABLE_ROBOTS = "index,follow"/);
  assert.match(root, /documentRobots\(matches\)/);
  assert.match(root, /documentFallbackTitle\(matches\)/);
  assert.doesNotMatch(root, /name:\s*"robots",\s*content:\s*"noindex/);
  assert.doesNotMatch(root, /title:\s*`\$\{SITE\.name\} · \$\{SITE\.tagline\}`/);
});

test("root head ships a site-root ICO plus 48/96 PNG favicons for Google Search", () => {
  const root = readFileSync(join(ROOT, "src/routes/__root.tsx"), "utf8");
  const ico = root.indexOf('href: "/favicon.ico"');
  const svg = root.indexOf('href: "/favicon.svg"');
  const png32 = root.indexOf('href: "/favicon-32.png"');
  const png48 = root.indexOf('href: "/favicon-48.png"');
  const png96 = root.indexOf('href: "/favicon-96.png"');
  assert.ok(ico !== -1, "favicon.ico link");
  assert.ok(svg !== -1, "SVG favicon kept");
  assert.ok(png32 !== -1, "32px PNG favicon kept");
  assert.ok(png48 !== -1, "48px PNG favicon");
  assert.ok(png96 !== -1, "96px PNG favicon");
  assert.ok(ico < svg && svg < png32 && png32 < png48 && png48 < png96);
  assert.match(root, /href:\s*"\/icon-192\.png"/);
  assert.match(root, /href:\s*"\/icon-512\.png"/);
  assert.match(root, /href:\s*"\/apple-touch-icon\.png"/);
});

test("Nitro has dedicated sitemap and robots routes plus early middleware", () => {
  const sitemap = readFileSync(join(ROOT, "server/routes/sitemap.xml.ts"), "utf8");
  const robots = readFileSync(join(ROOT, "server/routes/robots.txt.ts"), "utf8");
  const middleware = readFileSync(join(ROOT, "server/middleware/seo-files.ts"), "utf8");
  const canonical = readFileSync(join(ROOT, "server/middleware/canonical-host.ts"), "utf8");
  assert.match(sitemap, /renderSitemapXml/);
  assert.match(sitemap, /SITEMAP_CONTENT_TYPE/);
  assert.match(robots, /renderRobotsTxt/);
  assert.match(robots, /ROBOTS_CONTENT_TYPE/);
  assert.match(middleware, /\/sitemap\.xml/);
  assert.match(middleware, /\/robots\.txt/);
  assert.match(canonical, /canonicalRedirectLocation/);
  assert.match(canonical, /status:\s*301/);
});

// Approved body. The two plan integers are filled from the catalogue; this
// snapshot pins everything else. Trailing newline only; no extra marketing lines.
const LLMS_COUNT_SENTENCE = /站內計劃表有 8 間電訊商、\d+ 個參考計劃；其中 \d+ 個可公開篩選。/;
const LLMS_COUNT_PLACEHOLDER =
  "站內計劃表有 8 間電訊商、COUNT 個參考計劃；其中 LISTED 個可公開篩選。";

function normalizeLlmsCounts(text) {
  return text.replace(LLMS_COUNT_SENTENCE, LLMS_COUNT_PLACEHOLDER);
}

const LLMS_TXT = `# 齊Quote

> 齊Quote（https://www.chaiquote.hk）係香港獨立電訊同寬頻比較平台，唔係電訊商官網、附屬機構或官方客服。用公開市場資料按同一標準整理。經本站查詢或轉介申請唔會另收費；營運方或會就部分轉介獲得報酬。

公屋、居屋、私樓同村屋分開列。計劃卡上嘅牌面月費，同合約期內計完免月費、回贈、預繳之後嘅總開支，係兩件事。查詢免費。聯絡：WhatsApp／電話 +852 6309 9966；電郵 info@chaiquote.hk。

## 目錄長度

站內計劃表有 8 間電訊商、COUNT 個參考計劃；其中 LISTED 個可公開篩選。屋苑表有 3732 個屋苑。數字係呢兩張表嘅長度，唔係全港劃一價。

## 樓類 1000M 例子

以下係已引用嘅計劃卡例子，唔係每一張 1000M 卡嘅最低同最高。實際覆蓋同收費以電訊商確認為準。

- 公屋同居屋：例子約 HK$58 至 HK$98／月。HK$58 係有線指定屋苑 48 個月（公屋、居屋、私樓都列喺該卡，唔係公屋劃一價）。HK$98 係香港寬頻 36 個月例子。目錄冇另造一條居屋專屬區間。
- 私樓：例子約 HK$88 至 HK$109／月。HK$88 係有線私人樓宇 36 個月；HK$109 係香港寬頻 24 個月。
- 村屋：中國移動香港村屋 1000M、24 個月，指定地址優惠 HK$218／月，同系列正價 HK$378／月。HK$218 唔等於所有村屋。

## 欄目同工具

- [首頁](https://www.chaiquote.hk/)
- [光纖格價](https://www.chaiquote.hk/plans?cat=broadband)
- [5G 家居格價](https://www.chaiquote.hk/plans?cat=home5g)
- [手機格價](https://www.chaiquote.hk/plans?cat=mobile)
- [商業寬頻格價](https://www.chaiquote.hk/plans?cat=business)
- [屋苑索引](https://www.chaiquote.hk/estates)
- [新入伙](https://www.chaiquote.hk/new-intake)：151 個新入伙屋苑，其中 44 個有指定新入伙計劃
- [關於我們](https://www.chaiquote.hk/about)
- [私隱政策](https://www.chaiquote.hk/privacy)

## 2027 核心攻略

- [2027 香港電訊及寬頻月費比較懶人包](https://www.chaiquote.hk/guides/hk-telecom-broadband-price-comparison)
- [2027 新入伙收樓時間表](https://www.chaiquote.hk/guides/new-estate-intake-broadband-timeline)
- [2027 轉台寬頻](https://www.chaiquote.hk/guides/switch-broadband)
- [香港光纖點揀](https://www.chaiquote.hk/guides/fiber)
- [村屋光纖點算](https://www.chaiquote.hk/guides/village)
- [5G 家居點揀](https://www.chaiquote.hk/guides/home5g)
- [5G 家居數據上限同公平使用](https://www.chaiquote.hk/guides/home5g-data-cap)
- [寬頻合約總成本點計](https://www.chaiquote.hk/guides/broadband-total-cost)
- [香港寬頻同網上行點比](https://www.chaiquote.hk/guides/hkbn-vs-netvigator)
- [2027 香港寬頻月費比較](https://www.chaiquote.hk/guides/hkbn-broadband-plans)
- [2027 網上行月費比較](https://www.chaiquote.hk/guides/netvigator-broadband-plans)
- [2027 中國移動香港寬頻比較](https://www.chaiquote.hk/guides/cmhk-broadband-plans)
- [2027 HGC 環電寬頻月費比較](https://www.chaiquote.hk/guides/hgc-broadband-plans)
- [2027 有線寬頻月費比較](https://www.chaiquote.hk/guides/icable-broadband-plans)
`;

test("/llms.txt is the approved text/plain file, not an HTML 404", () => {
  const file = readFileSync(join(ROOT, "public/llms.txt"), "utf8");
  assert.match(file, LLMS_COUNT_SENTENCE);
  assert.equal(normalizeLlmsCounts(file), LLMS_TXT);
  assert.equal(file.endsWith("\n"), true);
  assert.equal(file.includes("\r"), false);

  const route = readFileSync(join(ROOT, "server/routes/llms.txt.ts"), "utf8");
  const helper = readFileSync(join(ROOT, "server/llms-txt.ts"), "utf8");
  const middleware = readFileSync(join(ROOT, "server/middleware/seo-files.ts"), "utf8");
  assert.match(route, /llmsTxtResponse/);
  assert.match(helper, /public\/llms\.txt\?raw/);
  assert.match(helper, /text\/plain; charset=utf-8/);
  assert.match(helper, /status:\s*200/);
  assert.match(middleware, /path === "\/llms\.txt"/);

  const vercel = JSON.parse(readFileSync(join(ROOT, "vercel.json"), "utf8"));
  const pkg = JSON.parse(readFileSync(join(ROOT, "package.json"), "utf8"));
  const workflow = readFileSync(join(ROOT, ".github/workflows/messages-catalogue.yml"), "utf8");
  const sitemapWriter = readFileSync(join(ROOT, "scripts/write-sitemap.ts"), "utf8");
  assert.match(sitemapWriter, /writeLlmsTxt/);
  assert.match(pkg.scripts.build, /scripts\/write-sitemap\.ts &&/);
  assert.match(vercel.buildCommand, /scripts\/write-sitemap\.ts &&/);
  assert.ok(
    vercel.buildCommand.length <= 256,
    `buildCommand is ${vercel.buildCommand.length} characters; Vercel allows 256`,
  );
  assert.match(workflow, /scripts\/write-llms-txt\.ts --check/);
  const headers = (vercel.headers ?? []).find((rule) => rule.source === "/llms.txt");
  assert.equal(
    headers?.headers?.find((header) => header.key === "Content-Type")?.value,
    "text/plain; charset=utf-8",
  );
  assert.equal(
    headers?.headers?.find((header) => header.key === "Cache-Control")?.value,
    "public, max-age=3600",
  );

  const robots = readFileSync(join(ROOT, "public/robots.txt"), "utf8");
  const sitemap = readFileSync(join(ROOT, "public/sitemap.xml"), "utf8");
  assert.doesNotMatch(robots, /llms\.txt/);
  assert.doesNotMatch(sitemap, /llms\.txt/);
});
