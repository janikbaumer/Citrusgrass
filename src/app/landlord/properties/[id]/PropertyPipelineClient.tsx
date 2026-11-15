"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { collection, onSnapshot, orderBy, query, where } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { useAuth } from "@/contexts/AuthContext";
import { useLanguage } from "@/contexts/LanguageContext";
import { deleteProperty, getProperty } from "@/lib/property";
import { markApplicationOpened, updateApplicationStatus } from "@/lib/application";
import { formatCHF } from "@/lib/format";
import { ConfirmDialog } from "@/components/ConfirmDialog";
import { ViewingSlotsManager } from "@/components/ViewingSlotsManager";
import { ApplicantCard } from "@/components/ApplicantCard";
import { Pill } from "@/components/ui/Pill";
import { PillButton, PillLink } from "@/components/ui/PillButton";
import { formatPropertyAddress, isAcceptingApplications, propertyStatusLabelKey, propertyTitle } from "@/lib/types";
import type { Application, PipelineStatus, Property } from "@/lib/types";
import type { TranslationKey } from "@/lib/i18n/en";

type FilterId = "all" | "new" | "shortlisted" | "invited" | "declined";
type PanelId = "applicants" | "viewings" | "details";

const FILTERS: { id: FilterId; labelKey: TranslationKey }[] = [
  { id: "all", labelKey: "applicantsPage.filterAll" },
  { id: "new", labelKey: "applicantsPage.filterNew" },
  { id: "shortlisted", labelKey: "pipeline.shortlisted" },
  { id: "invited", labelKey: "applicantsPage.filterInvited" },
  { id: "declined", labelKey: "pipeline.declined" },
];

function matchesFilter(application: Application, filter: FilterId): boolean {
  switch (filter) {
    case "new":
      return !application.openedByLandlord;
    case "shortlisted":
      return application.status === "shortlisted";
    case "invited":
      return application.status === "invited";
    case "declined":
      return application.status === "declined";
    default:
      return true;
  }
}

// Design artboard 11: the applicants list for one listing, replacing the
// former kanban board.
export default function PropertyPipelineClient() {
  const params = useParams<{ id: string }>();
  const propertyId = params.id;
  const router = useRouter();
  const { user } = useAuth();
  const { t } = useLanguage();

  const [property, setProperty] = useState<Property | null | undefined>(undefined);
  const [applications, setApplications] = useState<Application[]>([]);
  const [filter, setFilter] = useState<FilterId>("all");
  const [panel, setPanel] = useState<PanelId>("applicants");
  const [copied, setCopied] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pendingAccept, setPendingAccept] = useState<Application | null>(null);
  const [confirmingDelete, setConfirmingDelete] = useState(false);

  useEffect(() => {
    getProperty(propertyId).then(setProperty);
  }, [propertyId]);

  useEffect(() => {
    if (!user) return;
    // Filters on both fields because the security rule checks ownerId, and
    // Firestore can only allow a list query if it can prove safety directly
    // from the query's where clauses matching the rule.
    const q = query(
      collection(db, "applications"),
      where("propertyId", "==", propertyId),
      where("ownerId", "==", user.uid),
      orderBy("createdAt", "desc")
    );
    return onSnapshot(q, (snapshot) => {
      const loaded = snapshot.docs.map((docSnapshot) => ({
        id: docSnapshot.id,
        ...(docSnapshot.data() as Omit<Application, "id">),
      }));
      setApplications(loaded);
      // Opening this page is what "Opened" means for the tenant's
      // simplified timeline - see openedByLandlord in types.ts.
      loaded.forEach((application) => {
        if (!application.openedByLandlord) markApplicationOpened(application.id, false);
      });
    });
  }, [propertyId, user]);

  async function copyApplyLink() {
    const text = `${window.location.origin}/apply/${propertyId}`;
    // navigator.clipboard only exists in a secure context (HTTPS, or
    // http://localhost) - fall back to the legacy copy command elsewhere.
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
    } else {
      const textarea = document.createElement("textarea");
      textarea.value = text;
      textarea.style.position = "fixed";
      textarea.style.opacity = "0";
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand("copy");
      document.body.removeChild(textarea);
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  async function confirmDelete() {
    setConfirmingDelete(false);
    setError(null);
    setDeleting(true);
    try {
      await deleteProperty(propertyId);
      router.push("/landlord/properties");
    } catch (err) {
      setError(err instanceof Error ? err.message : t("common.somethingWrong"));
      setDeleting(false);
    }
  }

  if (property === undefined) {
    return <p className="px-6 py-10 text-center text-muted sm:py-16">{t("common.loading")}</p>;
  }
  if (property === null) {
    return <p className="px-6 py-10 text-center text-muted sm:py-16">{t("common.propertyNotFound")}</p>;
  }
  if (user && property.ownerId !== user.uid) {
    return <p className="px-6 py-10 text-center text-muted sm:py-16">{t("common.notYourProperty")}</p>;
  }

  async function handleStatusChange(application: Application, status: PipelineStatus) {
    if (status === "accepted") {
      setPendingAccept(application);
      return;
    }
    if (!property) return;
    await updateApplicationStatus(application.id, propertyId, property.ownerId, status);
  }

  async function confirmAccept() {
    if (!pendingAccept || !property) return;
    const application = pendingAccept;
    setPendingAccept(null);
    await updateApplicationStatus(application.id, propertyId, property.ownerId, "accepted");
  }

  const counts: Record<FilterId, number> = {
    all: applications.length,
    new: applications.filter((a) => matchesFilter(a, "new")).length,
    shortlisted: applications.filter((a) => matchesFilter(a, "shortlisted")).length,
    invited: applications.filter((a) => matchesFilter(a, "invited")).length,
    declined: applications.filter((a) => matchesFilter(a, "declined")).length,
  };
  const visible = applications.filter((a) => matchesFilter(a, filter));
  const viewingsCount = applications.filter((a) => a.viewingStartTime && !a.viewingCancelled).length;

  return (
    <main className="mx-auto w-full max-w-[1240px] px-5 py-9 sm:px-8 lg:px-12">
      <Link href="/landlord/dashboard" className="text-[13px] font-bold text-muted hover:text-ink">
        ← {t("applicantsPage.backToDashboard")}
      </Link>

      <div className="mt-4 flex flex-wrap items-start justify-between gap-5">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="font-display text-[32px] font-extrabold text-ink sm:text-[40px]">
              {propertyTitle(property)}
            </h1>
            <Pill tone={isAcceptingApplications(property.status) ? "soft" : "neutral"}>
              {t(propertyStatusLabelKey(property.status))}
            </Pill>
          </div>
          <p className="mt-1 text-sm text-muted">
            {formatPropertyAddress(property)} · {formatCHF(property.rent)}/{t("myListings.perMonthShort")} ·{" "}
            {t("propertyDetail.availableFromShort", { date: property.availableFrom })}
          </p>
        </div>
        <div className="flex flex-wrap gap-2.5">
          <PillButton tone="white" size="sm" onClick={copyApplyLink}>
            {copied ? t("landlordPropertyDetail.linkCopied") : t("landlordPropertyDetail.copyApplyLink")}
          </PillButton>
          <PillLink href={`/apply/${propertyId}`} tone="white" size="sm">
            {t("applicantsPage.viewListing")}
          </PillLink>
          <PillLink href={`/landlord/properties/${propertyId}/edit`} tone="white" size="sm">
            {t("myListings.editListing")}
          </PillLink>
          <PillButton
            tone="ghost"
            size="sm"
            onClick={() => setConfirmingDelete(true)}
            disabled={deleting}
            className="text-danger"
          >
            {deleting ? t("landlordPropertyDetail.deleting") : t("landlordPropertyDetail.delete")}
          </PillButton>
        </div>
      </div>
      {error && <p className="mt-2 text-sm text-danger">{error}</p>}

      <nav className="mt-7 flex gap-5 border-b border-line text-[15px] font-semibold text-muted-strong">
        {(
          [
            { id: "applicants" as const, label: `${t("applicants.title")} ${applications.length}` },
            { id: "viewings" as const, label: `${t("myListings.viewings")} ${viewingsCount}` },
            { id: "details" as const, label: t("applicantsPage.listingDetails") },
          ]
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setPanel(tab.id)}
            className={`whitespace-nowrap border-b-[3px] py-3 transition ${
              panel === tab.id ? "border-accent text-brand" : "border-transparent hover:text-ink"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </nav>

      {panel === "applicants" && (
        <>
          <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap gap-1 rounded-full bg-surface p-1">
              {FILTERS.map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setFilter(f.id)}
                  className={`rounded-full px-4 py-1.5 text-[13px] font-bold transition ${
                    filter === f.id ? "bg-accent text-accent-ink" : "text-muted hover:text-ink"
                  }`}
                >
                  {t(f.labelKey)} {counts[f.id]}
                </button>
              ))}
            </div>
            <span className="text-sm text-muted">{t("dashboard.newestFirst")}</span>
          </div>

          <div className="mt-2 rounded-[28px] bg-surface px-6 py-2">
            {visible.map((application) => (
              <ApplicantCard
                key={application.id}
                application={application}
                rent={property.rent}
                variant="full"
                onStatusChange={(status) => handleStatusChange(application, status)}
              />
            ))}
            {visible.length === 0 && (
              <p className="py-10 text-center text-sm text-muted">{t("pipelineBoard.noApplicants")}</p>
            )}
          </div>
        </>
      )}

      {panel === "viewings" && (
        <div className="mt-5">
          <ViewingSlotsManager propertyId={propertyId} />
        </div>
      )}

      {panel === "details" && (
        <div className="mt-5 rounded-[28px] bg-surface p-6">
          <dl className="grid gap-3 sm:grid-cols-2">
            <Detail label={t("property.street")} value={formatPropertyAddress(property)} />
            <Detail label={t("property.rooms")} value={String(property.rooms)} />
            <Detail label={t("propertyDetail.livingSpace")} value={`${property.sizeSqm} m²`} />
            <Detail label={t("property.rent")} value={formatCHF(property.rent)} />
            <Detail label={t("property.additionalCosts")} value={formatCHF(property.additionalCosts)} />
            <Detail label={t("property.availableFrom")} value={property.availableFrom} />
          </dl>
          {property.description && (
            <p className="mt-4 whitespace-pre-line text-sm leading-relaxed text-body">{property.description}</p>
          )}
        </div>
      )}

      <ConfirmDialog
        open={pendingAccept !== null}
        message={t("landlordPropertyDetail.confirmAccept")}
        confirmLabel={t("landlordPropertyDetail.confirmAcceptButton")}
        onConfirm={confirmAccept}
        onCancel={() => setPendingAccept(null)}
      />
      <ConfirmDialog
        open={confirmingDelete}
        message={t("landlordPropertyDetail.confirmDelete")}
        confirmLabel={t("landlordPropertyDetail.delete")}
        onConfirm={confirmDelete}
        onCancel={() => setConfirmingDelete(false)}
        danger
      />
    </main>
  );
}

function Detail({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between border-b border-line py-2 text-sm last:border-0">
      <dt className="text-muted">{label}</dt>
      <dd className="font-semibold text-ink">{value}</dd>
    </div>
  );
}
