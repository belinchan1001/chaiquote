/**
 * HTML documents are not cached. A cached document keeps requesting the
 * previous deployment's hashed `/assets/*` files after those files are gone.
 * Long-lived caching stays on `/assets/*` in `vercel.json` (`immutable`).
 *
 * `no-cache` is set on `Cache-Control`, `CDN-Cache-Control`, and
 * `Vercel-CDN-Cache-Control` together. Vercel forwards the CDN headers, so a
 * long `s-maxage` on only one of them would still store HTML. Do not add
 * `stale-while-revalidate`: a stale document is served while revalidation
 * runs, which is the failure this policy avoids.
 *
 * Skip one-time offer links, install tutorial, and cookie'd responses.
 */
const HTML_NO_CACHE = "no-cache";

interface HtmlCacheEvent {
  url: URL;
  req: { method?: string };
}

function shouldCacheHtml(event: HtmlCacheEvent, response: Response): boolean {
  const method = (event.req.method ?? "GET").toUpperCase();
  if (method !== "GET" && method !== "HEAD") return false;
  if (event.url.pathname.startsWith("/offers")) return false;
  if (event.url.pathname.startsWith("/api/")) return false;
  if (event.url.searchParams.has("install")) return false;
  if (response.headers.has("set-cookie")) return false;
  const type = String(response.headers.get("content-type") ?? "");
  return type.includes("text/html");
}

export default async function htmlCacheMiddleware(
  event: HtmlCacheEvent,
  next: () => unknown | Promise<unknown>,
): Promise<unknown> {
  const result = await next();
  if (!(result instanceof Response) || !shouldCacheHtml(event, result)) return result;
  const path = event.url.pathname;
  if (
    result.status === 404 ||
    path === "/staff" ||
    path === "/desk" ||
    path === "/sales" ||
    path === "/sales/register"
  ) {
    const headers = new Headers(result.headers);
    headers.set("Cache-Control", "private, no-store");
    headers.set("CDN-Cache-Control", "private, no-store");
    headers.set("Vercel-CDN-Cache-Control", "private, no-store");
    return new Response(result.body, {
      status: result.status,
      statusText: result.statusText,
      headers,
    });
  }
  const headers = new Headers(result.headers);
  headers.set("Cache-Control", HTML_NO_CACHE);
  headers.set("CDN-Cache-Control", HTML_NO_CACHE);
  headers.set("Vercel-CDN-Cache-Control", HTML_NO_CACHE);
  // 404 returns above. A 5xx HTML document is the global error screen.
  if (result.status >= 500) {
    headers.set("X-Robots-Tag", "noindex, follow");
  }
  return new Response(result.body, {
    status: result.status,
    statusText: result.statusText,
    headers,
  });
}
