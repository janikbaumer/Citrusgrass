"use client";

import { useLanguage } from "@/contexts/LanguageContext";
import { SiteHeader } from "@/components/SiteHeader";
import type { TranslationKey } from "@/lib/i18n/en";

const SECTIONS: { titleKey: TranslationKey; bodyKey: TranslationKey }[] = [
  { titleKey: "terms.s1Title", bodyKey: "terms.s1Body" },
  { titleKey: "terms.s2Title", bodyKey: "terms.s2Body" },
  { titleKey: "terms.s3Title", bodyKey: "terms.s3Body" },
  { titleKey: "terms.s4Title", bodyKey: "terms.s4Body" },
  { titleKey: "terms.s5Title", bodyKey: "terms.s5Body" },
  { titleKey: "terms.s6Title", bodyKey: "terms.s6Body" },
  { titleKey: "terms.s7Title", bodyKey: "terms.s7Body" },
  { titleKey: "terms.s8Title", bodyKey: "terms.s8Body" },
  { titleKey: "terms.s9Title", bodyKey: "terms.s9Body" },
];

export default function TermsPage() {
  const { t } = useLanguage();

  return (
    <>
      <SiteHeader />

      <main className="mx-auto w-full max-w-2xl flex-1 px-6 py-10 sm:py-16">
        <h1 className="mb-1 text-2xl font-semibold">{t("terms.title")}</h1>
        <p className="mb-6 text-sm text-muted">{t("terms.updated")}</p>

        <div className="space-y-6 text-ink">
          <p>{t("terms.intro")}</p>

          {SECTIONS.map((section) => (
            <div key={section.titleKey} className="space-y-2">
              <h2 className="text-lg font-semibold">{t(section.titleKey)}</h2>
              <p className="text-sm">{t(section.bodyKey)}</p>
            </div>
          ))}
        </div>
      </main>
    </>
  );
}
