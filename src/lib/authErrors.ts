import type { TranslationKey } from "@/lib/i18n/en";

// Maps a Firebase Auth error to a translated, user-facing message key
// instead of showing Firebase's raw English "Firebase: Error (auth/...)"
// text. Note auth/invalid-credential is what sign-in returns for *both* an
// unknown email and a wrong password while email enumeration protection is
// on (the default), so the two can't - and shouldn't - be told apart.
export function authErrorKey(error: unknown): TranslationKey {
  const code = (error as { code?: unknown } | null)?.code;
  switch (code) {
    case "auth/invalid-credential":
    case "auth/wrong-password":
    case "auth/user-not-found":
    case "auth/invalid-login-credentials":
      return "authError.invalidCredential";
    case "auth/email-already-in-use":
      return "authError.emailInUse";
    case "auth/weak-password":
      return "authError.weakPassword";
    case "auth/invalid-email":
      return "authError.invalidEmail";
    case "auth/too-many-requests":
      return "authError.tooManyRequests";
    case "auth/network-request-failed":
      return "authError.network";
    case "auth/popup-closed-by-user":
    case "auth/cancelled-popup-request":
      return "authError.popupClosed";
    default:
      return "common.somethingWrong";
  }
}
