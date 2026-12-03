/**
 * Approved classification merges. The old URL stays in the router so a missed
 * edge redirect still renders, and the head canonical points at the target.
 * `/guides/home-broadband-2026` is not in this map.
 * `/guides/shop-broadband` was approved on 2026-12-03.
 */
export const GUIDE_REDIRECTS: Record<string, string> = {
  "is-1000m-enough": "/guides/1000m-or-2500m",
  "village-fees": "/guides/village",
  "village-cmhk": "/guides/village",
  "village-onsite": "/guides/village",
  "village-5g-test": "/guides/village",
  "shop-broadband": "/guides/business",
};
