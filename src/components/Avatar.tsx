"use client";

import { useState } from "react";
import type { UserProfile } from "@/lib/types";

export function Avatar({
  profile,
  className = "h-8 w-8 text-xs",
}: {
  profile: Pick<UserProfile, "firstName" | "lastName" | "photoURL">;
  className?: string;
}) {
  const initials = `${profile.firstName?.[0] || ""}${profile.lastName?.[0] || ""}`.toUpperCase();
  // Remember which URL failed (not just a boolean), so uploading a new photo
  // - a new URL - gets a fresh attempt instead of staying on the fallback.
  const [failedSrc, setFailedSrc] = useState<string | null>(null);

  if (profile.photoURL && profile.photoURL !== failedSrc) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={profile.photoURL}
        alt=""
        onError={() => setFailedSrc(profile.photoURL ?? null)}
        className={`rounded-full object-cover ${className}`}
      />
    );
  }

  return (
    <div
      className={`flex items-center justify-center rounded-full bg-accent font-semibold text-accent-ink ${className}`}
    >
      {initials}
    </div>
  );
}
