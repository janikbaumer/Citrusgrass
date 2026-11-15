"use client";

import { useAuth } from "@/contexts/AuthContext";
import { PublicHeader } from "@/components/PublicHeader";
import { AppHeader } from "@/components/AppHeader";

// Auth-aware header for pages outside the /tenant and /landlord trees
// (which render AppHeader from their own layout): a signed-in visitor on
// a public page still gets the app header rather than losing their nav.
export function SiteHeader({ active }: React.ComponentProps<typeof PublicHeader>) {
  const { profile, loading } = useAuth();

  if (!loading && profile) {
    return <AppHeader context="renter" />;
  }

  return <PublicHeader active={active} />;
}
