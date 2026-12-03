/**
 * Transitional housing is not public rental housing. The catalogue row may
 * still say `public` because that was the only housing value when the row
 * was added. Names here are the new-intake projects whose own aliases, or
 * Bill's 2026-11-30 check, identify them as transitional.
 */
const TRANSITIONAL_HOUSING_NAMES = new Set([
  "路德會雙魚薈",
  "路德會七星薈",
  "新田部屋",
  "恒攸新苑",
  "博愛昇平村",
  "流浮東寓",
  "寶庭居",
  "賢庭居",
  "啟福居",
  "善樓",
  "樂善村",
  "悅安居",
  "光廈",
  // Same terraced-home series as 寶庭居 / 賢庭居 (Yap Ting Terraced Home).
  "邑庭居",
]);

export function isTransitionalHousingEstate(estate: {
  name: string;
  aliases?: readonly string[];
}): boolean {
  if (TRANSITIONAL_HOUSING_NAMES.has(estate.name)) return true;
  return (estate.aliases ?? []).some((alias) => alias.includes("過渡性房屋"));
}
