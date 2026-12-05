import { formatInstall, formatPlanSpeed, planPerks, type Plan } from "./plans.ts";

const CHIP_LIMIT = 24;

export function cardSpecLines(plan: Plan) {
  const lines: string[] = [];
  const offerFirst = Boolean(plan.double11Offer);
  if (!offerFirst && (plan.category === "home5g" || plan.speedMbps)) lines.push(formatPlanSpeed(plan));
  if (!offerFirst && plan.category !== "mobile" && plan.install) lines.push(formatInstall(plan));
  if (plan.highSpeedGb || plan.dataGb) lines.push(`${plan.highSpeedGb ?? plan.dataGb}GB`);
  if (plan.voice) lines.push(plan.voice);
  const perks = planPerks(plan);
  if (offerFirst) {
    for (const perk of perks.slice(0, 2)) lines.push(perk);
    if (plan.install) lines.push(formatInstall(plan));
    for (const perk of perks.slice(2)) lines.push(perk);
  } else {
    for (const perk of perks) lines.push(perk);
  }
  if (plan.portInPerk) lines.push(plan.portInPerk);
  const seen = new Set<string>();
  return lines.filter((line) => {
    const key = line.trim();
    if (!key || seen.has(key) || key === "不適用") return false;
    seen.add(key);
    return true;
  });
}

export function isRouterPerk(text: string) {
  if (!/路由器/.test(text)) return false;
  return /Wi-Fi\s*[67]/i.test(text) || /BE\d+|EB\d+|Deco|Aginet|Archer/i.test(text) || /送|租借|借用|包|四選一/.test(text);
}

/** P1 speed/data, P2 fee waiver, P3 router, P4 phone/move/entertainment, P5 antivirus and side clauses. */
export function perkPriority(text: string): 1 | 2 | 3 | 4 | 5 {
  const line = text.trim();
  if (isRouterPerk(line)) return 3;
  if (/SAFE|防毒|網絡安全|試用/.test(line)) return 5;
  if (/^\d+(\.\d+)?M$/.test(line) || /^\d+M–\d+M$/.test(line) || /^\d+GB$/.test(line) || /^\d+M /.test(line)) return 1;
  if (/豁免安裝|月費豁免|免 \d+ 個月月費|免月費|回贈|豁免行政費|豁免按金|豁免隧道/.test(line)) return 2;
  if (/搬遷|固網|家居電話|myTV|Disney|Netflix|愛奇藝|JOOX|WeTV|影視|會籍|Now TV/.test(line)) return 4;
  if (line.length > 40 && /只適用|不適用|公平使用|須以|確認為準/.test(line)) return 5;
  if (line.length > CHIP_LIMIT) return 5;
  return 4;
}

function routerLabel(text: string, locale: "zh" | "en") {
  const wifi = /Wi-Fi\s*7/i.test(text) ? "Wi-Fi 7" : /Wi-Fi\s*6/i.test(text) ? "Wi-Fi 6" : "";
  const model = text.match(/\b(BE\d+[a-z]?|EB\d+v?)\b/i)?.[1];
  const mesh = /兩件裝|Mesh/i.test(text);
  const choice = /四選一/.test(text);
  const rental = /租借|借用/.test(text);
  if (locale === "en") {
    const verb = choice ? "Optional" : rental ? "Rental" : "Free";
    const kind = wifi ? `${wifi} router` : "router";
    const extra = `${model ? ` (${model}` : ""}${mesh ? (model ? " 2-pack)" : " (2-pack)") : model ? ")" : ""}`;
    return `${verb} ${kind}${extra}`.replace(/\s+/g, " ").trim();
  }
  if (!choice && !rental && wifi === "Wi-Fi 7" && model === "BE220") return "送 Wi-Fi 7 路由器 (BE220)";
  const verb = choice ? "可選" : rental ? (/借用/.test(text) ? "借用" : "租借") : "送";
  const band = /三頻/.test(text) ? "三頻" : /雙頻/.test(text) ? "雙頻" : "";
  const modelBit = model ? ` (${model}${mesh ? " 兩件裝" : ""})` : mesh ? " (兩件裝)" : "";
  return `${verb}${band}${wifi ? ` ${wifi}` : ""} 路由器${modelBit}`.replace(/\s+/g, " ").trim();
}

export function shortFaceLabel(text: string, locale: "zh" | "en") {
  const line = text.trim();
  if (locale === "zh" && line.length <= CHIP_LIMIT) return line;
  if (isRouterPerk(line) && (locale === "en" || line.length > CHIP_LIMIT)) return routerLabel(line, locale);
  if (line.includes("首次辦理寬頻搬遷") || (line.includes("同網") && line.includes("搬遷"))) {
    return locale === "en" ? "Same-net move waived" : "豁免同網搬遷費";
  }
  if (line.includes("搬遷費津貼")) return locale === "en" ? "Move-fee subsidy" : "搬遷費津貼";
  if (line.includes("搬遷費") && line.includes("豁免")) return locale === "en" ? "Move fee waived" : "豁免搬遷費";
  if (isRouterPerk(line)) return routerLabel(line, locale);
  if (/行政費/.test(line) && /豁免|轉台/.test(line)) {
    return locale === "en" ? "Admin fee waived" : line.includes("轉台") ? "轉台豁免行政費" : "豁免行政費";
  }
  if (line.includes("豁免安裝")) return locale === "en" ? "Install fee waived" : "豁免安裝費";
  if (/月費豁免|免 \d+ 個月月費|免月費/.test(line)) return locale === "en" ? "Monthly fee waived" : "寬頻月費豁免";
  if (/回贈/.test(line)) return locale === "en" ? "Fee rebate" : "月費回贈";
  const entertainment = line.match(/myTV SUPER|Disney\+|Netflix|愛奇藝|JOOX|WeTV/);
  if (entertainment) return locale === "en" ? entertainment[0] : `送 ${entertainment[0]}`;
  if (/家居電話|固網/.test(line)) return locale === "en" ? "Home phone" : line.includes("固網") ? "包家居固網電話" : "家居電話";
  const cut = line.split(/[，。；]/)[0] ?? line;
  return cut.length <= CHIP_LIMIT ? cut : cut.slice(0, CHIP_LIMIT);
}

export type FaceChip = { key: string; label: string; rank: 1 | 2 | 3 | 4 | 5 };

function faceLabel(key: string, locale: "zh" | "en", translate: (text: string) => string) {
  const zh = shortFaceLabel(key, "zh");
  if (locale === "zh") return zh;
  if (zh !== key) return shortFaceLabel(key, "en");
  const en = translate(key).trim();
  return en.length <= CHIP_LIMIT ? en : shortFaceLabel(key, "en");
}

export function selectFaceChips(lines: string[], locale: "zh" | "en", translate: (text: string) => string) {
  const ranked: FaceChip[] = lines.map((line) => {
    const key = line.trim();
    const rank = perkPriority(key);
    const label = rank <= 4 ? faceLabel(key, locale, translate) : translate(key).trim() || key;
    return { key, label, rank };
  });
  const eligible = ranked.filter((chip) => chip.rank <= 4);
  const ordered = [...eligible].sort((a, b) => a.rank - b.rank);
  let face = ordered.slice(0, 4);
  const router = eligible.find((chip) => chip.rank === 3);
  if (router && !face.some((chip) => chip.key === router.key)) {
    face = [...face.slice(0, 3), router].sort((a, b) => a.rank - b.rank);
  }
  const shown = new Set(face.map((chip) => chip.key));
  const more = lines.filter((line) => {
    const key = line.trim();
    const chip = face.find((item) => item.key === key);
    if (!chip) return true;
    const full = translate(key).trim();
    return chip.label !== full && chip.label !== key;
  });
  return { face, more };
}
