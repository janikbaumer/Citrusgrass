"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/contexts/AuthContext";

// Gates any signed-in-only page. Replaces the former useRequireRole:
// since the redesign merged the two account types (anyone can both apply
// to listings and publish their own - see the "Posting as" selector on
// the create-listing page), there is no role left to check, and the
// /tenant/* and /landlord/* trees are now just two sets of views rather
// than two kinds of account.
export function useRequireAccount() {
  const router = useRouter();
  const { user, profile, loading } = useAuth();

  useEffect(() => {
    if (loading) return;
    if (!user) {
      router.replace("/login");
      return;
    }
    if (!profile) {
      router.replace("/onboarding");
    }
  }, [loading, user, profile, router]);

  const ready = !loading && !!user && !!profile;
  return { user, profile, ready };
}
