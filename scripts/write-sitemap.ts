/**
 * Rewrite public/sitemap.xml from the live catalogue, then fill the
 * plan-count sentence in public/llms.txt. Run after
 * scripts/restore-truncated-catalogues.mjs so 彩頤居 and other restored
 * estates are in the file the CDN serves. The llms.txt fill lives here
 * because vercel.json buildCommand cannot exceed 256 characters.
 */
import { writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { renderSitemapXml } from "../src/lib/seo.ts";
import { writeLlmsTxt } from "./write-llms-txt.ts";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const xml = renderSitemapXml();
writeFileSync(join(root, "public/sitemap.xml"), xml);
const count = xml.match(/<loc>/g)?.length ?? 0;
console.log(`[sitemap] wrote public/sitemap.xml (${count} urls)`);

// Same pre-Vite step as the sitemap. vercel.json `buildCommand` cannot grow
// past 256 characters, so the llms.txt catalogue fill runs from here.
const llms = writeLlmsTxt({ root });
console.log(
  `[llms.txt] ${llms.updated ? "updated" : "current"} plan table ${llms.total}, publicly listable ${llms.listed}`,
);
