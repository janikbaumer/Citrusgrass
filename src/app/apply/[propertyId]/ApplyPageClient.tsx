"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { useAuth } from "@/contexts/AuthContext";
import { useLanguage } from "@/contexts/LanguageContext";
import { getProperty, getSiblingProperties } from "@/lib/property";
import {
  buildMinimalTenantSnapshot,
  buildPropertySnapshot,
  buildTenantSnapshot,
  createApplication,
  findExistingApplication,
  submitApplication,
} from "@/lib/application";
import { bookViewingSlot, getUpcomingViewingSlots } from "@/lib/viewingSlot";
import { toggleSavedProperty } from "@/lib/user";
import {
  getMissingApplicationRequirements,
  getMissingRequirementLabelKeys,
} from "@/lib/applicationRequirements";
import {
  formatPropertyAddress,
  formatViewingSlotTime,
  getTenantStatusLabels,
  propertyTitle,
  isAcceptingApplications,
  propertyStatusLabelKey,
} from "@/lib/types";
import type { Application, Property, ViewingSlot } from "@/lib/types";
import { formatCHF } from "@/lib/format";
import { SiteHeader } from "@/components/SiteHeader";
import { ImagePlaceholder } from "@/components/ImagePlaceholder";
import { MockMapAddressPanel } from "@/components/MockMapPanel";
import { PropertyCard } from "@/components/PropertyCard";

const SECTIONS = [
  { id: "description", labelKey: "propertyDetail.description" },
  { id: "details", labelKey: "propertyDetail.detailsAndFeatures" },
  { id: "available", labelKey: "propertyDetail.whatsAvailable" },
  { id: "map", labelKey: "propertyDetail.map" },
] as const;

export default function ApplyPageClient() {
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
  const [siblings, setSiblings] = useState<Property[]>([]);
  const [bookingSlotId, setBookingSlotId] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    getProperty(propertyId).then(setProperty);
  }, [propertyId]);

  useEffect(() => {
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

  useEffect(() => {
    if (!property) return;
    getSiblingProperties(property.ownerId, property.id).then(setSiblings);
  }, [property]);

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

  async function handleSubmitApplication() {
    if (!user || !profile || !existingApplication) return;
    setError(null);
    setSubmitting(true);
    try {
      const snapshot = buildTenantSnapshot(profile);
      await submitApplication(existingApplication.id, snapshot);
      setExistingApplication({
        ...existingApplication,
        tenant: snapshot,
        status: "application_received",
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : t("common.somethingWrong"));
    } finally {
      setSubmitting(false);
    }
  }

  function handleToggleSave() {
    if (!user || !profile || !property) return;
    const isSaved = profile.savedPropertyIds?.includes(property.id) ?? false;
    toggleSavedProperty(user.uid, property.id, !isSaved);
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

  const next = `/apply/${propertyId}`;
  const missing = profile ? getMissingApplicationRequirements(profile) : [];
  const openSlots = slots.filter((slot) => slot.bookedCount < slot.capacity);
  const isOwnListing = !!user && property.ownerId === user.uid;
  const isSaved = profile?.savedPropertyIds?.includes(property.id) ?? false;

  return (
    <>
      <SiteHeader />
      <main className="mx-auto w-full max-w-[1240px] px-5 py-8 sm:px-8 sm:py-10 lg:px-12">
        <div className="grid gap-8 lg:grid-cols-[1fr_340px] lg:items-start">
          <div>
            <div className="grid grid-cols-3 gap-2">
              <ImagePlaceholder label={t("propertyDetail.mainPhoto")} className="col-span-2 aspect-[4/3] rounded-[20px]" />
              <div className="grid gap-2">
                <ImagePlaceholder label={t("propertyDetail.livingRoom")} className="aspect-[4/3] rounded-[14px]" />
                <ImagePlaceholder label={t("propertyDetail.kitchen")} className="aspect-[4/3] rounded-[14px]" />
                <ImagePlaceholder label={t("propertyDetail.floorPlan")} className="aspect-[4/3] rounded-[14px]" />
              </div>
            </div>
            <div className="mt-2 flex items-center justify-between text-xs text-muted">
              <span>{t("propertyDetail.listingId", { id: property.id })}</span>
              {property.floorPlanUrl && (
                <a href={property.floorPlanUrl} target="_blank" rel="noreferrer" className="font-medium text-ink hover:underline">
                  {t("propertyDetail.floorPlan")}
                </a>
              )}
            </div>

            <div className="mt-6 flex flex-wrap items-start justify-between gap-2">
              <div>
                <h1 className="font-display text-[34px] font-extrabold text-ink sm:text-[40px]">{propertyTitle(property)}</h1>
                <p className="mt-1 flex items-center gap-1 text-sm text-muted">{formatPropertyAddress(property)}</p>
              </div>
              <span className="rounded-full bg-accent-soft px-3 py-1.5 text-xs font-bold text-brand">
                {t(propertyStatusLabelKey(property.status))}
              </span>
            </div>

            <div className="mt-5 grid grid-cols-2 gap-4 rounded-[20px] bg-surface p-5 text-sm sm:grid-cols-4">
              <div>
                <p className="text-[11px] font-extrabold uppercase tracking-[0.07em] text-muted">{t("property.rent")}</p>
                <p className="font-display text-xl font-extrabold text-ink">{formatCHF(property.rent)}</p>
              </div>
              <div>
                <p className="text-[11px] font-extrabold uppercase tracking-[0.07em] text-muted">{t("property.rooms")}</p>
                <p className="font-display text-xl font-extrabold text-ink">{property.rooms}</p>
              </div>
              <div>
                <p className="text-[11px] font-extrabold uppercase tracking-[0.07em] text-muted">{t("propertyDetail.livingSpace")}</p>
                <p className="font-display text-xl font-extrabold text-ink">{property.sizeSqm} m²</p>
              </div>
              <div>
                <p className="text-[11px] font-extrabold uppercase tracking-[0.07em] text-muted">{t("property.availableFrom")}</p>
                <p className="font-display text-xl font-extrabold text-ink">{property.availableFrom}</p>
              </div>
            </div>

            <nav className="mt-7 flex gap-5 overflow-x-auto border-b border-line text-[15px] font-semibold text-muted-strong">
              {SECTIONS.map((section) => (
                <a key={section.id} href={`#${section.id}`} className="whitespace-nowrap border-b-[3px] border-transparent py-3 transition hover:border-accent hover:text-ink">
                  {t(section.labelKey)}
                </a>
              ))}
            </nav>

            <section id="description" className="mt-7 rounded-[28px] bg-surface p-6">
              <h2 className="mb-3 font-display text-2xl font-extrabold text-brand">{t("propertyDetail.description")}</h2>
              <p className="whitespace-pre-line text-sm text-ink">
                {property.description || t("propertyDetail.noDescription")}
              </p>
            </section>

            <section id="details" className="mt-5 rounded-[28px] bg-surface p-6">
              <h2 className="mb-4 font-display text-2xl font-extrabold text-brand">{t("propertyDetail.detailsAndFeatures")}</h2>
              <dl className="grid grid-cols-1 gap-2 text-sm sm:grid-cols-2">
                <Detail label={t("propertyDetail.floor")} value={property.details?.floor} />
                <Detail label={t("property.rent")} value={formatCHF(property.rent)} />
                <Detail label={t("propertyDetail.heating")} value={property.details?.heating} />
                <Detail label={t("propertyDetail.orientation")} value={property.details?.orientation} />
                <Detail label={t("propertyDetail.parking")} value={property.details?.parking} />
                <Detail label={t("propertyDetail.builtYear")} value={property.details?.builtYear} />
              </dl>
              {property.features && property.features.length > 0 && (
                <div className="mt-4 flex flex-wrap gap-2">
                  {property.features.map((feature) => (
                    <span key={feature} className="rounded-full bg-white px-3 py-1.5 text-xs font-semibold text-body">
                      {feature}
                    </span>
                  ))}
                </div>
              )}
            </section>

            <section id="available" className="mt-5 rounded-[28px] bg-surface p-6">
              <h2 className="mb-4 font-display text-2xl font-extrabold text-brand">{t("propertyDetail.whatsAvailable")}</h2>
              {siblings.length === 0 ? (
                <p className="text-sm text-muted">{t("propertyDetail.noOtherUnits")}</p>
              ) : (
                <div className="grid gap-3 sm:grid-cols-2">
                  {siblings.map((sibling) => (
                    <PropertyCard key={sibling.id} property={sibling} href={`/apply/${sibling.id}`} />
                  ))}
                </div>
              )}
            </section>

            <section id="map" className="mt-5 rounded-[28px] bg-surface p-6">
              <h2 className="mb-4 font-display text-2xl font-extrabold text-brand">{t("propertyDetail.map")}</h2>
              <MockMapAddressPanel address={formatPropertyAddress(property)} />
            </section>
          </div>

          <div className="space-y-4">
            <div className="rounded-[20px] bg-surface p-5">
              <h2 className="text-lg font-bold text-ink">{propertyTitle(property)}</h2>
              <p className="text-xs text-muted">
                {t("propertyDetail.availableFromShort", { date: property.availableFrom })}
              </p>

              <div className="mt-4 space-y-2">
                {!user && (
                  <div className="space-y-2">
                    <p className="text-sm text-ink">{t("apply.logInPrompt")}</p>
                    <div className="flex flex-col gap-2">
                      <Link
                        href={`/login?next=${encodeURIComponent(next)}`}
                        className="rounded-full border border-line-strong bg-white px-4 py-2.5 text-center text-sm font-bold text-brand transition hover:bg-surface"
                      >
                        {t("common.logIn")}
                      </Link>
                      <Link
                        href={`/register?role=tenant&next=${encodeURIComponent(next)}`}
                        className="rounded-full bg-brand px-4 py-2.5 text-center text-sm font-bold text-white transition hover:bg-brand-hover"
                      >
                        {t("apply.signUpAsTenant")}
                      </Link>
                    </div>
                  </div>
                )}

                {user && !profile && (
                  <div className="space-y-2">
                    <p className="text-sm text-ink">{t("apply.finishSetup")}</p>
                    <Link
                      href={`/onboarding?next=${encodeURIComponent(next)}`}
                      className="block rounded-full bg-brand px-4 py-2.5 text-center text-sm font-bold text-white transition hover:bg-brand-hover"
                    >
                      {t("apply.continue")}
                    </Link>
                  </div>
                )}

                {user && profile && isOwnListing && (
                  <div className="space-y-2">
                    <p className="text-sm text-ink">{t("apply.ownListing")}</p>
                    <Link
                      href={`/landlord/properties/${propertyId}`}
                      className="block rounded-full bg-brand px-4 py-2.5 text-center text-sm font-bold text-white transition hover:bg-brand-hover"
                    >
                      {t("apply.viewApplicants")}
                    </Link>
                  </div>
                )}

                {user && profile && !isOwnListing && existingApplication === undefined && (
                  <p className="text-sm text-muted">{t("apply.checkingStatus")}</p>
                )}

                {user &&
                  profile &&
                  !isOwnListing &&
                  existingApplication === null &&
                  !isAcceptingApplications(property.status) && (
                    <p className="text-sm text-ink">{t("apply.propertyUnavailable")}</p>
                  )}

                {user &&
                  profile &&
                  !isOwnListing &&
                  existingApplication === null &&
                  isAcceptingApplications(property.status) && (
                    <div className="space-y-2">
                      <p className="text-sm text-ink">{t("apply.chooseViewing")}</p>
                      {error && <p className="text-sm text-danger">{error}</p>}
                      {openSlots.length === 0 && <p className="text-sm text-muted">{t("apply.noOpenSlots")}</p>}
                      <ul className="space-y-2">
                        {openSlots.map((slot) => (
                          <li key={slot.id} className="flex items-center justify-between gap-2 rounded-xl bg-white px-3 py-2.5 text-xs">
                            <span className="text-ink">{formatViewingSlotTime(slot, language)}</span>
                            <button
                              type="button"
                              onClick={() => handleBookSlot(slot.id)}
                              disabled={bookingSlotId === slot.id}
                              className="whitespace-nowrap rounded-full bg-brand px-4 py-2 font-bold text-white transition hover:bg-brand-hover disabled:cursor-not-allowed disabled:opacity-60"
                            >
                              {bookingSlotId === slot.id ? t("apply.booking") : t("apply.bookViewing")}
                            </button>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                {user &&
                  profile &&
                  existingApplication &&
                  existingApplication.status === "viewing_requested" &&
                  (missing.length > 0 ? (
                    <div className="space-y-2">
                      <p className="text-sm text-ink">{t("apply.missingRequirements")}</p>
                      <ul className="text-xs text-muted">
                        {getMissingRequirementLabelKeys(missing).map((key) => (
                          <li key={key}>{t(key)}</li>
                        ))}
                      </ul>
                      <Link
                        href="/tenant/profile?tab=application-form"
                        className="block rounded-full bg-brand px-4 py-2.5 text-center text-sm font-bold text-white transition hover:bg-brand-hover"
                      >
                        {t("apply.completeProfile")}
                      </Link>
                    </div>
                  ) : (
                    <div className="space-y-2">
                      {error && <p className="text-sm text-danger">{error}</p>}
                      <button
                        onClick={handleSubmitApplication}
                        disabled={submitting}
                        className="w-full rounded-full bg-brand px-4 py-3 text-sm font-extrabold text-white transition hover:bg-brand-hover disabled:cursor-not-allowed disabled:opacity-60"
                      >
                        {submitting ? t("apply.submitting") : t("propertyDetail.applyWithProfile")}
                      </button>
                      <p className="text-xs text-muted">{t("propertyDetail.autoAttached")}</p>
                    </div>
                  ))}

                {user &&
                  profile &&
                  existingApplication &&
                  existingApplication.status !== "viewing_requested" && (
                    <div className="space-y-1">
                      <p className="text-sm text-ink">
                        {t("apply.alreadyApplied")}{" "}
                        <span className="font-medium">{tenantStatusLabels[existingApplication.status]}</span>
                      </p>
                    </div>
                  )}

                {user && profile && !isOwnListing && (
                  <button
                    type="button"
                    onClick={handleToggleSave}
                    className="w-full rounded-full border border-line-strong bg-white px-4 py-2.5 text-sm font-bold text-brand transition hover:bg-surface"
                  >
                    {isSaved ? t("propertyDetail.liked") : t("propertyDetail.like")}
                  </button>
                )}
              </div>
            </div>

            {openSlots.length > 0 && (
              <div className="rounded-[20px] bg-surface p-5">
                <h3 className="mb-3 font-bold text-ink">{t("propertyDetail.viewingDates")}</h3>
                <ul className="space-y-2 text-xs">
                  {openSlots.map((slot) => (
                    <li key={slot.id} className="flex items-center justify-between gap-2">
                      <span className="text-ink">{formatViewingSlotTime(slot, language)}</span>
                      <span className="text-muted">
                        {t("apply.spotsLeft", { count: String(slot.capacity - slot.bookedCount) })}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {property.ownerDisplayName && (
              <div className="rounded-[20px] bg-surface p-5">
                <h3 className="mb-3 font-bold text-ink">{t("propertyDetail.listedBy")}</h3>
                <div className="flex items-center gap-2 text-sm">
                  <span className="flex h-8 w-8 items-center justify-center rounded-full bg-bg text-xs font-semibold text-ink">
                    {property.ownerDisplayName.slice(0, 2).toUpperCase()}
                  </span>
                  <span className="text-ink">{property.ownerDisplayName}</span>
                </div>
                <a
                  href="mailto:info@citrusgrass.com"
                  className="mt-4 block rounded-full border border-line-strong bg-white px-4 py-2.5 text-center text-sm font-bold text-brand transition hover:bg-surface"
                >
                  {t("propertyDetail.sendMessage")}
                </a>
              </div>
            )}
          </div>
        </div>
      </main>
    </>
  );
}

function Detail({ label, value }: { label: string; value?: string }) {
  if (!value) return null;
  return (
    <div className="flex items-center justify-between border-b border-line py-1.5 last:border-0">
      <span className="text-muted">{label}</span>
      <span className="font-medium text-ink">{value}</span>
    </div>
  );
}
