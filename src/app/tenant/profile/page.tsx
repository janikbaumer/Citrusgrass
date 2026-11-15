"use client";

import { Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useAuth } from "@/contexts/AuthContext";
import { useLanguage } from "@/contexts/LanguageContext";
import { useTenantApplications } from "@/hooks/useTenantApplications";
import { ProfileHeader } from "@/components/ProfileHeader";
import { ProfileTab } from "@/components/profile/ProfileTab";
import { ApplicationFormTab } from "@/components/profile/ApplicationFormTab";
import { MyApplicationsTab } from "@/components/profile/MyApplicationsTab";
import { MyListingsTab } from "@/components/profile/MyListingsTab";
import { LookingForCard } from "@/components/profile/LookingForCard";
import type { TranslationKey } from "@/lib/i18n/en";

type TabId = "profile" | "application-form" | "my-applications" | "my-listings";

const TABS: { id: TabId; labelKey: TranslationKey }[] = [
  { id: "profile", labelKey: "profileTabs.profile" },
  { id: "application-form", labelKey: "profileTabs.applicationForm" },
  { id: "my-applications", labelKey: "profileTabs.myApplications" },
  { id: "my-listings", labelKey: "profileTabs.myListings" },
];

function isTabId(value: string | null): value is TabId {
  return TABS.some((tab) => tab.id === value);
}

function TenantProfileTabs() {
  const { profile } = useAuth();
  const { user } = useAuth();
  const { t } = useLanguage();
  const searchParams = useSearchParams();
  const applications = useTenantApplications(user?.uid);
  const activeTab: TabId = isTabId(searchParams.get("tab")) ? (searchParams.get("tab") as TabId) : "profile";

  const activeApplications = (applications ?? []).filter(
    (application) => !application.archivedByTenant && application.status !== "declined"
  ).length;

  return (
    <main className="mx-auto w-full max-w-[1240px] px-5 py-8 sm:px-8 sm:py-10 lg:px-12">
      <div className="grid gap-7 lg:grid-cols-[1fr_320px] lg:items-start">
        <div className="min-w-0">
          <ProfileHeader activeApplications={activeApplications} />

          <nav className="mt-2 flex items-center gap-1 overflow-x-auto border-b border-line">
            {TABS.map((tab) => (
              <Link
                key={tab.id}
                href={`/tenant/profile?tab=${tab.id}`}
                className={`flex h-13 shrink-0 items-center px-4 text-base transition ${
                  activeTab === tab.id
                    ? "font-bold text-brand shadow-[inset_0_-3px_0_var(--color-accent)]"
                    : "font-semibold text-muted-strong hover:text-ink"
                }`}
              >
                {t(tab.labelKey)}
              </Link>
            ))}
          </nav>

          <div className="pt-7">
            {activeTab === "profile" && <ProfileTab />}
            {activeTab === "application-form" && <ApplicationFormTab />}
            {activeTab === "my-applications" && <MyApplicationsTab />}
            {activeTab === "my-listings" && <MyListingsTab />}
          </div>

          {!profile && <p className="text-muted">{t("common.loading")}</p>}
        </div>

        <LookingForCard />
      </div>
    </main>
  );
}

export default function TenantProfilePage() {
  return (
    <Suspense fallback={null}>
      <TenantProfileTabs />
    </Suspense>
  );
}
