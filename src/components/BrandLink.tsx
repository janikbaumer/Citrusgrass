"use client";

import Link from "next/link";
import { useAuth } from "@/contexts/AuthContext";
import { useLanguage } from "@/contexts/LanguageContext";

export function BrandLink({ className }: { className?: string }) {
  const { user, profile, loading } = useAuth();
  const { t } = useLanguage();
  const href = !loading && user && profile ? `/${profile.role}/dashboard` : "/";

  return (
    <Link href={href} className={className}>
      {t("publicHeader.brand")}
    </Link>
  );
}
