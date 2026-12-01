import { test } from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { applyFromFeeLabel, applyRestoredMessagesCopy, applyVillageHubCite } from "./restore-truncated-catalogues.mjs";

const here = dirname(fileURLToPath(import.meta.url));
const PIN = "b86773afe803c90cd34ea95d6c0720ed92c74bd3";
const SUPERSEDED = "77402b581c93aedc34a9e5db44b1fbef31fa3d38";

test("production catalogue restore rewrites the pinned HKBN flash window to 15 Dec 成功登記", () => {
  const script = readFileSync(join(here, "restore-truncated-catalogues.mjs"), "utf8");
  assert.match(script, new RegExp(`${PIN}/src/lib/messages\\.ts`));
  assert.doesNotMatch(script, new RegExp(SUPERSEDED));
  assert.match(script, /after: applyRestoredMessagesCopy/);
  assert.match(script, /return applyFromFeeLabel\(applyVillageHubCite\(applySep30RegisterCopy\(text\)\)\)/);

  const pinned = execFileSync("git", ["show", `${PIN}:src/lib/messages.ts`], { encoding: "utf8" });
  assert.match(pinned, /須 2026-09-22 至 2026-11-30 成功預約安裝/);
  assert.match(pinned, /須於 11 月 30 日前成功預約安裝/);
  assert.match(pinned, /You can book installation before move-in/);

  const patched = applyRestoredMessagesCopy(pinned);
  assert.match(pinned, /村屋由指定地址優惠 \{fee218\}／月起/);
  assert.match(patched, /村屋有指定地址優惠 \{fee218\}／月（中國移動香港村屋 1000M、24 個月，豁免安裝費原價 HK\$680）/);
  assert.doesNotMatch(patched, /村屋由指定地址優惠 \{fee218\}／月起/);
  assert.doesNotMatch(patched, /村屋由指定地址優惠 HK\$218／月起/);
  assert.doesNotMatch(patched, /村屋由指定地址優惠／月起/);
  assert.match(pinned, /fromFee: "\{fee\} 起"/);
  assert.match(pinned, /fromFee: "From \{fee\}"/);
  assert.match(patched, /fromFee: "例子 \{fee\}／月"/);
  assert.match(patched, /fromFee: "Example \{fee\}\/month"/);
  assert.doesNotMatch(patched, /fromFee: "\{fee\} 起"/);
  assert.doesNotMatch(patched, /fromFee: "From \{fee\}"/);
  assert.doesNotMatch(patched, /fromFee: "\{fee\}／月"/);
  assert.doesNotMatch(patched, /fromFee: "\{fee\}\/month"/);
  const revertedFee = patched.replace('fromFee: "例子 {fee}／月"', 'fromFee: "{fee} 起"');
  assert.equal(applyFromFeeLabel(revertedFee).includes('fromFee: "{fee} 起"'), false);
  assert.match(applyFromFeeLabel(revertedFee), /fromFee: "例子 \{fee\}／月"/);
  const bareMonthly = patched.replace('fromFee: "例子 {fee}／月"', 'fromFee: "{fee}／月"');
  assert.match(applyFromFeeLabel(bareMonthly), /fromFee: "例子 \{fee\}／月"/);
  assert.equal(applyFromFeeLabel(bareMonthly).includes('fromFee: "{fee}／月"'), false);
  assert.throws(() => applyFromFeeLabel("no fromFee label"), /did not land the example monthly fee label/);
  assert.match(patched, /約 \{fee58\}／月（\{months58\} 個月）/);
  const englishCite = "Village houses from a specified-address promo of {fee218}/month";
  assert.equal(patched.includes(englishCite), pinned.includes(englishCite));
  assert.match(patched, /須 2026-09-22 至 2026-12-15 成功登記/);
  assert.match(patched, /須於 12 月 15 日前成功登記/);
  assert.match(patched, /must register successfully from 2026-09-22 to 2026-12-15/);
  assert.match(patched, /Must register successfully by 15 Dec/);
  assert.doesNotMatch(patched, /成功預約安裝/);
  assert.doesNotMatch(patched, /2026-11-30/);
  assert.match(patched, /You can book installation before move-in/);
  assert.match(patched, /未入伙可以預約安裝/);

  const stillBooking = pinned
    .replaceAll("須 2026-09-22 至 2026-11-30 成功預約安裝", "須 2026-09-22 至 2026-12-15 成功預約安裝")
    .replaceAll("須於 11 月 30 日前成功預約安裝", "須於 12 月 15 日前成功預約安裝")
    .replaceAll(
      "installation must be booked successfully from 2026-09-22 to 2026-11-30",
      "installation must be booked successfully from 2026-09-22 to 2026-12-15",
    )
    .replaceAll("Must book installation by 30 Nov", "Must book installation by 15 Dec");
  assert.match(stillBooking, /至 2026-12-15 成功預約安裝/);
  assert.equal(applyRestoredMessagesCopy(stillBooking), patched);
  assert.throws(
    () => applyVillageHubCite("no village directory cite"),
    /did not land 村屋有指定地址優惠 \{fee218\}／月/,
  );
  assert.throws(
    () => applyVillageHubCite(`${patched}村屋由指定地址優惠 HK$218／月起`),
    /old village directory cite/,
  );
  assert.throws(
    () => applyVillageHubCite(`${patched}村屋由指定地址優惠／月起`),
    /old village directory cite/,
  );

  const source = readFileSync(join(here, "../src/lib/messages.ts"), "utf8");
  assert.equal(source, patched);
});
