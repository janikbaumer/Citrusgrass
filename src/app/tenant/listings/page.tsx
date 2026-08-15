"use client";

import { useAuth } from "@/contexts/AuthContext";
import { useLanguage } from "@/contexts/LanguageContext";
import { useTenantApplications } from "@/hooks/useTenantApplications";
import { formatPropertyAddress, formatPropertySummary, getTenantStatusLabels } from "@/lib/types";
import { EmptyStateIllustration } from "@/components/illustrations/EmptyStateIllustration";

export default function TenantListingsPage() {
  const { user } = useAuth();
  const { t } = useLanguage();
  const applications = useTenantApplications(user?.uid);
  const tenantStatusLabels = getTenantStatusLabels(t);

  return (
    <main className="mx-auto w-full max-w-2xl px-6 py-10 sm:py-16">
      <h1 className="mb-6 text-2xl font-semibold">{t("tenantListings.title")}</h1>

      {applications === null && <p className="text-muted">{t("common.loading")}</p>}

      {applications?.length === 0 && (
        <div className="flex flex-col items-center gap-3 py-6 text-center">
          <EmptyStateIllustration className="h-24 w-auto" />
          <p className="text-muted">{t("applications.empty")}</p>
        </div>
      )}

      <ul className="space-y-3">
        {applications?.map((application) => {
          const displayProperty = application.property ?? application.propertySnapshot;
          return (
            <li
              key={application.id}
              className={`rounded-2xl bg-surface p-4 shadow-warm-sm ${
                application.property ? "" : "opacity-60"
              }`}
            >
              <p className="font-medium">
                {displayProperty
                  ? formatPropertyAddress(displayProperty)
                  : t("common.listingUnavailable")}
              </p>
              {displayProperty && (
                <p className="text-sm text-muted">
                  {formatPropertySummary(displayProperty)}
                </p>
              )}
              {!application.property && displayProperty && (
                <p className="mt-1 text-sm text-danger">{t("common.listingUnavailable")}</p>
              )}
              <p className="mt-1 text-sm text-ink">
                {t("tenantListings.status")} <span className="font-medium">{tenantStatusLabels[application.status]}</span>
              </p>
            </li>
          );
        })}
      </ul>
    </main>
  );
}
