import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { PLAN_COUNT, PROVIDER_COUNT } from "./plan-count.ts";
import { isListedPlan, PLANS, PROVIDERS } from "./plans.ts";
import { ESTATE_COUNT } from "./estate-count.ts";
import { cataloguePlanCounts, renderLlmsTxt } from "../../scripts/write-llms-txt.ts";

const here = dirname(fileURLToPath(import.meta.url));

describe("plan-count", () => {
  it("stays in lockstep with the live catalogue", () => {
    assert.equal(PLAN_COUNT, PLANS.length);
    assert.equal(PROVIDERS.length, 8);
    assert.equal(PROVIDER_COUNT, PROVIDERS.length);
    assert.equal(ESTATE_COUNT, 3732);
    const home = readFileSync(join(here, "../routes/index.tsx"), "utf8");
    assert.match(home, /HOME_PROVIDER_COUNT = 8/);
    assert.match(home, /providers: HOME_PROVIDER_COUNT/);
    assert.doesNotMatch(home, /from "@\/lib\/plans"/);
  });

  it("fills public/llms.txt from the same catalogue as the homepage count", () => {
    const llms = readFileSync(join(here, "../../public/llms.txt"), "utf8");
    const { total, listed } = cataloguePlanCounts();
    assert.equal(total, PLAN_COUNT);
    assert.equal(total, PLANS.length);
    assert.equal(listed, PLANS.filter(isListedPlan).length);
    assert.match(
      llms,
      new RegExp(
        `站內計劃表有 ${PROVIDER_COUNT} 間電訊商、${total} 個參考計劃；其中 ${listed} 個可公開篩選。屋苑表有 ${ESTATE_COUNT} 個屋苑。`,
      ),
    );
    assert.equal(renderLlmsTxt(llms, total, listed), llms);
  });

  it("replaces only the two plan counts in the llms.txt sentence", () => {
    const source = "前\n站內計劃表有 8 間電訊商、1 個參考計劃；其中 0 個可公開篩選。尾\n";
    assert.equal(
      renderLlmsTxt(source, 212, 199),
      "前\n站內計劃表有 8 間電訊商、212 個參考計劃；其中 199 個可公開篩選。尾\n",
    );
    assert.throws(() => renderLlmsTxt("no sentence", 212, 199), /plan-count sentence/);
    assert.throws(() => renderLlmsTxt(source, 1, 2), /listed/);
  });
});
