"use client";

import { useAuth } from "@/contexts/AuthContext";
import { PublicHeader } from "@/components/PublicHeader";
import { RoleNav } from "@/components/RoleNav";

// Auth-aware header used app-wide - without this, pages always rendered the
// plain PublicHeader regardless of auth state, so a logged-in user lost
// RoleNav entirely and had no way back except the brand link.
export function SiteHeader({ active }: React.ComponentProps<typeof PublicHeader>) {
  const { profile, loading } = useAuth();

  if (!loading && profile) {
    return <RoleNav role={profile.role} />;
  }

  return <PublicHeader active={active} />;
}
