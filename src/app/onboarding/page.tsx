"use client";

import { Suspense, useEffect, useRef } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useAuth } from "@/contexts/AuthContext";
import { useLanguage } from "@/contexts/LanguageContext";
import { createUserProfile } from "@/lib/user";
import { isSafeRedirect } from "@/lib/safeRedirect";
import { BrandLink } from "@/components/BrandLink";
import { PillLink } from "@/components/ui/PillButton";
import type { TranslationKey } from "@/lib/i18n/en";

const CARDS: { titleKey: TranslationKey; bodyKey: TranslationKey; tab: string }[] = [
  { titleKey: "welcome.aboutYou", bodyKey: "welcome.aboutYouBody", tab: "profile" },
  { titleKey: "welcome.documents", bodyKey: "welcome.documentsBody", tab: "application-form" },
  { titleKey: "welcome.lookingFor", bodyKey: "welcome.lookingForBody", tab: "profile" },
];

// Design artboard 02. The old landlord/tenant role picker is gone -
// accounts are merged, and the private-vs-company question is asked once,
// when someone first publishes a listing.
function Onboarding() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const next = searchParams.get("next");
  const { user, profile, loading } = useAuth();
  const { t } = useLanguage();
  // A ref, not state: this only guards against the effect firing twice
  // (StrictMode, or a re-render before the profile snapshot lands) and
  // nothing renders differently because of it.
  const creatingRef = useRef(false);

  useEffect(() => {
    if (loading) return;
    if (!user) {
      router.replace("/login");
      return;
    }
    // Someone who already has a profile must never re-run createUserProfile
    // below: it does a full setDoc, which would wipe their profile back to
    // a blank slate.
    if (profile) {
      router.replace(isSafeRedirect(next) ? next : "/dashboard");
      return;
    }
    // No profile yet - create the blank one, then show the welcome screen.
    if (!creatingRef.current) {
      creatingRef.current = true;
      createUserProfile(user, "tenant");
    }
  }, [loading, user, profile, next, router]);

  if (loading || !user) {
    return <p className="px-6 py-10 text-center text-muted sm:py-16">{t("common.loading")}</p>;
  }

  const firstName = profile?.firstName || user.displayName?.split(" ")[0] || "";

  return (
    <>
      <header className="border-b border-line bg-white px-5 sm:px-8 lg:px-12">
        <div className="mx-auto flex h-[76px] w-full max-w-[1240px] items-center">
          <BrandLink className="font-display text-2xl font-extrabold text-ink" />
        </div>
      </header>

      <main className="mx-auto w-full max-w-[720px] px-5 py-14 text-center sm:py-20">
        <h1 className="font-display text-[36px] font-extrabold leading-tight text-ink sm:text-[48px]">
          {t("welcome.title", { name: firstName })}
        </h1>
        <p className="mx-auto mt-3 max-w-[520px] text-[17px] leading-relaxed text-muted-strong">
          {t("welcome.subtitle")}
        </p>

        <div className="mt-10 grid gap-4 sm:grid-cols-3">
          {CARDS.map((card) => (
            <Link
              key={card.titleKey}
              href={`/tenant/profile?tab=${card.tab}`}
              className="flex flex-col gap-2 rounded-[20px] bg-surface p-5 text-left transition hover:shadow-warm-sm"
            >
              <span className="font-bold text-ink">{t(card.titleKey)}</span>
              <span className="text-[13px] leading-relaxed text-muted">{t(card.bodyKey)}</span>
            </Link>
          ))}
        </div>

        <PillLink
          href={isSafeRedirect(next) ? next : "/tenant/profile"}
          tone="brand"
          size="lg"
          className="mt-10"
        >
          {t("welcome.goToProfile")}
        </PillLink>
      </main>
    </>
  );
}

export default function OnboardingPage() {
  return (
    <Suspense fallback={null}>
      <Onboarding />
    </Suspense>
  );
}
