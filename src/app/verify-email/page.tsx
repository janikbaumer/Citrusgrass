"use client";

import { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useAuth } from "@/contexts/AuthContext";
import { useLanguage } from "@/contexts/LanguageContext";
import { BrandLink } from "@/components/BrandLink";
import { PillButton } from "@/components/ui/PillButton";
import { sendVerificationEmail } from "@/lib/emailVerification";
import { authErrorKey } from "@/lib/authErrors";
import { isSafeRedirect } from "@/lib/safeRedirect";

// How often to re-check Firebase while this tab is open, so clicking the
// link in the email (usually in another tab) moves this one on by itself.
const POLL_MS = 5000;

// Where every unverified email/password account is held (see
// EmailVerificationGuard) until they click the link in their inbox.
// Google sign-ins arrive already verified and never see this page.
function VerifyEmail() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const next = searchParams.get("next");
  const nextParam = isSafeRedirect(next) ? next : null;
  const { user, profile, loading, emailVerified, refreshUser, signOut } = useAuth();
  const { t } = useLanguage();

  const [checking, setChecking] = useState(false);
  const [resending, setResending] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Leave as soon as there's nothing to verify: signed out -> login,
  // verified -> wherever a fresh sign-in would have gone.
  useEffect(() => {
    if (loading) return;
    if (!user) {
      router.replace("/login");
      return;
    }
    if (!emailVerified) return;
    if (profile) {
      router.replace(nextParam ?? "/dashboard");
    } else {
      router.replace(nextParam ? `/onboarding?next=${encodeURIComponent(nextParam)}` : "/onboarding");
    }
  }, [loading, user, profile, emailVerified, nextParam, router]);

  useEffect(() => {
    if (!user || emailVerified) return;
    const check = () => {
      refreshUser().catch(() => {
        // Transient (offline etc.) - the next poll retries.
      });
    };
    const interval = window.setInterval(check, POLL_MS);
    window.addEventListener("focus", check);
    return () => {
      window.clearInterval(interval);
      window.removeEventListener("focus", check);
    };
  }, [user, emailVerified, refreshUser]);

  async function handleCheckNow() {
    setError(null);
    setMessage(null);
    setChecking(true);
    try {
      await refreshUser();
      // Still unverified after a fresh reload - say so, otherwise the
      // redirect effect above takes over.
      if (!user?.emailVerified) setMessage(t("verifyEmail.notYet"));
    } catch (err) {
      setError(t(authErrorKey(err)));
    } finally {
      setChecking(false);
    }
  }

  async function handleResend() {
    if (!user) return;
    setError(null);
    setMessage(null);
    setResending(true);
    try {
      await sendVerificationEmail(user, nextParam);
      setMessage(t("verifyEmail.resent"));
    } catch (err) {
      setError(t(authErrorKey(err)));
    } finally {
      setResending(false);
    }
  }

  async function handleUseDifferentEmail() {
    await signOut();
    router.replace(nextParam ? `/login?mode=signup&next=${encodeURIComponent(nextParam)}` : "/login?mode=signup");
  }

  return (
    <>
      <header className="border-b border-line bg-white px-5 sm:px-8 lg:px-12">
        <div className="mx-auto flex h-[76px] w-full max-w-[1240px] items-center">
          <BrandLink className="font-display text-2xl font-extrabold text-ink" />
        </div>
      </header>

      {loading || !user || emailVerified ? (
        <p className="px-6 py-10 text-center text-muted sm:py-16">{t("common.loading")}</p>
      ) : (
        <main className="mx-auto w-full max-w-[520px] px-5 py-12 text-center sm:py-16">
          <h1 className="font-display text-[32px] font-extrabold leading-tight text-ink sm:text-[40px]">
            {t("verifyEmail.title")}
          </h1>
          <p className="mt-3 text-[15px] leading-relaxed text-muted-strong">
            {t("verifyEmail.body", { email: user.email ?? "" })}
          </p>
          <p className="mt-2 text-[13px] leading-relaxed text-muted">{t("verifyEmail.spamHint")}</p>

          <div className="mt-8 flex flex-col items-center gap-3">
            <PillButton tone="brand" size="lg" onClick={handleCheckNow} disabled={checking} className="w-full sm:w-auto">
              {checking ? t("verifyEmail.checking") : t("verifyEmail.checkNow")}
            </PillButton>
            <PillButton tone="white" onClick={handleResend} disabled={resending} className="w-full sm:w-auto">
              {resending ? t("verifyEmail.resending") : t("verifyEmail.resend")}
            </PillButton>
            <PillButton tone="ghost" size="sm" onClick={handleUseDifferentEmail}>
              {t("verifyEmail.useDifferentEmail")}
            </PillButton>
          </div>

          {message && <p className="mt-5 text-sm text-good">{message}</p>}
          {error && <p className="mt-5 text-sm text-danger">{error}</p>}
        </main>
      )}
    </>
  );
}

export default function VerifyEmailPage() {
  return (
    <Suspense fallback={null}>
      <VerifyEmail />
    </Suspense>
  );
}
