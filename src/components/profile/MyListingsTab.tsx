"use client";

import Link from "next/link";
import { useAuth } from "@/contexts/AuthContext";
import { useLanguage } from "@/contexts/LanguageContext";
import { useOwnedProperties, type OwnedProperty } from "@/hooks/useOwnedProperties";
import { updateApplicationStatus } from "@/lib/application";
import { formatCHF } from "@/lib/format";
import {
  formatPropertyAddress,
  isAcceptingApplications,
  propertyStatusLabelKey,
  propertyTitle,
  type PipelineStatus,
} from "@/lib/types";
import { Pill } from "@/components/ui/Pill";
import { PillLink } from "@/components/ui/PillButton";
import { ApplicantCard } from "@/components/ApplicantCard";
import { EmptyStateIllustration } from "@/components/illustrations/EmptyStateIllustration";

// Design artboard 07: the account's own listings, each with its counts
// and an inline preview of the first few applicants.
export function MyListingsTab() {
  const { user } = useAuth();
  const { t } = useLanguage();
  const properties = useOwnedProperties(user?.uid);

  if (properties === null) {
    return <p className="text-muted">{t("common.loading")}</p>;
  }

  if (properties.length === 0) {
    return (
      <div className="flex flex-col items-center gap-4 rounded-[28px] bg-surface py-14 text-center">
        <EmptyStateIllustration className="h-24 w-auto" />
        <p className="text-muted">{t("myListings.empty")}</p>
        <PillLink href="/landlord/properties/new" tone="brand">
          {t("nav.createListing")}
        </PillLink>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-wrap items-baseline justify-between gap-3">
        <h2 className="font-display text-[30px] font-extrabold text-brand">{t("profileTabs.myListings")}</h2>
        <PillLink href="/landlord/properties/new" tone="brand" size="sm">
          {t("nav.createListing")}
        </PillLink>
      </div>

      {properties.map((property) => (
        <ListingBlock key={property.id} property={property} />
      ))}
    </div>
  );
}

function ListingBlock({ property }: { property: OwnedProperty }) {
  const { t } = useLanguage();

  const newApplications = property.applications.filter((a) => !a.openedByLandlord).length;
  const notOpened = newApplications;
  const previewApplicants = property.applications
    .slice()
    .sort((a, b) => b.createdAt - a.createdAt)
    .slice(0, 3);

  async function handleStatusChange(applicationId: string, status: PipelineStatus) {
    await updateApplicationStatus(applicationId, property.id, property.ownerId, status);
  }

  return (
    <section className="rounded-[28px] bg-surface p-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0">
          <h3 className="text-xl font-bold text-ink">{propertyTitle(property)}</h3>
          <p className="text-sm text-muted">
            {formatPropertyAddress(property)} · {formatCHF(property.rent)}/{t("myListings.perMonthShort")}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {newApplications > 0 && <Pill tone="lime">{t("myListings.newCount", { count: String(newApplications) })}</Pill>}
          <Pill tone={isAcceptingApplications(property.status) ? "soft" : "neutral"}>
            {t(propertyStatusLabelKey(property.status))}
          </Pill>
        </div>
      </div>

      <div className="mt-4 flex flex-wrap gap-7 text-[13px] text-body">
        <Stat value={String(property.applications.length)} label={t("myListings.applicants")} />
        <Stat
          value={String(property.applications.filter((a) => a.viewingStartTime).length)}
          label={t("myListings.viewings")}
        />
      </div>

      <div className="mt-4 flex flex-wrap gap-2.5">
        <PillLink href={`/landlord/properties/${property.id}/edit`} tone="white" size="sm">
          {t("myListings.editListing")}
        </PillLink>
        <PillLink href={`/landlord/properties/${property.id}`} tone="white" size="sm">
          {t("myListings.addViewingSlot")}
        </PillLink>
      </div>

      {property.applications.length > 0 && (
        <div className="mt-6 rounded-[20px] bg-white p-5">
          <div className="mb-1 flex flex-wrap items-baseline justify-between gap-2">
            <h4 className="font-bold text-ink">{t("applicants.title")}</h4>
            <span className="text-xs text-muted">
              {t("myListings.applicantSummary", {
                total: String(property.applications.length),
                notOpened: String(notOpened),
              })}
            </span>
          </div>

          {previewApplicants.map((application) => (
            <ApplicantCard
              key={application.id}
              application={application}
              rent={property.rent}
              onStatusChange={(status) => handleStatusChange(application.id, status)}
            />
          ))}

          {property.applications.length > previewApplicants.length && (
            <Link
              href={`/landlord/properties/${property.id}`}
              className="mt-3 inline-block text-sm font-bold text-brand hover:underline"
            >
              {t("myListings.seeAllApplicants", { count: String(property.applications.length) })}
            </Link>
          )}
        </div>
      )}
    </section>
  );
}

function Stat({ value, label }: { value: string; label: string }) {
  return (
    <span className="flex items-center gap-1.5">
      <strong className="font-bold text-ink">{value}</strong> {label}
    </span>
  );
}
