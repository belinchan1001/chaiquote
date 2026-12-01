/**
 * Daily copy / catalogue edits have twice wiped messages.ts and
 * estate-extra-raw.ts down to a handful of lines. Vercel then cannot
 * compile. Pull the last known-good blobs from git history before
 * check-messages and vite build.
 */
import { realpathSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { missingPlanHubKeys } from "./check-messages.mjs";

/**
 * The messages.ts pin is a truncation floor. Commit b86773af still says
 * 2026-11-30 and 成功預約安裝. #219 moved the date in git to 12 月 15 but
 * left 成功預約安裝, and production builds overwrite that file with the pin.
 * Rewrite both generations to 15 Dec + 成功登記. Do not retarget the pin at
 * 77402b58: that commit still says 成功預約安裝.
 */
const HKBN_FLASH_REGISTER_COPY = [
  ["須 2026-09-22 至 2026-11-30 成功預約安裝", "須 2026-09-22 至 2026-12-15 成功登記"],
  ["須 2026-09-22 至 2026-12-15 成功預約安裝", "須 2026-09-22 至 2026-12-15 成功登記"],
  ["須於 11 月 30 日前成功預約安裝", "須於 12 月 15 日前成功登記"],
  ["須於 12 月 15 日前成功預約安裝", "須於 12 月 15 日前成功登記"],
  [
    "installation must be booked successfully from 2026-09-22 to 2026-11-30",
    "must register successfully from 2026-09-22 to 2026-12-15",
  ],
  [
    "installation must be booked successfully from 2026-09-22 to 2026-12-15",
    "must register successfully from 2026-09-22 to 2026-12-15",
  ],
  ["Must book installation by 30 Nov", "Must register successfully by 15 Dec"],
  ["Must book installation by 15 Dec", "Must register successfully by 15 Dec"],
];

const HKBN_FLASH_REGISTER_REQUIRED = [
  "須 2026-09-22 至 2026-12-15 成功登記",
  "須於 12 月 15 日前成功登記",
  "must register successfully from 2026-09-22 to 2026-12-15",
  "Must register successfully by 15 Dec",
];

const HKBN_FLASH_REGISTER_STALE = [
  "2026-11-30 成功預約安裝",
  "至 2026-12-15 成功預約安裝",
  "日前成功預約安裝",
  "booked successfully from 2026-09-22",
  "Must book installation by 30 Nov",
  "Must book installation by 15 Dec",
];

export function applySep30RegisterCopy(text) {
  let next = text;
  for (const [from, to] of HKBN_FLASH_REGISTER_COPY) next = next.split(from).join(to);
  const missing = HKBN_FLASH_REGISTER_REQUIRED.filter((phrase) => !next.includes(phrase));
  if (missing.length > 0) {
    throw new Error(
      `messages.ts restore did not land the 15 Dec 成功登記 flash copy (${missing.join("; ")})`,
    );
  }
  const left = HKBN_FLASH_REGISTER_STALE.filter((phrase) => next.includes(phrase));
  if (left.length > 0) {
    throw new Error(`messages.ts restore still has the old HKBN flash booking copy (${left.join("; ")})`);
  }
  return next;
}

/**
 * The same pin still says 村屋由指定地址優惠 {fee218}／月起. Rewrite that
 * directory sentence only. Do not bump the pin. Fail if the old phrase, or
 * the same wording with the placeholder removed, is still present.
 */
const VILLAGE_HUB_CITE_OLD = "村屋由指定地址優惠 {fee218}／月起";
const VILLAGE_HUB_CITE_NEW = "村屋有指定地址優惠 {fee218}／月";
const VILLAGE_HUB_CITE_STALE = [
  VILLAGE_HUB_CITE_OLD,
  "村屋由指定地址優惠 HK$218／月起",
  "村屋由指定地址優惠／月起",
];

export function applyVillageHubCite(text) {
  const next = text.split(VILLAGE_HUB_CITE_OLD).join(VILLAGE_HUB_CITE_NEW);
  if (!next.includes(VILLAGE_HUB_CITE_NEW)) {
    throw new Error(`messages.ts restore did not land ${VILLAGE_HUB_CITE_NEW}`);
  }
  const left = VILLAGE_HUB_CITE_STALE.filter((phrase) => next.includes(phrase));
  if (left.length > 0) {
    throw new Error(`messages.ts restore still has the old village directory cite (${left.join("; ")})`);
  }
  return next;
}

/**
 * The same pin labels the catalogue tile "{fee} 起" / "From {fee}".
 * That is a starting-price floor. Rewrite only those two keys to an
 * example monthly fee. Do not retarget the pin. The previous "{fee}／月"
 * label is rewritten too, so a tile cannot read as one category price.
 */
const FROM_FEE_LABEL_OLD = [
  ['fromFee: "{fee} 起"', 'fromFee: "例子 {fee}／月"'],
  ['fromFee: "From {fee}"', 'fromFee: "Example {fee}/month"'],
  ['fromFee: "{fee}／月"', 'fromFee: "例子 {fee}／月"'],
  ['fromFee: "{fee}/month"', 'fromFee: "Example {fee}/month"'],
];
const FROM_FEE_LABEL_NEW = ['fromFee: "例子 {fee}／月"', 'fromFee: "Example {fee}/month"'];
const FROM_FEE_LABEL_STALE = [
  'fromFee: "{fee} 起"',
  'fromFee: "From {fee}"',
  'fromFee: "{fee}／月"',
  'fromFee: "{fee}/month"',
];

export function applyFromFeeLabel(text) {
  let next = text;
  for (const [from, to] of FROM_FEE_LABEL_OLD) next = next.split(from).join(to);
  const missing = FROM_FEE_LABEL_NEW.filter((phrase) => !next.includes(phrase));
  if (missing.length > 0) {
    throw new Error(`messages.ts restore did not land the example monthly fee label (${missing.join("; ")})`);
  }
  const left = FROM_FEE_LABEL_STALE.filter((phrase) => next.includes(phrase));
  if (left.length > 0) {
    throw new Error(`messages.ts restore still has the old from-fee label (${left.join("; ")})`);
  }
  return next;
}

export function applyRestoredMessagesCopy(text) {
  return applyFromFeeLabel(applyVillageHubCite(applySep30RegisterCopy(text)));
}

function isDirectRun() {
  const entry = process.argv[1];
  if (!entry) return false;
  try {
    return realpathSync(entry) === fileURLToPath(import.meta.url);
  } catch {
    return false;
  }
}

const WYLER = "偉恆昌新邨|偉恆昌,Wyler Gardens,Wyler Garden|九龍城|private|土瓜灣";

const FILES = [
  {
    dest: "src/lib/messages.ts",
    // Must be a commit whose messages.ts already contains every key the app
    // renders, including the locked 齊Quote AI entry. Bump this hash whenever
    // src/lib/messages.ts changes, or the build will ship an older catalogue.
    // after() rewrites the HKBN flash deadline to 15 Dec 2026 成功登記, the
    // village directory cite to 村屋有指定地址優惠 {fee218}／月, and fromFee
    // from "{fee} 起" / "From {fee}" to "例子 {fee}／月" / "Example {fee}/month".
    // This pin still has the older wording. Do not retarget the pin.
    url: "https://raw.githubusercontent.com/belinchan1001/chaiquote/b86773afe803c90cd34ea95d6c0720ed92c74bd3/src/lib/messages.ts",
    minBytes: 40000,
    after: applyRestoredMessagesCopy,
  },
  {
    dest: "src/lib/estate-extra-raw.ts",
    url: "https://raw.githubusercontent.com/belinchan1001/chaiquote/1d8a1fcbfe6fbc29de75211d7e2ee9dc40c73b4b/src/lib/estate-extra-raw.ts",
    minBytes: 50000,
    after: (text) => {
      if (!text.includes("Wyler Gardens")) {
        const row = WYLER + "\n";
        const needle = "`.trim();";
        const idx = text.lastIndexOf(needle);
        text = idx === -1 ? text + "\n" + row : text.slice(0, idx) + row + text.slice(idx);
      }
      const from = "柏傲莊III|The Pavilia Farm III,Pavilia Farm 3,柏傲莊 III,車公廟路18號柏傲莊|";
      const to = "柏傲莊III|The Pavilia Farm III,Pavilia Farm 3,柏傲莊 III,柏傲莊三期,柏傲莊3期,車公廟路18號柏傲莊|";
      if (text.includes(from)) text = text.replace(from, to);
      if (!text.includes("KOKO ROSSO|")) {
        const rows = [
          "KOKO ROSSO|KOKO Hills Phase 3A,KOKO HILLS Phase 3A,KOKO Hills第6座,KOKO Hills第7座,KOKO HILLS第6座,KOKO HILLS第7座,Tower 6 KOKO ROSSO,Tower 7 KOKO ROSSO,高嶺道3號KOKO ROSSO|觀塘|private|茶果嶺||高嶺道3號",
          "KOKO MARE|KOKO Hills Phase 3B,KOKO HILLS Phase 3B,KOKO Hills第8座,KOKO Hills第9座,KOKO HILLS第8座,KOKO HILLS第9座,Tower 8 KOKO MARE,Tower 9 KOKO MARE,高嶺道3號KOKO MARE|觀塘|private|茶果嶺||高嶺道3號",
        ].join("\n");
        const needle = "`.trim();";
        const idx = text.lastIndexOf(needle);
        const block = rows + "\n";
        text = idx === -1 ? text + "\n" + block : text.slice(0, idx) + block + text.slice(idx);
      }
      return text;
    },
  },
];

async function restoreOne(file) {
  const res = await fetch(file.url, { headers: { Accept: "text/plain" } });
  if (!res.ok) throw new Error(`${file.dest}: HTTP ${res.status}`);
  let text = await res.text();
  if (file.after) text = file.after(text);
  const bytes = Buffer.byteLength(text);
  if (bytes < file.minBytes) {
    throw new Error(`${file.dest}: restored ${bytes} bytes, expected >= ${file.minBytes}`);
  }
  if (file.dest.endsWith("messages.ts")) {
    const missing = missingPlanHubKeys(text);
    if (missing.length > 0) {
      throw new Error(
        `${file.dest}: pinned catalogue is missing plan hub copy (${missing.join("; ")}). ` +
          "Bump the messages.ts URL to a main commit that contains these keys.",
      );
    }
  }
  writeFileSync(file.dest, text);
  console.log(`[restore-catalogues] ${file.dest} ${bytes} bytes`);
}

if (isDirectRun()) {
  const results = await Promise.allSettled(FILES.map(restoreOne));
  const failed = results.filter((r) => r.status === "rejected");
  if (failed.length) {
    for (const item of failed) console.error(item.reason);
    process.exit(1);
  }
}
