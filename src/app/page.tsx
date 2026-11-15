"use client";

import { useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/contexts/AuthContext";
import { useLanguage } from "@/contexts/LanguageContext";
import { SiteHeader } from "@/components/SiteHeader";
import { Pill } from "@/components/ui/Pill";
import { PillLink } from "@/components/ui/PillButton";
import type { TranslationKey } from "@/lib/i18n/en";

const STEPS: { num: string; titleKey: TranslationKey; bodyKey: TranslationKey }[] = [
  { num: "01", titleKey: "landing.step1Title", bodyKey: "landing.step1Body" },
  { num: "02", titleKey: "landing.step2Title", bodyKey: "landing.step2Body" },
  { num: "03", titleKey: "landing.step3Title", bodyKey: "landing.step3Body" },
];

const FEATURES: { titleKey: TranslationKey; bodyKey: TranslationKey }[] = [
  { titleKey: "landing.feature1Title", bodyKey: "landing.feature1Body" },
  { titleKey: "landing.feature2Title", bodyKey: "landing.feature2Body" },
  { titleKey: "landing.feature3Title", bodyKey: "landing.feature3Body" },
  { titleKey: "landing.feature4Title", bodyKey: "landing.feature4Body" },
];

// Design artboard 00.
export default function Home() {
  const router = useRouter();
  const { user, profile, loading } = useAuth();
  const { t } = useLanguage();

  useEffect(() => {
    if (loading || !user) return;
    router.replace(profile ? "/dashboard" : "/onboarding");
  }, [loading, user, profile, router]);

  if (user) return <SiteHeader />;

  return (
    <>
      <SiteHeader />

      <main className="flex flex-1 flex-col">
        <section className="mx-auto w-full max-w-[1240px] px-5 py-14 text-center sm:px-8 sm:py-20 lg:px-12">
          <h1 className="mx-auto max-w-[14ch] font-display text-[44px] font-extrabold leading-[1.02] text-brand sm:text-[64px] lg:text-[76px]">
            {t("landing.heroTitle")}
          </h1>
          <p className="mx-auto mt-5 max-w-[46ch] text-lg text-muted-strong sm:text-xl">
            {t("landing.heroSubtitle")}
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <PillLink href="/login" tone="brand" size="lg">
              {t("landing.getStarted")}
            </PillLink>
            <PillLink href="/browse" tone="white" size="lg">
              {t("publicHeader.browse")}
            </PillLink>
          </div>

          <div className="mt-14 grid gap-5 text-left md:grid-cols-2">
            <div className="rounded-[28px] bg-surface p-6">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-extrabold uppercase tracking-[0.07em] text-muted">
                  {t("landing.renterProfile")}
                </span>
                <Pill tone="soft">{t("landing.readyToSend")}</Pill>
              </div>
              <div className="mt-4 flex items-center gap-3">
                <span className="flex h-14 w-14 items-center justify-center rounded-full bg-white font-display text-lg font-extrabold text-brand">
                  LM
                </span>
                <div>
                  <p className="font-display text-xl font-extrabold text-ink">{t("landing.sampleName")}</p>
                  <p className="text-[13px] text-muted">{t("landing.sampleHeadline")}</p>
                </div>
              </div>
              <dl className="mt-5 flex flex-col gap-2 text-sm">
                <Row label={t("profileTab.rentalHistory")} value={t("landing.sampleHistory")} />
                <Row label={t("applicationForm.documentsHeading")} value={t("landing.sampleDocs")} />
              </dl>
              <p className="mt-4 text-[13px] leading-relaxed text-body">{t("landing.sampleAbout")}</p>
            </div>

            <div className="rounded-[28px] bg-surface p-6">
              <div className="flex items-center gap-2">
                <Pill tone="outline">{t("property.statusActive")}</Pill>
                <Pill tone="lime">{t("pipeline.applicationSent")}</Pill>
              </div>
              <div className="mt-4 flex h-32 items-center justify-center rounded-[20px] bg-accent">
                <svg viewBox="0 0 24 24" fill="none" stroke="#2B4A33" strokeWidth="1.3" className="h-10 w-10">
                  <path d="M3 10.5 12 4l9 6.5V20a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1z" />
                  <path d="M9.5 21v-6h5v6" />
                </svg>
              </div>
              <p className="mt-4 font-display text-xl font-extrabold text-ink">
                {t("landing.sampleListing")}
              </p>
              <p className="text-[13px] text-muted">{t("landing.sampleListingMeta")}</p>
              <p className="mt-2 font-display text-[28px] font-extrabold text-brand">CHF 2&apos;630/mo</p>
              <div className="mt-4 flex items-start gap-2 rounded-[14px] bg-white p-3">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-brand text-xs text-white">
                  ✓
                </span>
                <span className="text-[13px]">
                  <span className="block font-bold text-ink">{t("landing.profileAttached")}</span>
                  <span className="block text-muted">{t("landing.profileAttachedBody")}</span>
                </span>
              </div>
            </div>
          </div>
        </section>

        <section className="border-t border-line py-16">
          <div className="mx-auto w-full max-w-[1240px] px-5 text-center sm:px-8 lg:px-12">
            <span className="text-[11px] font-extrabold uppercase tracking-[0.07em] text-muted">
              {t("landing.simpleByDesign")}
            </span>
            <h2 className="mt-2 font-display text-[32px] font-extrabold text-brand sm:text-[40px]">
              {t("landing.howItWorksTitle")}
            </h2>
            <div className="mt-10 grid gap-5 text-left md:grid-cols-3">
              {STEPS.map((step) => (
                <div key={step.num} className="rounded-[28px] bg-surface p-7">
                  <span className="text-sm font-extrabold tracking-wide text-muted">{step.num}</span>
                  <h3 className="mt-8 text-xl font-bold text-ink">{t(step.titleKey)}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted">{t(step.bodyKey)}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="border-t border-line bg-surface py-16">
          <div className="mx-auto w-full max-w-[1240px] px-5 text-center sm:px-8 lg:px-12">
            <span className="text-[11px] font-extrabold uppercase tracking-[0.07em] text-muted">
              {t("landing.whatYouGet")}
            </span>
            <h2 className="mx-auto mt-2 max-w-[20ch] font-display text-[32px] font-extrabold leading-tight text-brand sm:text-[40px]">
              {t("landing.whatYouGetTitle")}
            </h2>
            <div className="mx-auto mt-12 grid max-w-[46rem] gap-10 sm:grid-cols-2">
              {FEATURES.map((feature) => (
                <div key={feature.titleKey}>
                  <h3 className="font-bold text-brand">{t(feature.titleKey)}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted">{t(feature.bodyKey)}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="bg-brand py-16 text-white">
          <div className="mx-auto grid w-full max-w-[1240px] gap-6 px-5 sm:px-8 lg:grid-cols-[1fr_2fr] lg:px-12">
            <span className="text-[11px] font-extrabold uppercase tracking-[0.07em] text-white/60">
              {t("about.title")}
            </span>
            <div>
              <h2 className="font-display text-[32px] font-extrabold leading-tight sm:text-[40px]">
                {t("landing.aboutTitle")}
              </h2>
              <p className="mt-4 max-w-[60ch] leading-relaxed text-white/80">{t("about.p1")}</p>
              <Link href="/about" className="mt-4 inline-block font-bold text-accent hover:underline">
                {t("common.readMore")}
              </Link>
            </div>
          </div>
        </section>

        <section className="py-16">
          <div className="mx-auto w-full max-w-[1240px] px-5 sm:px-8 lg:px-12">
            <div className="rounded-[28px] border border-dashed border-line-strong p-12 text-center">
              <span className="text-[11px] font-extrabold uppercase tracking-[0.07em] text-muted">
                {t("landing.partnersTitle")}
              </span>
              <h3 className="mt-2 font-display text-2xl font-extrabold text-brand">
                {t("landing.comingSoon")}
              </h3>
              <p className="mx-auto mt-2 max-w-[40ch] text-sm text-muted">
                {t("landing.partnersSubtitle")}
              </p>
            </div>
          </div>
        </section>
      </main>
    </>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between rounded-[14px] bg-white px-4 py-2.5">
      <dt className="text-muted">{label}</dt>
      <dd className="font-bold text-ink">{value}</dd>
    </div>
  );
}
