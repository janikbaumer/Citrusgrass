"use client";

import { useEffect, type ReactNode } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "@/contexts/AuthContext";
import { useLanguage } from "@/contexts/LanguageContext";

// Pages an unverified (but signed-in) user may still see. Everything else
// is replaced by a redirect to /verify-email - the page itself is never
// mounted, so it can't fire Firestore reads/writes or redirects of its own
// that would race this one.
const ALLOWED_UNVERIFIED = ["/verify-email", "/browse", "/terms", "/privacy", "/about", "/faq", "/contact"];

function isAllowed(pathname: string): boolean {
  return ALLOWED_UNVERIFIED.some((path) => pathname === path || pathname.startsWith(`${path}/`));
}

// App-wide half of the email-verification requirement (the other half is
// the email_verified check in firestore.rules/storage.rules, which is
// what actually enforces it - this guard is the UX). Signed-out visitors
// and verified users pass straight through.
export function EmailVerificationGuard({ children }: { children: ReactNode }) {
  const { user, loading, emailVerified } = useAuth();
  const { t } = useLanguage();
  const pathname = usePathname();
  const router = useRouter();

  const blocked = !loading && !!user && !emailVerified && !isAllowed(pathname);

  useEffect(() => {
    if (!blocked) return;
    // Keep where they were headed (e.g. an /apply/... deep link), so it
    // survives the verification detour like any other auth detour.
    const target = `${pathname}${window.location.search}`;
    const next = target === "/" || target.startsWith("/login") ? null : target;
    router.replace(next ? `/verify-email?next=${encodeURIComponent(next)}` : "/verify-email");
  }, [blocked, pathname, router]);

  if (blocked) {
    return <p className="px-6 py-10 text-center text-muted sm:py-16">{t("common.loading")}</p>;
  }
  return <>{children}</>;
}
