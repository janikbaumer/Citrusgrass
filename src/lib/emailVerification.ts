import { sendEmailVerification, type User } from "firebase/auth";
import { isSafeRedirect } from "@/lib/safeRedirect";

// Sends Firebase's verification email. The link's "continue" button brings
// the user back to /verify-email (keeping ?next=), which then notices the
// verification and moves them on. The continue URL's domain must be in
// Firebase Auth's authorized domains (localhost and citrusgrass.com are);
// if it isn't, Firebase rejects the request outright, so retry without a
// continue URL rather than not sending the email at all.
export async function sendVerificationEmail(user: User, next: string | null): Promise<void> {
  const url = new URL("/verify-email", window.location.origin);
  if (isSafeRedirect(next)) url.searchParams.set("next", next);
  try {
    await sendEmailVerification(user, { url: url.toString() });
  } catch (err) {
    const code = (err as { code?: string }).code;
    if (code !== "auth/unauthorized-continue-uri" && code !== "auth/invalid-continue-uri") throw err;
    await sendEmailVerification(user);
  }
}
