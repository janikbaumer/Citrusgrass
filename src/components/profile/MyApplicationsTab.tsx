"use client";

import { useState } from "react";
import Link from "next/link";
import { useAuth } from "@/contexts/AuthContext";
import { useLanguage } from "@/contexts/LanguageContext";
import { useTenantApplications } from "@/hooks/useTenantApplications";
import { confirmViewingByTenant, setApplicationArchived } from "@/lib/application";
import { formatPropertyAddress, getTenantStatusLabels, propertyTitle, type ApplicationWithProperty } from "@/lib/types";
import { formatRelativeTime } from "@/lib/format";
import { useNow } from "@/hooks/useNow";
import { Pill } from "@/components/ui/Pill";
import { EmptyStateIllustration } from "@/components/illustrations/EmptyStateIllustration";

type Filter = "all" | "open" | "closed";

function isClosed(application: ApplicationWithProperty): boolean {
  return application.status === "accepted" || application.status === "declined" || !!application.archivedByTenant;
}

export function MyApplicationsTab() {
  const { user } = useAuth();
  const { t } = useLanguage();
  const applications = useTenantApplications(user?.uid);
  const now = useNow();
  const [filter, setFilter] = useState<Filter>("all");

  if (applications === null) {
    return <p className="text-muted">{t("common.loading")}</p>;
  }

  if (applications.length === 0) {
    return (
      <div className="flex flex-col items-center gap-3 rounded-[28px] bg-surface py-14 text-center">
        <EmptyStateIllustration className="h-24 w-auto" />
        <p className="text-muted">{t("applications.empty")}</p>
      </div>
    );
  }

  const openCount = applications.filter((a) => !isClosed(a)).length;
  const closedCount = applications.filter(isClosed).length;
  const visible = applications.filter((application) => {
    if (filter === "open") return !isClosed(application);
    if (filter === "closed") return isClosed(application);
    return true;
  });

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-[30px] font-extrabold text-brand">{t("profileTabs.myApplications")}</h2>
        <p className="text-sm text-muted">
          {t("myApplications.summary", {
            sent: String(applications.length),
            open: String(openCount),
            closed: String(closedCount),
          })}
        </p>
        </div>
        <div className="flex gap-1 rounded-full bg-surface p-1">
          {(["all", "open", "closed"] as Filter[]).map((id) => (
            <button
              key={id}
              type="button"
              onClick={() => setFilter(id)}
              className={`rounded-full px-4 py-1.5 text-[13px] font-bold transition ${
                filter === id ? "bg-accent text-accent-ink" : "text-muted hover:text-ink"
              }`}
            >
              {t(`myApplications.filter.${id}`)}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-4">
        {visible.map((application) => (
          <ApplicationCard key={application.id} application={application} now={now} />
        ))}
      </div>
    </div>
  );
}

function ApplicationCard({ application, now }: { application: ApplicationWithProperty; now: number }) {
  const { t, language } = useLanguage();
  const statusLabels = getTenantStatusLabels(t);
  const displayProperty = application.property ?? application.propertySnapshot;
  const [busy, setBusy] = useState(false);

  const opened = !!application.openedByLandlord;
  const hasViewing = !!application.viewingStartTime;
  const decided = application.status === "accepted" || application.status === "declined";

  const steps: { id: string; labelKey: "myApplications.sent" | "myApplications.opened" | "myApplications.viewing" | "myApplications.decision"; done: boolean }[] = [
    { id: "sent", labelKey: "myApplications.sent", done: true },
    { id: "opened", labelKey: "myApplications.opened", done: opened },
    { id: "viewing", labelKey: "myApplications.viewing", done: hasViewing },
    { id: "decision", labelKey: "myApplications.decision", done: decided },
  ];

  async function handleConfirmViewing() {
    setBusy(true);
    try {
      await confirmViewingByTenant(application.id);
    } finally {
      setBusy(false);
    }
  }

  async function handleArchive() {
    setBusy(true);
    try {
      await setApplicationArchived(application.id, !application.archivedByTenant);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="rounded-[28px] bg-surface p-6">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <h3 className="text-lg font-bold text-ink">
            {displayProperty ? propertyTitle(displayProperty) : t("common.listingUnavailable")}
          </h3>
          <p className="text-sm text-muted">
            {displayProperty && "street" in displayProperty ? formatPropertyAddress(displayProperty) : ""}
          </p>
          <p className="mt-1 text-xs text-muted">
            {t("myApplications.sentOn", { time: formatRelativeTime(application.createdAt, now) })}
          </p>
        </div>
        <Pill tone={decided ? "neutral" : hasViewing ? "soft" : "lime"}>{statusLabels[application.status]}</Pill>
      </div>

      <div className="mt-4 flex items-center gap-2">
        {steps.map((step, index) => (
          <div key={step.id} className="flex flex-1 items-center gap-2">
            <div className="flex items-center gap-1.5 text-xs">
              <span
                className={`flex h-5 w-5 items-center justify-center rounded-full border text-[10px] font-bold ${
                  step.done ? "border-brand bg-brand text-white" : "border-control text-muted"
                }`}
              >
                {step.done ? "✓" : "○"}
              </span>
              <span className={step.done ? "font-medium text-ink" : "text-muted"}>{t(step.labelKey)}</span>
            </div>
            {index < steps.length - 1 && <span className="h-px flex-1 bg-line-strong" />}
          </div>
        ))}
      </div>

      {hasViewing && (
        <p className="mt-3 text-xs text-muted">
          {t("myApplications.viewingOn", {
            time: new Date(application.viewingStartTime!).toLocaleString(language === "de" ? "de-CH" : "en-CH"),
          })}
        </p>
      )}

      <div className="mt-4 flex flex-wrap items-center gap-2">
        {!opened && (
          <>
            <button
              type="button"
              disabled
              title={t("myApplications.messageUnavailable")}
              className="rounded-full border border-line-strong px-4 py-2 text-sm font-bold text-muted opacity-60"
            >
              {t("myApplications.message")}
            </button>
            {displayProperty && "street" in displayProperty && (
              <Link
                href={`/apply/${application.propertyId}`}
                className="rounded-full bg-brand px-4 py-2 text-sm font-bold text-white transition hover:bg-brand-hover"
              >
                {t("myApplications.viewListing")}
              </Link>
            )}
          </>
        )}

        {opened && hasViewing && !decided && (
          <>
            <Link
              href={`/apply/${application.propertyId}`}
              className="rounded-full border border-line-strong bg-white px-4 py-2 text-sm font-bold text-brand transition hover:bg-surface"
            >
              {t("myApplications.reschedule")}
            </Link>
            <button
              type="button"
              onClick={handleConfirmViewing}
              disabled={busy || !!application.viewingConfirmedByTenant}
              className="rounded-full bg-brand px-4 py-2 text-sm font-bold text-white transition hover:bg-brand-hover disabled:cursor-not-allowed disabled:opacity-60"
            >
              {application.viewingConfirmedByTenant ? t("myApplications.viewingConfirmed") : t("myApplications.confirmViewing")}
            </button>
          </>
        )}

        {opened && !hasViewing && !decided && displayProperty && "street" in displayProperty && (
          <Link
            href={`/apply/${application.propertyId}`}
            className="rounded-full bg-brand px-4 py-2 text-sm font-bold text-white transition hover:bg-brand-hover"
          >
            {t("myApplications.viewListing")}
          </Link>
        )}

        {decided && (
          <button
            type="button"
            onClick={handleArchive}
            disabled={busy}
            className="rounded-full border border-line-strong bg-white px-4 py-2 text-sm font-bold text-brand transition hover:bg-surface disabled:cursor-not-allowed disabled:opacity-60"
          >
            {application.archivedByTenant ? t("myApplications.unarchive") : t("myApplications.archive")}
          </button>
        )}
      </div>
    </div>
  );
}
