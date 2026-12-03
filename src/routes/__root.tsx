import { createRootRoute, HeadContent, Link, Outlet, Scripts, useRouterState } from "@tanstack/react-router";
import { lazy, type ComponentType } from "react";
import { AuthProvider } from "@/lib/auth/provider";
import { PreviewHostBridge } from "@/components/preview-host-bridge";
import { CatalogLive } from "@/components/catalog-live";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { NavProgress } from "@/components/nav-progress";
import { DeferredWhatsApp } from "@/components/whatsapp-widget";
import { GoogleAdsTag } from "@/components/google-ads-tag";
import { IdleMount } from "@/components/idle-mount";
import { ChunkLoadRecovery, LazyIsland } from "@/lib/lazy-island";
import { PwaServiceWorker } from "@/components/pwa-service-worker";
import { I18nProvider, useI18n, usePageTitle } from "@/lib/i18n";
import { keepLangSearch, localeFromHref } from "@/lib/locale";
import { AppErrorComponent } from "@/lib/error-component";
import { SITE } from "@/lib/site";
import { PWA } from "@/lib/pwa";
import {
  NOT_FOUND_SEO,
  canonicalUrlFromMatches,
  documentFallbackTitle,
  documentRobots,
  isNotFoundDocument,
  organizationJsonLd,
} from "@/lib/canonical";
import appCss from "../styles.css?url";

// A 404 chunk must resolve to nothing. The island boundary does not stop React
// from reporting a rejected dynamic import, which replaces /plans for crawlers.
const CompareBar = lazy(() =>
  import("@/components/compare-bar")
    .then((mod) => ({ default: mod.CompareBar }))
    .catch(() => ({ default: () => null })) as Promise<{ default: ComponentType<any> }>,
);
const PwaInstallTip = lazy(() =>
  import("@/components/pwa-install-tip")
    .then((mod) => ({ default: mod.PwaInstallTip }))
    .catch(() => ({ default: () => null })) as Promise<{ default: ComponentType<any> }>,
);
const AiStaffPanel = lazy(() =>
  import("@/components/ai-staff")
    .then((mod) => ({ default: mod.AiStaffPanel }))
    .catch(() => ({ default: () => null })) as Promise<{ default: ComponentType<any> }>,
);
const FirstVisitTour = lazy(() =>
  import("@/components/first-visit-tour")
    .then((mod) => ({ default: mod.FirstVisitTour }))
    .catch(() => ({ default: () => null })) as Promise<{ default: ComponentType<any> }>,
);

export const Route = createRootRoute({
  validateSearch: (search: Record<string, unknown>) => ({
    lang: search.lang === "en" ? ("en" as const) : undefined,
  }),
  search: {
    middlewares: [keepLangSearch as never],
  },
  head: ({ matches }) => {
    const pageUrl = canonicalUrlFromMatches(matches);
    const notFoundDoc = isNotFoundDocument(matches);
    const shareUrl = notFoundDoc ? undefined : pageUrl;
    return {
      meta: [
        { charSet: "utf-8" },
        { name: "viewport", content: "width=device-width, initial-scale=1" },
        { title: documentFallbackTitle(matches) },
        { name: "description", content: notFoundDoc ? NOT_FOUND_SEO.description : SITE.description },
        { name: "theme-color", content: PWA.themeColor },
        { name: "apple-mobile-web-app-title", content: SITE.name },
        { name: "apple-mobile-web-app-capable", content: "yes" },
        { name: "mobile-web-app-capable", content: "yes" },
        { name: "apple-mobile-web-app-status-bar-style", content: "black-translucent" },
        { name: "robots", content: documentRobots(matches) },
        ...(shareUrl ? [{ property: "og:url", content: shareUrl }] : []),
      ],
      links: [
        ...(shareUrl ? [{ rel: "canonical", href: shareUrl }] : []),
        { rel: "icon", href: "/favicon.ico", sizes: "48x48" },
        { rel: "icon", type: "image/svg+xml", href: "/favicon.svg" },
        { rel: "icon", type: "image/png", sizes: "32x32", href: "/favicon-32.png" },
        { rel: "icon", type: "image/png", sizes: "48x48", href: "/favicon-48.png" },
        { rel: "icon", type: "image/png", sizes: "96x96", href: "/favicon-96.png" },
        { rel: "icon", type: "image/png", sizes: "192x192", href: "/icon-192.png" },
        { rel: "icon", type: "image/png", sizes: "512x512", href: "/icon-512.png" },
        { rel: "apple-touch-icon", sizes: "180x180", href: "/apple-touch-icon.png" },
        { rel: "stylesheet", href: appCss },
        { rel: "manifest", href: "/manifest.webmanifest" },
        { rel: "manifest", href: "/__grok/manifest.webmanifest" },
      ],
      scripts: [
        {
          type: "application/ld+json",
          children: JSON.stringify({ "@context": "https://schema.org", ...organizationJsonLd() }),
        },
      ],
    };
  },
  notFoundComponent: NotFound,
  errorComponent: AppErrorComponent,
  component: RootLayout,
});

function NotFoundInner() {
  const { t } = useI18n();
  usePageTitle(`${t("notFound")}｜${SITE.name}`);
  return (
    <div className="mx-auto max-w-lg px-4 py-20 text-center">
      <h1 className="text-title font-semibold">{t("notFound")}</h1>
      <p className="mt-3 text-muted">{t("notFoundLead")}</p>
      <Link to="/" className="mt-6 inline-flex h-11 items-center rounded-md bg-primary px-5 text-sm font-medium text-primary-foreground">
        {t("backHome")}
      </Link>
    </div>
  );
}

/** Global 404 can replace the root layout, so it must carry its own provider. */
function NotFound() {
  return (
    <I18nProvider>
      <NotFoundInner />
    </I18nProvider>
  );
}

function SkipLink() {
  const { t } = useI18n();
  return (
    <a
      href="#main"
      className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:bg-primary focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-primary-foreground"
    >
      {t("skipMain")}
    </a>
  );
}

function PageShell() {
  return (
    <main id="main" className="flex-1">
      <div className="page-shell">
        <CatalogLive>
          <Outlet />
        </CatalogLive>
      </div>
    </main>
  );
}

function RootLayout() {
  const href = useRouterState({ select: (s) => s.location.href });
  const locale = localeFromHref(href);
  return (
    <html
      lang={locale === "en" ? "en" : "zh-HK"}
      className="antialiased"
      style={{ backgroundColor: "#F4F8FF" }}
      suppressHydrationWarning
    >
      <head>
        <HeadContent />
      </head>
      <body className="min-h-dvh bg-bg text-fg">
        <ChunkLoadRecovery />
        <PreviewHostBridge />
        <GoogleAdsTag />
        <PwaServiceWorker />
        <NavProgress />
        <I18nProvider>
          <AuthProvider>
            <SkipLink />
            <div className="flex min-h-dvh flex-col">
              <SiteHeader />
              <PageShell />
              <IdleMount>
                <LazyIsland>
                  <PwaInstallTip />
                </LazyIsland>
              </IdleMount>
              <SiteFooter />
            </div>
            <IdleMount>
              <LazyIsland>
                <CompareBar />
              </LazyIsland>
              <LazyIsland>
                <AiStaffPanel />
              </LazyIsland>
              <LazyIsland>
                <FirstVisitTour />
              </LazyIsland>
            </IdleMount>
            <DeferredWhatsApp />
          </AuthProvider>
        </I18nProvider>
        <Scripts />
      </body>
    </html>
  );
}
