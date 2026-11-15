"use client";

import { useRef, useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { useLanguage } from "@/contexts/LanguageContext";
import { deleteProfilePicture, updateUserProfile, uploadProfilePicture } from "@/lib/user";
import { displayName } from "@/lib/types";
import { Avatar } from "@/components/Avatar";
import { Pill } from "@/components/ui/Pill";

const MAX_PHOTO_BYTES = 5 * 1024 * 1024;

// The profile cover from design artboard 04: a deep-green band with two
// decorative circles, a large avatar overlapping it, the name set in the
// display face, and verification pills.
export function ProfileHeader({ activeApplications }: { activeApplications?: number }) {
  const { user, profile } = useAuth();
  const { t } = useLanguage();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!profile) return null;

  async function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file || !user) return;

    if (!file.type.startsWith("image/")) {
      setError(t("profile.photoInvalidType"));
      return;
    }
    if (file.size > MAX_PHOTO_BYTES) {
      setError(t("profile.photoTooLarge"));
      return;
    }

    setError(null);
    setUploading(true);
    try {
      const photoURL = await uploadProfilePicture(user.uid, file);
      await updateUserProfile(user.uid, { photoURL });
    } catch (err) {
      setError(err instanceof Error ? err.message : t("common.somethingWrong"));
    } finally {
      setUploading(false);
    }
  }

  async function handleRemovePhoto() {
    if (!user) return;
    setError(null);
    setUploading(true);
    try {
      await deleteProfilePicture(user.uid);
      await updateUserProfile(user.uid, { photoURL: "" });
    } catch (err) {
      setError(err instanceof Error ? err.message : t("common.somethingWrong"));
    } finally {
      setUploading(false);
    }
  }

  const prefs = profile.searchPreferences;
  const headline = [
    profile.jobTitle,
    prefs?.minRooms
      ? t("profileHeader.lookingForRooms", {
          min: String(prefs.minRooms),
          max: String(prefs.maxRooms ?? prefs.minRooms),
          city: prefs.locations?.[0] ?? "",
        })
      : null,
  ]
    .filter(Boolean)
    .join(" · ");

  const referenceCount = profile.references?.length ?? 0;

  return (
    <div className="overflow-hidden rounded-[28px]">
      <div className="relative h-[140px] overflow-hidden bg-brand sm:h-[180px]">
        <span className="absolute -right-16 -top-24 h-72 w-72 rounded-full bg-accent" aria-hidden="true" />
        <span
          className="absolute -bottom-32 right-48 h-56 w-56 rounded-full"
          style={{ background: "#3C6247" }}
          aria-hidden="true"
        />
      </div>

      <div className="flex flex-col gap-4 pb-7">
        {/* `relative` so this row stacks above the positioned cover band it
            overlaps - otherwise the cover paints over the avatar's top half. */}
        <div className="relative -mt-[58px] flex items-end justify-between sm:-mt-[74px]">
          <Avatar
            profile={profile}
            className="h-28 w-28 border-[6px] border-white text-4xl font-semibold sm:h-[140px] sm:w-[140px] sm:text-[44px]"
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            disabled={uploading}
            aria-label={t("profile.changePhoto")}
            className="flex h-11 w-11 items-center justify-center rounded-full border border-control bg-white text-brand transition hover:bg-surface disabled:cursor-not-allowed disabled:opacity-60"
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.7"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="h-[18px] w-[18px]"
            >
              <path d="M4 20h4l10-10-4-4L4 16z" />
              <path d="M13.5 6.5l4 4" />
            </svg>
          </button>
          <input ref={fileInputRef} type="file" accept="image/*" onChange={handleFileChange} className="hidden" />
        </div>

        <div className="flex flex-col gap-1.5">
          <h1 className="font-display text-[32px] font-extrabold text-ink sm:text-[44px]">
            {displayName(profile)}
          </h1>
          {headline && <p className="text-base leading-relaxed text-body">{headline}</p>}
          {prefs?.locations?.[0] && (
            <span className="flex items-center gap-1.5 text-[13px] text-muted">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" className="h-[15px] w-[15px]">
                <path d="M12 21s7-5.5 7-11a7 7 0 1 0-14 0c0 5.5 7 11 7 11z" />
                <circle cx="12" cy="10" r="2.5" />
              </svg>
              {prefs.locations[0]}
            </span>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {profile.hasDebtRegisterDocument && (
            <Pill tone="soft">
              <CheckIcon />
              {t("profileHeader.debtExtract")}
            </Pill>
          )}
          {referenceCount > 0 && (
            <Pill tone="soft">
              <CheckIcon />
              {t("profileHeader.references", { count: String(referenceCount) })}
            </Pill>
          )}
          {!!activeApplications && activeApplications > 0 && (
            <Pill tone="neutral">
              {t("profileHeader.activeApplications", { count: String(activeApplications) })}
            </Pill>
          )}
        </div>

        {error && <p className="text-sm text-danger">{error}</p>}

        {profile.photoURL && (
          <button
            type="button"
            onClick={handleRemovePhoto}
            disabled={uploading}
            className="self-start text-xs text-muted underline underline-offset-2 hover:text-ink disabled:cursor-not-allowed disabled:opacity-60"
          >
            {t("profile.removePhoto")}
          </button>
        )}
      </div>
    </div>
  );
}

function CheckIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" className="h-3.5 w-3.5">
      <path d="M5 12.5l4.5 4.5L19 7" />
    </svg>
  );
}
