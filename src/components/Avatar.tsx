import type { UserProfile } from "@/lib/types";

export function Avatar({
  profile,
  className = "h-8 w-8 text-xs",
}: {
  profile: Pick<UserProfile, "firstName" | "lastName" | "photoURL">;
  className?: string;
}) {
  const initials = `${profile.firstName?.[0] || ""}${profile.lastName?.[0] || ""}`.toUpperCase();

  if (profile.photoURL) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={profile.photoURL}
        alt=""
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
