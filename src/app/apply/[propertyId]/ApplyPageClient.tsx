"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { useAuth } from "@/contexts/AuthContext";
import { useLanguage } from "@/contexts/LanguageContext";
import { getProperty } from "@/lib/property";
import { buildTenantSnapshot, findExistingApplication, submitApplication } from "@/lib/application";
import {
  getMissingApplicationRequirements,
  getMissingRequirementLabelKeys,
} from "@/lib/applicationRequirements";
import {
  formatPropertyAddress,
  formatPropertySummary,
  formatViewingSlotTime,
  getTenantStatusLabels,
} from "@/lib/types";
import type { Application, Property } from "@/lib/types";
import { SiteHeader } from "@/components/SiteHeader";

export default function ApplyPageClient() {
  const params = useParams<{ propertyId: string }>();
  const propertyId = params.propertyId;
  const { user, profile, loading, signOut } = useAuth();
  const { t, language } = useLanguage();
  const tenantStatusLabels = getTenantStatusLabels(t);

  const [property, setProperty] = useState<Property | null | undefined>(undefined);
  const [existingApplication, setExistingApplication] = useState<Application | null | undefined>(
    undefined
  );
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    getProperty(propertyId).then(setProperty);
  }, [propertyId]);

  useEffect(() => {
    if (!user || !profile || profile.role !== "tenant") return;
    findExistingApplication(propertyId, user.uid).then(setExistingApplication);
  }, [propertyId, user, profile]);

  async function handleSubmit() {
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

        {user && profile && profile.role !== "tenant" && (
          <div className="space-y-3">
            <p className="text-ink">{t("apply.wrongRole")}</p>
            <button
              onClick={() => signOut()}
              className="rounded-full border border-line bg-surface px-4 py-2 text-sm font-medium text-ink transition hover:bg-bg"
            >
              {t("apply.logOut")}
            </button>
          </div>
        )}

        {user && profile && profile.role === "tenant" && existingApplication === undefined && (
          <p className="text-muted">{t("apply.checkingStatus")}</p>
        )}

        {user &&
          profile &&
          profile.role === "tenant" &&
          existingApplication === null &&
          property.status === "rented" && <p className="text-ink">{t("apply.propertyRented")}</p>}

        {user &&
          profile &&
          profile.role === "tenant" &&
          existingApplication === null &&
          property.status !== "rented" && (
            <div className="space-y-3">
              <p className="text-ink">{t("apply.needsViewingFirst")}</p>
              <Link
                href={`/requestdate/${propertyId}`}
                className="inline-block rounded-full bg-accent px-4 py-2 text-sm font-medium text-accent-ink transition hover:bg-accent-hover"
              >
                {t("apply.goToBooking")}
              </Link>
            </div>
          )}

        {user &&
          profile &&
          existingApplication &&
          existingApplication.status === "viewing_requested" &&
          (missing.length > 0 ? (
            <div className="space-y-2">
              <p className="text-ink">{t("apply.missingRequirements")}</p>
              <ul className="text-sm text-muted">
                {getMissingRequirementLabelKeys(missing).map((key) => (
                  <li key={key}>{t(key)}</li>
                ))}
              </ul>
              <Link
                href="/tenant/profile"
                className="inline-block rounded-full bg-accent px-4 py-2 text-sm font-medium text-accent-ink transition hover:bg-accent-hover"
              >
                {t("apply.completeProfile")}
              </Link>
            </div>
          ) : (
            <div className="space-y-3">
              <p className="text-ink">
                {t("apply.applyUsingProfile", { name: `${profile.firstName} ${profile.lastName}` })}
              </p>
              {error && <p className="text-sm text-danger">{error}</p>}
              <button
                onClick={handleSubmit}
                disabled={submitting}
                className="rounded-full bg-accent px-4 py-2.5 text-sm font-medium text-accent-ink transition hover:bg-accent-hover disabled:cursor-not-allowed disabled:opacity-60"
              >
                {submitting ? t("apply.submitting") : t("apply.submit")}
              </button>
            </div>
          ))}

        {user &&
          profile &&
          existingApplication &&
          existingApplication.status !== "viewing_requested" && (
            <div className="space-y-1">
              <p className="text-ink">
                {t("apply.alreadyApplied")}{" "}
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
