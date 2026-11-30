import { test } from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { applySep30RegisterCopy } from "./restore-truncated-catalogues.mjs";

const here = dirname(fileURLToPath(import.meta.url));
const PIN = "b86773afe803c90cd34ea95d6c0720ed92c74bd3";
const SUPERSEDED = "77402b581c93aedc34a9e5db44b1fbef31fa3d38";

test("production catalogue restore rewrites the pinned HKBN flash window to 15 Dec 成功登記", () => {
  const script = readFileSync(join(here, "restore-truncated-catalogues.mjs"), "utf8");
  assert.match(script, new RegExp(`${PIN}/src/lib/messages\\.ts`));
  assert.doesNotMatch(script, new RegExp(SUPERSEDED));
  assert.match(script, /after: applySep30RegisterCopy/);

  const pinned = execFileSync("git", ["show", `${PIN}:src/lib/messages.ts`], { encoding: "utf8" });
  assert.match(pinned, /須 2026-09-22 至 2026-11-30 成功預約安裝/);
  assert.match(pinned, /須於 11 月 30 日前成功預約安裝/);
  assert.match(pinned, /You can book installation before move-in/);

  const patched = applySep30RegisterCopy(pinned);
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
  assert.equal(applySep30RegisterCopy(stillBooking), patched);

  const source = readFileSync(join(here, "../src/lib/messages.ts"), "utf8");
  assert.equal(source, patched);
});
