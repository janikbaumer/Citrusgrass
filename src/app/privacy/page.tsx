"use client";

import { useLanguage } from "@/contexts/LanguageContext";
import { SiteHeader } from "@/components/SiteHeader";
import type { TranslationKey } from "@/lib/i18n/en";

const SECTIONS: { titleKey: TranslationKey; bodyKey: TranslationKey }[] = [
  { titleKey: "privacy.s1Title", bodyKey: "privacy.s1Body" },
  { titleKey: "privacy.s2Title", bodyKey: "privacy.s2Body" },
  { titleKey: "privacy.s3Title", bodyKey: "privacy.s3Body" },
  { titleKey: "privacy.s4Title", bodyKey: "privacy.s4Body" },
  { titleKey: "privacy.s5Title", bodyKey: "privacy.s5Body" },
  { titleKey: "privacy.s6Title", bodyKey: "privacy.s6Body" },
  { titleKey: "privacy.s7Title", bodyKey: "privacy.s7Body" },
  { titleKey: "privacy.s8Title", bodyKey: "privacy.s8Body" },
  { titleKey: "privacy.s9Title", bodyKey: "privacy.s9Body" },
  { titleKey: "privacy.s10Title", bodyKey: "privacy.s10Body" },
];

export default function PrivacyPage() {
  const { t } = useLanguage();

  return (
    <>
      <SiteHeader />

      <main className="mx-auto w-full max-w-2xl flex-1 px-6 py-10 sm:py-16">
        <h1 className="mb-1 text-2xl font-semibold">{t("privacy.title")}</h1>
        <p className="mb-6 text-sm text-muted">{t("privacy.updated")}</p>

        <div className="space-y-6 text-ink">
          <p>{t("privacy.intro")}</p>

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
