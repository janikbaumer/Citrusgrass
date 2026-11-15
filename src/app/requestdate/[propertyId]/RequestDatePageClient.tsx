"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { useAuth } from "@/contexts/AuthContext";
import { useLanguage } from "@/contexts/LanguageContext";
import { getProperty } from "@/lib/property";
import {
  buildMinimalTenantSnapshot,
  buildPropertySnapshot,
  createApplication,
  findExistingApplication,
} from "@/lib/application";
import { bookViewingSlot, getUpcomingViewingSlots } from "@/lib/viewingSlot";
import {
  formatPropertyAddress,
  formatPropertySummary,
  formatViewingSlotTime,
  getTenantStatusLabels,
  isAcceptingApplications,
} from "@/lib/types";
import type { Application, Property, ViewingSlot } from "@/lib/types";
import { SiteHeader } from "@/components/SiteHeader";

export default function RequestDatePageClient() {
  const params = useParams<{ propertyId: string }>();
  const propertyId = params.propertyId;
  const { user, profile, loading } = useAuth();
  const { t, language } = useLanguage();
  const tenantStatusLabels = getTenantStatusLabels(t);

  const [property, setProperty] = useState<Property | null | undefined>(undefined);
  const [existingApplication, setExistingApplication] = useState<Application | null | undefined>(
    undefined
  );
  const [slots, setSlots] = useState<ViewingSlot[]>([]);
  const [bookingSlotId, setBookingSlotId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    getProperty(propertyId).then(setProperty);
  }, [propertyId]);

  useEffect(() => {
    // No slots is a normal, silent empty state - but a fetch *failure*
    // (permissions, network, etc.) should never disappear unnoticed the
    // same way, so it's logged rather than left unhandled.
    getUpcomingViewingSlots(propertyId)
      .then(setSlots)
      .catch((err) => console.error("Failed to load viewing slots:", err));
  }, [propertyId]);

  useEffect(() => {
    // Roles are merged, so the only account that cannot apply here is
    // the one that published the listing.
    if (!user || !profile) return;
    findExistingApplication(propertyId, user.uid).then(setExistingApplication);
  }, [propertyId, user, profile]);

  async function handleBookSlot(slotId: string) {
    const slot = slots.find((s) => s.id === slotId);
    if (!user || !property || !slot) return;
    setError(null);
    setBookingSlotId(slot.id);
    try {
      await bookViewingSlot(propertyId, slot.id);
      const snapshot = buildMinimalTenantSnapshot(profile!);
      const propertySnapshot = buildPropertySnapshot(property);
      const application = await createApplication(
        propertyId,
        property.ownerId,
        user.uid,
        snapshot,
        propertySnapshot,
        { slotId: slot.id, startTime: slot.startTime, endTime: slot.endTime }
      );
      setExistingApplication(application);
      setSlots((prev) =>
        prev.map((s) => (s.id === slot.id ? { ...s, bookedCount: s.bookedCount + 1 } : s))
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : t("common.somethingWrong"));
    } finally {
      setBookingSlotId(null);
    }
  }

  if (property === undefined || loading) {
    return (
      <>
        <SiteHeader />
        <p className="px-6 py-10 sm:py-16 text-center text-muted">{t("common.loading")}</p>
      </>
    );
  }

  if (property === null) {
    return (
      <>
        <SiteHeader />
        <p className="px-6 py-10 sm:py-16 text-center text-muted">{t("apply.notFound")}</p>
      </>
    );
  }

  const next = `/requestdate/${propertyId}`;
  const openSlots = slots.filter((slot) => slot.bookedCount < slot.capacity);
  const isOwnListing = !!user && property.ownerId === user.uid;

  return (
    <>
      <SiteHeader />
      <main className="mx-auto w-full max-w-lg px-6 py-10 sm:py-16 text-center">
      <h1 className="text-2xl font-semibold">{formatPropertyAddress(property)}</h1>
      <p className="mt-1 text-muted">{formatPropertySummary(property)}</p>
      {property.description && (
        <p className="mx-auto mt-3 max-w-md text-sm text-ink">{property.description}</p>
      )}

      <div className="mt-8">
        {!user && (
          <div className="space-y-3">
            <p className="text-ink">{t("apply.logInPrompt")}</p>
            <div className="flex flex-wrap justify-center gap-3">
              <Link
                href={`/login?next=${encodeURIComponent(next)}`}
                className="rounded-full border border-line bg-surface px-4 py-2 text-sm font-medium text-ink transition hover:bg-bg"
              >
                {t("common.logIn")}
              </Link>
              <Link
                href={`/register?role=tenant&next=${encodeURIComponent(next)}`}
                className="rounded-full bg-accent px-4 py-2 text-sm font-medium text-accent-ink transition hover:bg-accent-hover"
              >
                {t("apply.signUpAsTenant")}
              </Link>
            </div>
          </div>
        )}

        {user && !profile && (
          <div className="space-y-3">
            <p className="text-ink">{t("apply.finishSetup")}</p>
            <Link
              href={`/onboarding?next=${encodeURIComponent(next)}`}
              className="inline-block rounded-full bg-accent px-4 py-2 text-sm font-medium text-accent-ink transition hover:bg-accent-hover"
            >
              {t("apply.continue")}
            </Link>
          </div>
        )}

        {user && profile && isOwnListing && (
          <div className="space-y-3">
            <p className="text-ink">{t("apply.ownListing")}</p>
            <Link
              href={`/landlord/properties/${propertyId}`}
              className="inline-block rounded-full bg-brand px-4 py-2 text-sm font-bold text-white transition hover:bg-brand-hover"
            >
              {t("apply.viewApplicants")}
            </Link>
          </div>
        )}

        {user && profile && !isOwnListing && existingApplication === undefined && (
          <p className="text-muted">{t("apply.checkingStatus")}</p>
        )}

        {user &&
          profile &&
          !isOwnListing &&
          existingApplication === null &&
          !isAcceptingApplications(property.status) && (
            <p className="text-ink">{t("apply.propertyUnavailable")}</p>
          )}

        {user &&
          profile &&
          !isOwnListing &&
          existingApplication === null &&
          isAcceptingApplications(property.status) &&
          (openSlots.length > 0 ? (
            <div className="space-y-2 text-left">
              <p className="text-center text-ink">{t("apply.chooseViewing")}</p>
              {error && <p className="text-sm text-danger">{error}</p>}
              <ul className="space-y-2">
                {openSlots.map((slot) => (
                  <li
                    key={slot.id}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-line bg-surface px-3 py-2 text-sm"
                  >
                    <span className="text-ink">{formatViewingSlotTime(slot, language)}</span>
                    <span className="flex items-center gap-3">
                      <span className="text-xs text-muted">
                        {t("apply.spotsLeft", {
                          count: String(slot.capacity - slot.bookedCount),
                        })}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleBookSlot(slot.id)}
                        disabled={bookingSlotId === slot.id}
                        className="rounded-full bg-accent px-3 py-1.5 text-xs font-medium text-accent-ink transition hover:bg-accent-hover disabled:cursor-not-allowed disabled:opacity-60"
                      >
                        {bookingSlotId === slot.id ? t("apply.booking") : t("apply.bookViewing")}
                      </button>
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          ) : (
            <p className="text-muted">{t("apply.noOpenSlots")}</p>
          ))}

        {user && profile && !isOwnListing && existingApplication && (
          <div className="space-y-2">
            <p className="text-ink">
              {t(
                existingApplication.status === "viewing_requested"
                  ? "requestDate.viewingBooked"
                  : "apply.alreadyApplied"
              )}{" "}
              <span className="font-medium">
                {tenantStatusLabels[existingApplication.status]}
              </span>
            </p>
            {existingApplication.viewingStartTime && existingApplication.viewingEndTime && (
              <p className={`text-sm ${existingApplication.viewingCancelled ? "text-danger" : "text-muted"}`}>
                {existingApplication.viewingCancelled ? (
                  <>
                    <span className="line-through">
                      {t("pipelineBoard.viewingTime")}{" "}
                      {formatViewingSlotTime(
                        {
                          startTime: existingApplication.viewingStartTime,
                          endTime: existingApplication.viewingEndTime,
                        },
                        language
                      )}
                    </span>{" "}
                    ({t("pipelineBoard.viewingCancelled")})
                  </>
                ) : (
                  <>
                    {t("pipelineBoard.viewingTime")}{" "}
                    {formatViewingSlotTime(
                      {
                        startTime: existingApplication.viewingStartTime,
                        endTime: existingApplication.viewingEndTime,
                      },
                      language
                    )}
                  </>
                )}
              </p>
            )}
          </div>
        )}
      </div>
      </main>
    </>
  );
}
