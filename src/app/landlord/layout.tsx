"use client";

import type { ReactNode } from "react";
import { useRequireAccount } from "@/hooks/useRequireAccount";
import { useLanguage } from "@/contexts/LanguageContext";
import { AppHeader } from "@/components/AppHeader";

export default function LandlordLayout({ children }: { children: ReactNode }) {
  const { ready } = useRequireAccount();
  const { t } = useLanguage();

  if (!ready) {
    return <p className="px-6 py-10 text-center text-muted sm:py-16">{t("common.loading")}</p>;
  }

  return (
    <div className="flex flex-1 flex-col">
      <AppHeader context="lister" />
      <div className="flex flex-1 flex-col">{children}</div>
    </div>
  );
}
