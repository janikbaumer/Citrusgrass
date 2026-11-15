"use client";

import { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import {
  GoogleAuthProvider,
  createUserWithEmailAndPassword,
  sendPasswordResetEmail,
  setPersistence,
  browserLocalPersistence,
  browserSessionPersistence,
  signInWithEmailAndPassword,
  signInWithPopup,
} from "firebase/auth";
import { auth } from "@/lib/firebase";
import { userProfileExists } from "@/lib/user";
import { authErrorKey } from "@/lib/authErrors";
import { sendVerificationEmail } from "@/lib/emailVerification";
import { isSafeRedirect } from "@/lib/safeRedirect";
import { useAuth } from "@/contexts/AuthContext";
import { useLanguage } from "@/contexts/LanguageContext";
import { GoogleButton } from "@/components/GoogleButton";
import { BrandLink } from "@/components/BrandLink";

const inputClass =
  "w-full rounded-xl border border-line-strong bg-white px-4 py-3 text-sm focus:border-brand focus:outline-none";

type Mode = "signin" | "signup";

// Design artboard 01, with sign-in and sign-up as two explicit modes of
// the same screen (/register forwards here with ?mode=signup). They used
// to be one implicit "try to create, else sign in" form, which silently
// created a new account for any mistyped address and let anyone register
// with an email they don't own. Now sign-in only signs in, and a new
// email/password account must verify its address (see /verify-email and
// EmailVerificationGuard) before it can use the app.
function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const next = searchParams.get("next");
  const nextParam = isSafeRedirect(next) ? next : null;
  const { user, profile, loading: authLoading, emailVerified } = useAuth();
  const { t } = useLanguage();

  const [mode, setMode] = useState<Mode>(searchParams.get("mode") === "signup" ? "signup" : "signin");

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [keepSignedIn, setKeepSignedIn] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [resetError, setResetError] = useState<string | null>(null);
  const [resetMessage, setResetMessage] = useState<string | null>(null);
  const [resettingPassword, setResettingPassword] = useState(false);

  // Skip the redirect while a submit is in flight: handleSubmit/
  // routeAfterSignIn decide where a fresh sign-in goes (and sign-up has
  // to send the verification email first).
  useEffect(() => {
    if (authLoading || !user || submitting) return;
    const withNext = (path: string) => (nextParam ? `${path}?next=${encodeURIComponent(nextParam)}` : path);
    if (!emailVerified) router.replace(withNext("/verify-email"));
    else router.replace(profile ? (nextParam ?? "/dashboard") : withNext("/onboarding"));
  }, [authLoading, user, profile, emailVerified, nextParam, router, submitting]);

  function switchMode(newMode: Mode) {
    setMode(newMode);
    setError(null);
    setResetError(null);
    setResetMessage(null);
  }

  async function routeAfterSignIn(uid: string, verified: boolean) {
    if (!verified) {
      router.push(isSafeRedirect(next) ? `/verify-email?next=${encodeURIComponent(next)}` : "/verify-email");
      return;
    }
    const exists = await userProfileExists(uid);
    if (!exists) {
      router.push(isSafeRedirect(next) ? `/onboarding?next=${encodeURIComponent(next)}` : "/onboarding");
      return;
    }
    router.push(isSafeRedirect(next) ? next : "/dashboard");
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      await setPersistence(auth, keepSignedIn ? browserLocalPersistence : browserSessionPersistence);
      if (mode === "signup") {
        const credential = await createUserWithEmailAndPassword(auth, email, password);
        // If sending fails (e.g. rate-limited), the account still exists -
        // /verify-email has a resend button, so carry on rather than
        // stranding them on an error here.
        await sendVerificationEmail(credential.user, nextParam).catch(() => {});
        await routeAfterSignIn(credential.user.uid, false);
      } else {
        const credential = await signInWithEmailAndPassword(auth, email, password);
        await routeAfterSignIn(credential.user.uid, credential.user.emailVerified);
      }
    } catch (err) {
      setError(t(authErrorKey(err)));
    } finally {
      setSubmitting(false);
    }
  }

  async function handleForgotPassword() {
    setResetError(null);
    setResetMessage(null);
    if (!email) {
      setResetError(t("login.enterEmailFirst"));
      return;
    }
    setResettingPassword(true);
    try {
      await sendPasswordResetEmail(auth, email);
      setResetMessage(t("login.resetEmailSent"));
    } catch (err) {
      setResetError(t(authErrorKey(err)));
    } finally {
      setResettingPassword(false);
    }
  }

  async function handleGoogleSignIn() {
    setError(null);
    setSubmitting(true);
    try {
      const credential = await signInWithPopup(auth, new GoogleAuthProvider());
      await routeAfterSignIn(credential.user.uid, credential.user.emailVerified);
    } catch (err) {
      setError(t(authErrorKey(err)));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <>
      <header className="border-b border-line bg-white px-5 sm:px-8 lg:px-12">
        <div className="mx-auto flex h-[76px] w-full max-w-[1240px] items-center justify-between">
          <BrandLink className="font-display text-2xl font-extrabold text-ink" />
          <Link href="/" className="text-sm font-semibold text-muted-strong hover:text-ink">
            {t("auth.backToHome")}
          </Link>
        </div>
      </header>

      {!authLoading && !user && (
        <div className="mx-auto w-full max-w-[460px] px-5 py-12 sm:py-16">
          <h1 className="font-display text-[32px] font-extrabold leading-tight text-ink sm:text-[40px]">
            {mode === "signup" ? t("auth.signUpTitle") : t("auth.signInTitle")}
          </h1>
          <p className="mt-2 text-[15px] leading-relaxed text-muted-strong">
            {mode === "signup" ? t("auth.signUpSubtitle") : t("auth.signInSubtitle")}
          </p>

          <form onSubmit={handleSubmit} className="mt-7 flex flex-col gap-4">
            <label className="text-[13px] font-semibold text-body">
              {t("field.email")}
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className={`${inputClass} mt-1.5`}
              />
            </label>

            <label className="text-[13px] font-semibold text-body">
              {t("field.password")}
              <input
                type="password"
                required
                minLength={mode === "signup" ? 6 : undefined}
                autoComplete={mode === "signup" ? "new-password" : "current-password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className={`${inputClass} mt-1.5`}
              />
            </label>

            <div className="flex flex-wrap items-center justify-between gap-2">
              <label className="flex items-center gap-2 text-[13px] text-body">
                <input
                  type="checkbox"
                  checked={keepSignedIn}
                  onChange={(e) => setKeepSignedIn(e.target.checked)}
                  className="accent-brand"
                />
                {t("auth.keepSignedIn")}
              </label>
              {mode === "signin" && (
                <button
                  type="button"
                  onClick={handleForgotPassword}
                  disabled={resettingPassword}
                  className="text-[13px] font-bold text-brand hover:underline disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {t("login.forgotPassword")}
                </button>
              )}
            </div>
            {mode === "signup" && <p className="-mt-2 text-xs text-muted">{t("auth.passwordHint")}</p>}

            {resetError && <p className="text-xs text-danger">{resetError}</p>}
            {resetMessage && !resetError && <p className="text-xs text-good">{resetMessage}</p>}
            {error && <p className="text-sm text-danger">{error}</p>}

            <button
              type="submit"
              disabled={submitting}
              className="h-13 w-full rounded-full bg-brand px-4 text-[15px] font-extrabold text-white transition hover:bg-brand-hover disabled:cursor-not-allowed disabled:opacity-60"
            >
              {submitting
                ? t("login.submitting")
                : mode === "signup"
                  ? t("auth.createAccount")
                  : t("auth.signIn")}
            </button>
          </form>

          <p className="mt-4 text-center text-sm text-muted-strong">
            {mode === "signup" ? t("auth.haveAccount") : t("login.noAccount")}{" "}
            <button
              type="button"
              onClick={() => switchMode(mode === "signup" ? "signin" : "signup")}
              className="font-bold text-brand hover:underline"
            >
              {mode === "signup" ? t("auth.signIn") : t("auth.createAccount")}
            </button>
          </p>

          <div className="my-6 flex items-center gap-3 text-xs uppercase tracking-wide text-muted">
            <div className="h-px flex-1 bg-line" />
            {t("login.or")}
            <div className="h-px flex-1 bg-line" />
          </div>

          <div className="flex flex-col gap-3">
            <GoogleButton onClick={handleGoogleSignIn} disabled={submitting} label={t("auth.continueGoogle")} />
            <button
              type="button"
              disabled
              title={t("nav.comingSoon")}
              className="flex h-12 w-full items-center justify-center gap-2 rounded-full border border-line-strong bg-white text-sm font-bold text-muted opacity-60"
            >
              {t("auth.continueApple")}
            </button>
          </div>

          <p className="mt-7 text-center text-xs leading-relaxed text-muted">
            {t("auth.termsPrefix")}{" "}
            <Link href="/terms" className="font-semibold text-brand hover:underline">
              {t("footer.terms")}
            </Link>{" "}
            {t("auth.termsAnd")}{" "}
            <Link href="/privacy" className="font-semibold text-brand hover:underline">
              {t("footer.privacy")}
            </Link>
            .
          </p>
        </div>
      )}
    </>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={null}>
      <LoginForm />
    </Suspense>
  );
}
