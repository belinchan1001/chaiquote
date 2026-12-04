/**
 * Fill the plan-count sentence in public/llms.txt from the live catalogue.
 *
 * Homepage JSON-LD reads PLAN_COUNT, which stays equal to PLANS.length.
 * 「可公開篩選」is the publicly listable subset, PLANS.filter(isListedPlan),
 * the same predicate that puts a plan URL in the sitemap. This runs after
 * restore-truncated-catalogues and before vite build, same as write-sitemap,
 * so the CDN file and the bundled `?raw` copy both see the current totals.
 *
 *   node --experimental-strip-types scripts/write-llms-txt.ts
 *   node --experimental-strip-types scripts/write-llms-txt.ts --check
 */
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { isListedPlan, PLANS } from "../src/lib/plans.ts";

/** The one sentence whose two plan integers are catalogue lengths. */
export const LLMS_PLAN_COUNT_SENTENCE =
  /站內計劃表有 8 間電訊商、\d+ 個參考計劃；其中 \d+ 個可公開篩選。/;

export function cataloguePlanCounts() {
  return {
    total: PLANS.length,
    listed: PLANS.filter(isListedPlan).length,
  };
}

export function renderLlmsTxt(source: string, total: number, listed: number): string {
  if (
    !Number.isInteger(total) ||
    total < 1 ||
    !Number.isInteger(listed) ||
    listed < 0 ||
    listed > total
  ) {
    throw new Error(
      `plan counts must be integers with 0 ≤ listed ≤ total (got total=${total}, listed=${listed})`,
    );
  }
  if (!LLMS_PLAN_COUNT_SENTENCE.test(source)) {
    throw new Error("public/llms.txt is missing the plan-count sentence");
  }
  return source.replace(
    LLMS_PLAN_COUNT_SENTENCE,
    `站內計劃表有 8 間電訊商、${total} 個參考計劃；其中 ${listed} 個可公開篩選。`,
  );
}

export function llmsTxtPath(root = join(dirname(fileURLToPath(import.meta.url)), "..")) {
  return join(root, "public/llms.txt");
}

/** Rewrite public/llms.txt. `--check` exits 1 when the committed sentence is stale. */
export function writeLlmsTxt(options: { check?: boolean; root?: string } = {}) {
  const path = llmsTxtPath(options.root);
  const source = readFileSync(path, "utf8");
  const { total, listed } = cataloguePlanCounts();
  const next = renderLlmsTxt(source, total, listed);
  if (next !== source) {
    if (options.check) {
      throw new Error(
        "public/llms.txt plan counts are stale. Run: node --experimental-strip-types scripts/write-llms-txt.ts",
      );
    }
    writeFileSync(path, next);
  }
  return { path, total, listed, updated: next !== source };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    const result = writeLlmsTxt({ check: process.argv.includes("--check") });
    console.log(
      `[llms.txt] ${result.updated ? "updated" : "current"} plan table ${result.total}, publicly listable ${result.listed}`,
    );
  } catch (err) {
    console.error(`[llms.txt] ${err instanceof Error ? err.message : err}`);
    process.exit(1);
  }
}
