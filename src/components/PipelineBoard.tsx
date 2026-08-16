"use client";

import {
  formatViewingSlotTime,
  getPipelineColumns,
  getPipelineStatusLabels,
  type Application,
  type PipelineStatus,
} from "@/lib/types";
import { useLanguage } from "@/contexts/LanguageContext";

interface PipelineBoardProps {
  applications: Application[];
  onStatusChange: (application: Application, status: PipelineStatus) => void;
}

function DocumentBadge({ children }: { children: React.ReactNode }) {
  return (
    <p className="mt-1 flex items-center gap-1 text-xs text-good">
      <svg
        viewBox="0 0 20 20"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="h-3.5 w-3.5 shrink-0"
      >
        <path d="M4 10.5 8 14.5 16 6" />
      </svg>
      {children}
    </p>
  );
}

export function PipelineBoard({ applications, onStatusChange }: PipelineBoardProps) {
  const { t, language } = useLanguage();
  const statusLabels = getPipelineStatusLabels(t);
  const pipelineColumns = getPipelineColumns(statusLabels);
  const allStatuses = pipelineColumns.flatMap((column) => column.statuses);

  return (
    <div className="grid gap-4 md:grid-cols-4">
      {pipelineColumns.map((column) => {
        const columnApplications = applications.filter((application) =>
          column.statuses.includes(application.status)
        );
        return (
          <div key={column.title} className="rounded-2xl bg-bg p-3">
            <h2 className="mb-3 text-sm font-semibold text-ink">
              {column.title}{" "}
              <span className="font-normal text-muted">({columnApplications.length})</span>
            </h2>
            <div className="space-y-3">
              {columnApplications.map((application) => (
                <div
                  key={application.id}
                  className={`rounded-2xl border bg-surface p-3 shadow-warm-sm ${
                    application.status === "accepted"
                      ? "border-good"
                      : application.status === "declined"
                        ? "border-danger opacity-70"
                        : "border-line"
                  }`}
                >
                  <p className="text-sm font-medium">
                    {application.tenant.firstName} {application.tenant.lastName}
                  </p>
                  {application.tenant.jobTitle && (
                    <p className="text-xs text-muted">{application.tenant.jobTitle}</p>
                  )}
                  {application.viewingStartTime && application.viewingEndTime && (
                    <p
                      className={`mt-1 text-xs font-medium ${
                        application.viewingCancelled ? "text-danger" : "text-accent"
                      }`}
                    >
                      {application.viewingCancelled ? (
                        <>
                          <span className="line-through">
                            {t("pipelineBoard.viewingTime")}{" "}
                            {formatViewingSlotTime(
                              {
                                startTime: application.viewingStartTime,
                                endTime: application.viewingEndTime,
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
                            { startTime: application.viewingStartTime, endTime: application.viewingEndTime },
                            language
                          )}
                        </>
                      )}
                    </p>
                  )}
                  <p className="text-xs text-muted">{application.tenant.email}</p>
                  {application.tenant.phone && (
                    <p className="text-xs text-muted">{application.tenant.phone}</p>
                  )}
                  {application.tenant.salaryRange && (
                    <p className="mt-1 text-xs text-muted">
                      {t("pipelineBoard.salary")} {application.tenant.salaryRange}
                    </p>
                  )}
                  {application.tenant.hasDebtRegisterDocument && (
                    <DocumentBadge>{t("pipelineBoard.debtRegisterAvailable")}</DocumentBadge>
                  )}
                  {application.tenant.hasIdDocument && (
                    <DocumentBadge>{t("pipelineBoard.idDocumentAvailable")}</DocumentBadge>
                  )}
                  {application.tenant.hasSalaryStatement && (
                    <DocumentBadge>{t("pipelineBoard.salaryStatementAvailable")}</DocumentBadge>
                  )}
                  {application.tenant.about && (
                    <p className="mt-1 line-clamp-3 text-xs text-muted">
                      {application.tenant.about}
                    </p>
                  )}

                  <select
                    value={application.status}
                    onChange={(e) =>
                      onStatusChange(application, e.target.value as PipelineStatus)
                    }
                    className="mt-3 w-full rounded-lg border border-line bg-surface px-2 py-1 text-xs focus:border-accent focus:outline-none"
                  >
                    {allStatuses.map((status) => (
                      <option key={status} value={status}>
                        {statusLabels[status]}
                      </option>
                    ))}
                  </select>
                </div>
              ))}
              {columnApplications.length === 0 && (
                <p className="text-xs text-muted">{t("pipelineBoard.noApplicants")}</p>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
