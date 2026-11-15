"use client";

import { useState } from "react";
import { useLanguage } from "@/contexts/LanguageContext";
import { useNow } from "@/hooks/useNow";
import { formatRelativeTime } from "@/lib/format";
import { getPipelineStatusLabels, type Application, type PipelineStatus } from "@/lib/types";
import { Pill } from "@/components/ui/Pill";
import { PillButton } from "@/components/ui/PillButton";

// One applicant row, shared by the "My listings" profile tab (artboard
// 07, compact) and the full applicants screen (artboard 11, with the
// evidence pills and quote).
export function ApplicantCard({
  application,
  rent,
  variant = "compact",
  onStatusChange,
  onOpenProfile,
}: {
  application: Application;
  rent?: number;
  variant?: "compact" | "full";
  onStatusChange?: (status: PipelineStatus) => Promise<void> | void;
  onOpenProfile?: () => void;
}) {
  const { t } = useLanguage();
  const now = useNow();
  const [busy, setBusy] = useState(false);
  const labels = getPipelineStatusLabels(t);
  const tenant = application.tenant;

  const initials = `${tenant.firstName?.[0] ?? ""}${tenant.lastName?.[0] ?? ""}`.toUpperCase();
  const name = `${tenant.firstName} ${tenant.lastName}`.trim() || tenant.email;

  // Rent-to-income from the banded salaryRange the tenant picked: the
  // band's lower bound over annual rent, so the figure never flatters.
  const incomeFloor = tenant.salaryRange ? Number(tenant.salaryRange.replace(/[^0-9]/g, "").slice(0, 6)) : 0;
  const rentToIncome =
    rent && incomeFloor > 0 ? Math.round(((rent * 12) / incomeFloor) * 100) : null;

  const evidence = [
    tenant.hasDebtRegisterDocument ? t("profileHeader.debtExtract") : null,
    tenant.hasIdDocument ? t("applicants.idVerified") : null,
    tenant.hasSalaryStatement ? t("applicants.salaryStatement") : null,
    rentToIncome !== null ? t("applicants.rentToIncome", { percent: String(rentToIncome) }) : null,
  ].filter(Boolean) as string[];

  async function run(status: PipelineStatus) {
    if (!onStatusChange) return;
    setBusy(true);
    try {
      await onStatusChange(status);
    } finally {
      setBusy(false);
    }
  }

  const statusTone =
    application.status === "declined"
      ? "neutral"
      : application.status === "accepted" || application.status === "invited"
        ? "soft"
        : application.status === "application_received"
          ? "lime"
          : "neutral";

  return (
    <article className="flex flex-col gap-3 border-b border-line py-5 last:border-0">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex min-w-0 items-start gap-3">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-surface text-sm font-extrabold text-brand">
            {initials}
          </span>
          <div className="min-w-0">
            <p className="font-bold text-ink">{name}</p>
            {tenant.jobTitle && <p className="text-[13px] text-muted">{tenant.jobTitle}</p>}
            <p className="text-xs text-muted">
              {t("applicants.appliedAgo", { time: formatRelativeTime(application.createdAt, now) })}
            </p>
          </div>
        </div>
        <Pill tone={statusTone}>{labels[application.status]}</Pill>
      </div>

      {evidence.length > 0 && (
        <div className="flex flex-wrap gap-2 pl-14">
          {evidence.map((item) => (
            <span key={item} className="rounded-full bg-surface px-2.5 py-1 text-xs font-semibold text-body">
              {item}
            </span>
          ))}
        </div>
      )}

      {variant === "full" && tenant.about && (
        <p className="pl-14 text-sm italic leading-relaxed text-body">“{tenant.about}”</p>
      )}

      {onStatusChange && (
        <div className="flex flex-wrap items-center gap-2 pl-14">
          {application.status !== "invited" && application.status !== "accepted" && (
            <PillButton size="sm" onClick={() => run("invited")} disabled={busy}>
              {t("applicants.inviteToViewing")}
            </PillButton>
          )}
          {variant === "full" && application.status !== "shortlisted" && application.status !== "declined" && (
            <PillButton size="sm" tone="white" onClick={() => run("shortlisted")} disabled={busy}>
              {t("applicants.shortlist")}
            </PillButton>
          )}
          {application.status === "declined" ? (
            <PillButton size="sm" tone="white" onClick={() => run("under_review")} disabled={busy}>
              {t("applicants.undoDecline")}
            </PillButton>
          ) : (
            <PillButton size="sm" tone="ghost" onClick={() => run("declined")} disabled={busy}>
              {t("applicants.decline")}
            </PillButton>
          )}
          {variant === "full" && onOpenProfile && (
            <button
              type="button"
              onClick={onOpenProfile}
              className="text-[13px] font-bold text-muted-strong hover:text-ink"
            >
              {t("applicants.openFullProfile")}
            </button>
          )}
        </div>
      )}
    </article>
  );
}
