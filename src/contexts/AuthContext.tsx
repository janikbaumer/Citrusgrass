"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { onIdTokenChanged, signOut as firebaseSignOut, type User } from "firebase/auth";
import { doc, onSnapshot } from "firebase/firestore";
import { auth, db } from "@/lib/firebase";
import type { UserProfile } from "@/lib/types";

interface AuthContextValue {
  user: User | null;
  profile: UserProfile | null;
  loading: boolean;
  // Mirrors user.emailVerified as React state: Firebase mutates the same
  // User object in place on reload(), so `user` alone wouldn't re-render.
  emailVerified: boolean;
  // Re-fetches the user from Firebase (to pick up an email verification
  // completed in another tab) and forces a fresh ID token, so the
  // email_verified claim Firestore/Storage rules check is current too.
  refreshUser: () => Promise<void>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [authResolved, setAuthResolved] = useState(false);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [profileForUid, setProfileForUid] = useState<string | null>(null);
  const [emailVerified, setEmailVerified] = useState(false);

  useEffect(() => {
    // onIdTokenChanged (a superset of onAuthStateChanged) so a forced
    // token refresh in refreshUser() also lands here.
    let refreshedForUid: string | null = null;
    const unsubscribeAuth = onIdTokenChanged(auth, async (firebaseUser) => {
      // Firebase reloads the user's profile on startup (so emailVerified
      // flips to true once they've clicked the link) but keeps serving the
      // cached ID token, whose email_verified claim can still say false for
      // up to an hour. Security rules check that claim, so without this a
      // freshly verified user gets "Missing or insufficient permissions" on
      // their very first write (creating their profile in /onboarding).
      // Force one refresh per uid before reporting them as verified.
      if (firebaseUser?.emailVerified && refreshedForUid !== firebaseUser.uid) {
        try {
          const { claims } = await firebaseUser.getIdTokenResult();
          if (claims.email_verified !== true) {
            refreshedForUid = firebaseUser.uid;
            await firebaseUser.getIdToken(true);
          }
        } catch {
          // Offline etc. - fall through with what we have; the token
          // refreshes on its own within the hour.
        }
      }
      setUser(firebaseUser);
      setEmailVerified(firebaseUser?.emailVerified ?? false);
      setAuthResolved(true);
      if (!firebaseUser) {
        setProfile(null);
        setProfileForUid(null);
      }
    });
    return unsubscribeAuth;
  }, []);

  useEffect(() => {
    if (!user) return;

    const unsubscribeProfile = onSnapshot(doc(db, "users", user.uid), (snapshot) => {
      setProfile(snapshot.exists() ? (snapshot.data() as UserProfile) : null);
      setProfileForUid(user.uid);
    });
    return unsubscribeProfile;
  }, [user]);

  const loading = !authResolved || (!!user && profileForUid !== user.uid);

  async function refreshUser() {
    const current = auth.currentUser;
    if (!current) return;
    await current.reload();
    await current.getIdToken(true);
    setEmailVerified(current.emailVerified);
  }

  async function signOut() {
    await firebaseSignOut(auth);
  }

  return (
    <AuthContext.Provider value={{ user, profile, loading, emailVerified, refreshUser, signOut }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
