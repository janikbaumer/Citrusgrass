"use client";

import Link from "next/link";
import { useAuth } from "@/contexts/AuthContext";
import { useLanguage } from "@/contexts/LanguageContext";

export function BrandLink({ className }: { className?: string }) {
  const { user, profile, loading } = useAuth();
  const { t } = useLanguage();
  // Signed in, the wordmark goes to the feed rather than the marketing
  // page - nobody with an account wants the landing copy again.
  const href = !loading && user && profile ? "/tenant/dashboard" : "/";

  return (
    <Link href={href} className={className}>
      {t("publicHeader.brand")}
    </Link>
  );
}
