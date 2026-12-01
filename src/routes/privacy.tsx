import { createFileRoute, Link } from "@tanstack/react-router";
import { Mail } from "lucide-react";
import { Button } from "@/components/ui/button";
import { QuoteLink } from "@/components/quote-link";
import { WhatsAppTip } from "@/components/whatsapp-tip";
import { useI18n, usePageTitle } from "@/lib/i18n";
import { PRIVACY_SEO, canonicalUrl, shareHead } from "@/lib/canonical";
import { PRIVACY_UPDATED, SITE } from "@/lib/site";
import { AppErrorInner } from "@/lib/error-component";
import type { MessageKey } from "@/lib/messages";

export const Route = createFileRoute("/privacy")({
  component: PrivacyPage,
  errorComponent: AppErrorInner,
  head: () => shareHead(PRIVACY_SEO, canonicalUrl("/privacy")),
});

const SECTIONS: { title: MessageKey; body: MessageKey | MessageKey[] }[] = [
  { title: "privacyController", body: "privacyControllerText" },
  { title: "privacyCollect", body: "privacyCollectText" },
  { title: "privacyUse", body: "privacyUseText" },
  { title: "privacyContactHow", body: "privacyContactHowText" },
  { title: "privacyThird", body: "privacyThirdText" },
  { title: "privacyKeep", body: "privacyKeepText" },
  { title: "privacyRights", body: "privacyRightsText" },
  {
    title: "privacyAndroid",
    body: ["privacyAndroidP1", "privacyAndroidP2", "privacyAndroidP3"],
  },
  { title: "privacyUpdate", body: "privacyUpdateText" },
];

function PrivacyPage() {
  const { t } = useI18n();
  usePageTitle(PRIVACY_SEO.title);
  const vars = { phone: SITE.phoneDisplay, email: SITE.leadEmail, date: PRIVACY_UPDATED, name: SITE.name };

  return (
    <div className="mx-auto max-w-2xl px-4 py-10">
      <h1 className="text-title font-semibold">{t("privacyTitle")}</h1>
      <p className="mt-4 text-sm leading-relaxed text-muted">{t("privacyLead")}</p>

      {SECTIONS.map((section) => {
        const paragraphs = Array.isArray(section.body) ? section.body : [section.body];
        return (
          <section key={section.title} className="mt-8">
            <h2 className="text-lg font-semibold">{t(section.title)}</h2>
            {paragraphs.map((paragraph) => (
              <p key={paragraph} className="mt-3 text-sm leading-relaxed text-muted">
                {t(paragraph, vars)}
              </p>
            ))}
          </section>
        );
      })}

      <section className="mt-10">
        <h2 className="text-lg font-semibold">{t("contactUs")}</h2>
        <p className="mt-3 text-sm leading-relaxed text-muted">{t("contactUsLead")}</p>
        <p className="mt-3 text-sm">
          <a href={`mailto:${SITE.leadEmail}`} className="text-accent underline-offset-4 hover:underline">
            {SITE.leadEmail}
          </a>
        </p>
        <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
          <QuoteLink showNumber siteNumber />
          <Button asChild variant="outline">
            <a href={`mailto:${SITE.leadEmail}`}>
              <Mail />
              {t("emailUs")}
            </a>
          </Button>
          <Button asChild variant="outline">
            <Link to="/quote">{t("formQuote")}</Link>
          </Button>
        </div>
      </section>
      <WhatsAppTip className="mt-3" />
    </div>
  );
}
