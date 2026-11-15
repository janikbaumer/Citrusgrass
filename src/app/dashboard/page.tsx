"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/contexts/AuthContext";
import { useLanguage } from "@/contexts/LanguageContext";
import { SiteHeader } from "@/components/SiteHeader";

export default function DashboardPage() {
  const router = useRouter();
  const { user, profile, loading } = useAuth();
  const { t } = useLanguage();

  useEffect(() => {
    if (loading) return;
    if (!user) {
      router.replace("/login");
      return;
    }
    if (!profile) {
      router.replace("/onboarding");
      return;
    }
    // Roles are merged (see useRequireAccount) - both dashboards are open
    // to everyone, so this picks the one that matches how the account is
    // actually used: the listing side for a company account, the feed
    // for everyone else.
    router.replace(profile.accountKind === "company" ? "/landlord/dashboard" : "/tenant/dashboard");
  }, [loading, user, profile, router]);

  return (
    <>
      <SiteHeader />
      <p className="px-6 py-10 sm:py-16 text-center text-muted">{t("common.loading")}</p>
    </>
  );
}
