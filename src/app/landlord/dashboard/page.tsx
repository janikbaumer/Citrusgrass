"use client";

import Link from "next/link";
import { useAuth } from "@/contexts/AuthContext";
import { useLanguage } from "@/contexts/LanguageContext";
import { useOwnedProperties, type OwnedProperty } from "@/hooks/useOwnedProperties";
import { useNow } from "@/hooks/useNow";
import {
  displayName,
  formatPropertyAddress,
  isAcceptingApplications,
  propertyStatusLabelKey,
  propertyTitle,
} from "@/lib/types";
import { formatCHF } from "@/lib/format";
import { StatTile } from "@/components/ui/StatTile";
import { Pill } from "@/components/ui/Pill";
import { PillLink } from "@/components/ui/PillButton";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { EmptyStateIllustration } from "@/components/illustrations/EmptyStateIllustration";

// Design artboard 10. Every figure here is computed from Firestore; the
// artboard's "views" and "average time to let" tiles have no data behind
// them (no analytics, and no let-date on an application), so they are
// left out rather than shown as invented numbers.
export default function LandlordDashboardPage() {
  const { user, profile } = useAuth();
  const { t } = useLanguage();
  const properties = useOwnedProperties(user?.uid);
  const now = useNow();

  const accountName = profile
    ? profile.accountKind === "company" && profile.company?.legalName
      ? profile.company.legalName
      : displayName(profile)
    : "";

  const all = properties ?? [];
  const published = all.filter((p) => isAcceptingApplications(p.status));
  const allApplications = all.flatMap((p) => p.applications);
  const newApplications = allApplications.filter((a) => !a.openedByLandlord);
  const viewingsBooked = allApplications.filter((a) => a.viewingStartTime && !a.viewingCancelled);
  const thisWeek = viewingsBooked.filter(
    (a) => a.viewingStartTime! > now && a.viewingStartTime! < now + 7 * 24 * 60 * 60 * 1000
  );

  return (
    <main className="mx-auto w-full max-w-[1240px] px-5 py-9 sm:px-8 lg:px-12">
      <div className="flex flex-wrap items-start justify-between gap-6">
        <div className="flex flex-col gap-2">
          <h1 className="font-display text-[34px] font-extrabold leading-[1.05] text-ink sm:text-[44px]">
            {accountName}
          </h1>
          <p className="text-[17px] text-muted-strong">
            <span className="rounded-lg bg-accent px-2 py-0.5 font-bold text-accent-ink">
              {t("landlordDashboard.newApplications", { count: String(newApplications.length) })}
            </span>{" "}
            {t("landlordDashboard.acrossListings", { count: String(published.length) })}
          </p>
        </div>
        <div className="flex flex-wrap gap-2.5">
          <PillLink href="/landlord/profile" tone="white">
            {t("landlordDashboard.companyProfile")}
          </PillLink>
          <PillLink href="/landlord/properties/new" tone="brand">
            {t("nav.newListing")}
          </PillLink>
        </div>
      </div>

      <div className="mt-7 grid grid-cols-2 gap-5 border-y border-line lg:grid-cols-4">
        <StatTile
          filled={false}
          label={t("landlordDashboard.publishedListings")}
          value={published.length}
        />
        <StatTile
          filled={false}
          label={t("landlordDashboard.newApplicationsLabel")}
          value={newApplications.length}
          caption={t("landlordDashboard.notOpenedYet", { count: String(newApplications.length) })}
        />
        <StatTile
          filled={false}
          label={t("landlordDashboard.viewingsBooked")}
          value={viewingsBooked.length}
          caption={t("landlordDashboard.thisWeek", { count: String(thisWeek.length) })}
        />
        <StatTile
          filled={false}
          label={t("landlordDashboard.totalApplicants")}
          value={allApplications.length}
        />
      </div>

      <div className="mt-8 flex flex-col gap-5">
        <SectionHeading
          title={t("landlordDashboard.yourListings")}
          aside={t("landlordDashboard.publishedFirst")}
          size="sm"
        />

        {properties === null && <p className="text-muted">{t("common.loading")}</p>}

        {properties !== null && all.length === 0 && (
          <div className="flex flex-col items-center gap-4 rounded-[28px] bg-surface py-14 text-center">
            <EmptyStateIllustration className="h-24 w-auto" />
            <p className="text-muted">{t("myListings.empty")}</p>
            <PillLink href="/landlord/properties/new" tone="brand">
              {t("nav.newListing")}
            </PillLink>
          </div>
        )}

        <div className="flex flex-col">
          {[...all]
            .sort((a, b) => Number(!isAcceptingApplications(a.status)) - Number(!isAcceptingApplications(b.status)))
            .map((property) => (
              <ListingRow key={property.id} property={property} />
            ))}
        </div>
      </div>
    </main>
  );
}

function ListingRow({ property }: { property: OwnedProperty }) {
  const { t } = useLanguage();
  const newCount = property.applications.filter((a) => !a.openedByLandlord).length;
  const viewings = property.applications.filter((a) => a.viewingStartTime && !a.viewingCancelled).length;

  return (
    <article className="flex flex-col gap-5 border-b border-line py-5 last:border-0 sm:flex-row">
      <span className="flex h-[132px] w-full shrink-0 items-center justify-center rounded-[14px] bg-good-bg sm:w-[180px]">
        <svg viewBox="0 0 24 24" fill="none" stroke="#2B4A33" strokeWidth="1.3" className="h-9 w-9">
          <path d="M3 10.5 12 4l9 6.5V20a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1z" />
          <path d="M9.5 21v-6h5v6" />
        </svg>
      </span>

      <div className="flex min-w-0 flex-1 flex-col gap-3">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0">
            <Link
              href={`/landlord/properties/${property.id}`}
              className="text-xl font-bold text-ink hover:text-brand"
            >
              {propertyTitle(property)}
            </Link>
            <p className="text-[13px] text-muted">
              {formatPropertyAddress(property)} · {formatCHF(property.rent)}/{t("myListings.perMonthShort")}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            {newCount > 0 && <Pill tone="lime">{t("myListings.newCount", { count: String(newCount) })}</Pill>}
            <Pill tone={isAcceptingApplications(property.status) ? "soft" : "neutral"}>
              {t(propertyStatusLabelKey(property.status))}
            </Pill>
          </div>
        </div>

        <div className="flex flex-wrap gap-7 text-[13px] text-body">
          <span>
            <strong className="font-bold">{property.applications.length}</strong> {t("myListings.applicants")}
          </span>
          <span>
            <strong className="font-bold">{viewings}</strong> {t("myListings.viewings")}
          </span>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <PillLink href={`/landlord/properties/${property.id}`} tone="brand" size="sm">
            {t("landlordDashboard.viewApplicants")}
          </PillLink>
          <PillLink href={`/landlord/properties/${property.id}/edit`} tone="white" size="sm">
            {t("myListings.editListing")}
          </PillLink>
        </div>
      </div>
    </article>
  );
}
