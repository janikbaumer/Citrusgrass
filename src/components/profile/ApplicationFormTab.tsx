"use client";

import { useState } from "react";
import Link from "next/link";
import { useAuth } from "@/contexts/AuthContext";
import { useLanguage } from "@/contexts/LanguageContext";
import { updateApplicationForm, updateUserProfile } from "@/lib/user";
import { resyncTenantSnapshot } from "@/lib/application";
import { DocumentUploadField } from "@/components/DocumentUploadField";
import { isApplicationFormComplete } from "@/lib/types";
import type { ApplicationFormData } from "@/lib/types";
import type { TranslationKey } from "@/lib/i18n/en";

const SALARY_RANGES: { value: string; labelKey: TranslationKey }[] = [
  { value: "Under $30,000", labelKey: "salaryRange.under30k" },
  { value: "$30,000 - $50,000", labelKey: "salaryRange.30to50k" },
  { value: "$50,000 - $75,000", labelKey: "salaryRange.50to75k" },
  { value: "$75,000 - $100,000", labelKey: "salaryRange.75to100k" },
  { value: "$100,000 - $150,000", labelKey: "salaryRange.100to150k" },
  { value: "$150,000+", labelKey: "salaryRange.over150k" },
  { value: "Prefer not to say", labelKey: "salaryRange.preferNotToSay" },
];

type DocumentFlag = "hasDebtRegisterDocument" | "hasIdDocument" | "hasSalaryStatement" | "hasEmploymentConfirmation";

function inputClass() {
  return "w-full rounded-xl border border-line-strong bg-white px-3 py-2 text-sm focus:border-brand focus:outline-none";
}

function YesNo({
  label,
  value,
  onChange,
}: {
  label: string;
  value: boolean | undefined;
  onChange: (value: boolean) => void;
}) {
  const { t } = useLanguage();
  return (
    <div>
      <span className="mb-1.5 block text-[13px] font-semibold text-body">{label}</span>
      <div className="flex gap-4 text-sm text-ink">
        <label className="flex items-center gap-1.5">
          <input type="radio" checked={value === true} onChange={() => onChange(true)} className="accent-brand" />
          {t("common.yes")}
        </label>
        <label className="flex items-center gap-1.5">
          <input type="radio" checked={value === false} onChange={() => onChange(false)} className="accent-brand" />
          {t("common.no")}
        </label>
      </div>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="mb-1.5 block text-[13px] font-semibold text-body">{label}</label>
      {children}
    </div>
  );
}

export function ApplicationFormTab() {
  const { user, profile } = useAuth();
  const { t } = useLanguage();
  const [variant, setVariant] = useState<"apartment" | "shared-flat">("apartment");

  const [firstName, setFirstName] = useState(profile?.firstName || "");
  const [lastName, setLastName] = useState(profile?.lastName || "");
  const [phone, setPhone] = useState(profile?.phone || "");
  const [salaryRange, setSalaryRange] = useState(profile?.salaryRange || "");
  const [hasDebtRegisterDocument, setHasDebtRegisterDocument] = useState(!!profile?.hasDebtRegisterDocument);
  const [hasIdDocument, setHasIdDocument] = useState(!!profile?.hasIdDocument);
  const [hasSalaryStatement, setHasSalaryStatement] = useState(!!profile?.hasSalaryStatement);
  const [hasEmploymentConfirmation, setHasEmploymentConfirmation] = useState(!!profile?.hasEmploymentConfirmation);

  const [form, setForm] = useState<ApplicationFormData>(profile?.applicationForm ?? {});
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  if (!user || !profile) return null;

  function patch(section: keyof ApplicationFormData, value: object) {
    setForm((prev) => ({ ...prev, [section]: { ...(prev[section] as object), ...value } }));
  }

  function currentProfileFields(overrides?: Partial<Record<DocumentFlag, boolean>>) {
    return {
      firstName,
      lastName,
      email: profile!.email,
      phone,
      salaryRange,
      about: profile!.about,
      jobTitle: profile!.jobTitle,
      hasDebtRegisterDocument: overrides?.hasDebtRegisterDocument ?? hasDebtRegisterDocument,
      hasIdDocument: overrides?.hasIdDocument ?? hasIdDocument,
      hasSalaryStatement: overrides?.hasSalaryStatement ?? hasSalaryStatement,
      hasEmploymentConfirmation: overrides?.hasEmploymentConfirmation ?? hasEmploymentConfirmation,
    };
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setSaved(false);
    try {
      await updateUserProfile(user!.uid, { firstName, lastName, phone, salaryRange });
      await updateApplicationForm(user!.uid, form);
      await resyncTenantSnapshot(user!.uid, currentProfileFields());
      setSaved(true);
    } finally {
      setSaving(false);
    }
  }

  function handleDocumentChange(flag: DocumentFlag, setFlag: (value: boolean) => void) {
    return async (hasDocument: boolean) => {
      await updateUserProfile(user!.uid, { [flag]: hasDocument });
      await resyncTenantSnapshot(user!.uid, currentProfileFields({ [flag]: hasDocument }));
      setFlag(hasDocument);
    };
  }

  const complete = isApplicationFormComplete(profile, form);
  const referenceCount = profile.references?.length ?? 0;

  const documentsBlock = (
    <div className="space-y-3">
      <h3 className="text-[11px] font-extrabold uppercase tracking-[0.07em] text-muted">{t("applicationForm.documentsHeading")}</h3>
      <DocumentUploadField
        uid={user.uid}
        type="id-documents"
        label={t("tenantProfile.idDocumentLabel")}
        availableLabel={t("pipelineBoard.idDocumentAvailable")}
        hasDocument={hasIdDocument}
        onChange={handleDocumentChange("hasIdDocument", setHasIdDocument)}
      />
      <DocumentUploadField
        uid={user.uid}
        type="debt-register-documents"
        label={t("tenantProfile.debtRegisterLabel")}
        availableLabel={t("pipelineBoard.debtRegisterAvailable")}
        hasDocument={hasDebtRegisterDocument}
        onChange={handleDocumentChange("hasDebtRegisterDocument", setHasDebtRegisterDocument)}
      />
      <DocumentUploadField
        uid={user.uid}
        type="salary-statements"
        label={t("tenantProfile.salaryStatementLabel")}
        availableLabel={t("pipelineBoard.salaryStatementAvailable")}
        hasDocument={hasSalaryStatement}
        onChange={handleDocumentChange("hasSalaryStatement", setHasSalaryStatement)}
      />
      <div className="flex items-center justify-between rounded-xl bg-white px-4 py-3 text-sm">
        <div>
          <span className="font-bold text-ink">{t("profileTab.references")}</span>
          <p className="text-xs text-muted">{t("applicationForm.referencesCount", { count: String(referenceCount) })}</p>
        </div>
        <Link href="/tenant/profile?tab=profile" className="rounded-full border border-line-strong px-3 py-1.5 text-xs font-bold text-brand transition hover:bg-surface">
          {t("applicationForm.manage")}
        </Link>
      </div>
      <DocumentUploadField
        uid={user.uid}
        type="employment-confirmations"
        label={t("applicationForm.employmentConfirmation")}
        availableLabel={t("applicationForm.employmentConfirmationAvailable")}
        hasDocument={hasEmploymentConfirmation}
        onChange={handleDocumentChange("hasEmploymentConfirmation", setHasEmploymentConfirmation)}
      />
      <p className="text-xs text-muted">{t("applicationForm.documentsPrivacy")}</p>
    </div>
  );

  return (
    <form onSubmit={handleSave} className="space-y-4">
      <div className="rounded-[28px] bg-surface p-6 sm:p-7">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-display text-[30px] font-extrabold text-brand">{t("applicationForm.title")}</h2>
            <p className="text-xs text-muted">{t("applicationForm.subtitle")}</p>
          </div>
          <span
            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-bold ${
              complete ? "bg-accent-soft text-brand" : "bg-white text-muted"
            }`}
          >
            {complete ? t("applicationForm.complete") : t("applicationForm.incomplete")}
          </span>
        </div>

        <div className="mb-5 flex w-fit gap-1 rounded-full bg-white p-1">
          <button
            type="button"
            onClick={() => setVariant("apartment")}
            className={`rounded-full px-5 py-2 text-sm font-bold transition ${
              variant === "apartment" ? "bg-white text-ink shadow-warm-sm" : "text-muted hover:text-ink"
            }`}
          >
            {t("applicationForm.apartment")}
          </button>
          <button
            type="button"
            onClick={() => setVariant("shared-flat")}
            className={`rounded-full px-5 py-2 text-sm font-bold transition ${
              variant === "shared-flat" ? "bg-white text-ink shadow-warm-sm" : "text-muted hover:text-ink"
            }`}
          >
            {t("applicationForm.sharedFlat")}
          </button>
        </div>

        {variant === "apartment" ? (
          <div className="space-y-6">
            <div>
              <h3 className="mb-4 text-[11px] font-extrabold uppercase tracking-[0.07em] text-muted">{t("applicationForm.personalDetails")}</h3>
              <div className="grid gap-3 sm:grid-cols-3">
                <Field label={t("field.firstName")}>
                  <input required value={firstName} onChange={(e) => setFirstName(e.target.value)} className={inputClass()} />
                </Field>
                <Field label={t("field.lastName")}>
                  <input required value={lastName} onChange={(e) => setLastName(e.target.value)} className={inputClass()} />
                </Field>
                <Field label={t("applicationForm.dateOfBirth")}>
                  <input
                    type="date"
                    value={form.personal?.dateOfBirth ?? ""}
                    onChange={(e) => patch("personal", { dateOfBirth: e.target.value })}
                    className={inputClass()}
                  />
                </Field>
                <Field label={t("applicationForm.civilStatus")}>
                  <input
                    value={form.personal?.civilStatus ?? ""}
                    onChange={(e) => patch("personal", { civilStatus: e.target.value })}
                    className={inputClass()}
                  />
                </Field>
                <Field label={t("applicationForm.gender")}>
                  <input
                    value={form.personal?.gender ?? ""}
                    onChange={(e) => patch("personal", { gender: e.target.value })}
                    className={inputClass()}
                  />
                </Field>
                <Field label={t("applicationForm.nationality")}>
                  <input
                    value={form.personal?.nationality ?? ""}
                    onChange={(e) => patch("personal", { nationality: e.target.value })}
                    className={inputClass()}
                  />
                </Field>
                <Field label={t("applicationForm.mobileNumber")}>
                  <input required value={phone} onChange={(e) => setPhone(e.target.value)} className={inputClass()} />
                </Field>
                <Field label={t("applicationForm.officePhone")}>
                  <input
                    value={form.personal?.officePhone ?? ""}
                    onChange={(e) => patch("personal", { officePhone: e.target.value })}
                    className={inputClass()}
                  />
                </Field>
                <Field label={t("field.email")}>
                  <input disabled value={profile.email} className={`${inputClass()} bg-bg text-muted`} />
                </Field>
              </div>
              <div className="mt-3">
                <YesNo
                  label={t("applicationForm.underGuardianship")}
                  value={form.personal?.underGuardianship}
                  onChange={(value) => patch("personal", { underGuardianship: value })}
                />
              </div>
            </div>

            <div>
              <h3 className="mb-4 text-[11px] font-extrabold uppercase tracking-[0.07em] text-muted">{t("applicationForm.currentAddress")}</h3>
              <div className="grid gap-3 sm:grid-cols-3">
                <Field label={t("property.street")}>
                  <input
                    value={form.currentAddress?.street ?? ""}
                    onChange={(e) => patch("currentAddress", { street: e.target.value })}
                    className={inputClass()}
                  />
                </Field>
                <Field label={t("property.zip")}>
                  <input
                    value={form.currentAddress?.postcode ?? ""}
                    onChange={(e) => patch("currentAddress", { postcode: e.target.value })}
                    className={inputClass()}
                  />
                </Field>
                <Field label={t("property.city")}>
                  <input
                    value={form.currentAddress?.city ?? ""}
                    onChange={(e) => patch("currentAddress", { city: e.target.value })}
                    className={inputClass()}
                  />
                </Field>
                <Field label={t("applicationForm.currentLandlord")}>
                  <input
                    value={form.currentAddress?.landlordName ?? ""}
                    onChange={(e) => patch("currentAddress", { landlordName: e.target.value })}
                    className={inputClass()}
                  />
                </Field>
                <Field label={t("applicationForm.landlordContactPerson")}>
                  <input
                    value={form.currentAddress?.landlordContactPerson ?? ""}
                    onChange={(e) => patch("currentAddress", { landlordContactPerson: e.target.value })}
                    className={inputClass()}
                  />
                </Field>
                <Field label={t("applicationForm.contactPhone")}>
                  <input
                    value={form.currentAddress?.landlordContactPhone ?? ""}
                    onChange={(e) => patch("currentAddress", { landlordContactPhone: e.target.value })}
                    className={inputClass()}
                  />
                </Field>
                <Field label={t("applicationForm.contactEmail")}>
                  <input
                    value={form.currentAddress?.landlordContactEmail ?? ""}
                    onChange={(e) => patch("currentAddress", { landlordContactEmail: e.target.value })}
                    className={inputClass()}
                  />
                </Field>
                <Field label={t("applicationForm.livingSince")}>
                  <input
                    type="month"
                    value={form.currentAddress?.livingSince ?? ""}
                    onChange={(e) => patch("currentAddress", { livingSince: e.target.value })}
                    className={inputClass()}
                  />
                </Field>
              </div>
              <div className="mt-3">
                <YesNo
                  label={t("applicationForm.lessThan12Months")}
                  value={form.currentAddress?.lessThan12Months}
                  onChange={(value) => patch("currentAddress", { lessThan12Months: value })}
                />
              </div>
            </div>

            <div>
              <h3 className="mb-4 text-[11px] font-extrabold uppercase tracking-[0.07em] text-muted">{t("applicationForm.employment")}</h3>
              <div className="grid gap-3 sm:grid-cols-3">
                <Field label={t("applicationForm.employmentStatus")}>
                  <input
                    value={form.employment?.status ?? ""}
                    onChange={(e) => patch("employment", { status: e.target.value })}
                    className={inputClass()}
                  />
                </Field>
                <Field label={t("applicationForm.profession")}>
                  <input
                    value={form.employment?.profession ?? ""}
                    onChange={(e) => patch("employment", { profession: e.target.value })}
                    className={inputClass()}
                  />
                </Field>
                <Field label={t("applicationForm.employedSince")}>
                  <input
                    type="month"
                    value={form.employment?.employedSince ?? ""}
                    onChange={(e) => patch("employment", { employedSince: e.target.value })}
                    className={inputClass()}
                  />
                </Field>
                <Field label={t("applicationForm.employer")}>
                  <input
                    value={form.employment?.employer ?? ""}
                    onChange={(e) => patch("employment", { employer: e.target.value })}
                    className={inputClass()}
                  />
                </Field>
                <Field label={t("applicationForm.placeOfWork")}>
                  <input
                    value={form.employment?.placeOfWork ?? ""}
                    onChange={(e) => patch("employment", { placeOfWork: e.target.value })}
                    className={inputClass()}
                  />
                </Field>
                <Field label={t("tenantProfile.salaryRange")}>
                  <select value={salaryRange} onChange={(e) => setSalaryRange(e.target.value)} className={inputClass()}>
                    <option value="">{t("tenantProfile.selectRange")}</option>
                    {SALARY_RANGES.map((range) => (
                      <option key={range.value} value={range.value}>
                        {t(range.labelKey)}
                      </option>
                    ))}
                  </select>
                </Field>
                <Field label={t("applicationForm.employerContactPerson")}>
                  <input
                    value={form.employment?.contactPerson ?? ""}
                    onChange={(e) => patch("employment", { contactPerson: e.target.value })}
                    className={inputClass()}
                  />
                </Field>
                <Field label={t("applicationForm.contactPhone")}>
                  <input
                    value={form.employment?.contactPhone ?? ""}
                    onChange={(e) => patch("employment", { contactPhone: e.target.value })}
                    className={inputClass()}
                  />
                </Field>
                <Field label={t("applicationForm.contactEmail")}>
                  <input
                    value={form.employment?.contactEmail ?? ""}
                    onChange={(e) => patch("employment", { contactEmail: e.target.value })}
                    className={inputClass()}
                  />
                </Field>
              </div>
              <div className="mt-3">
                <YesNo
                  label={t("applicationForm.permanentEmployment")}
                  value={form.employment?.permanent}
                  onChange={(value) => patch("employment", { permanent: value })}
                />
              </div>
            </div>

            <div>
              <h3 className="mb-4 text-[11px] font-extrabold uppercase tracking-[0.07em] text-muted">{t("applicationForm.checksAndDocuments")}</h3>
              <YesNo
                label={t("applicationForm.debtCollectionProceedings")}
                value={form.checks?.debtCollectionProceedings}
                onChange={(value) => patch("checks", { debtCollectionProceedings: value })}
              />
              <div className="mt-4">{documentsBlock}</div>
            </div>

            <div>
              <h3 className="mb-4 text-[11px] font-extrabold uppercase tracking-[0.07em] text-muted">{t("applicationForm.householdAndTenancy")}</h3>
              <div className="grid gap-3 sm:grid-cols-3">
                <Field label={t("applicationForm.adults")}>
                  <input
                    type="number"
                    min="0"
                    value={form.household?.adults ?? ""}
                    onChange={(e) => patch("household", { adults: Number(e.target.value) })}
                    className={inputClass()}
                  />
                </Field>
                <Field label={t("applicationForm.children")}>
                  <input
                    type="number"
                    min="0"
                    value={form.household?.children ?? ""}
                    onChange={(e) => patch("household", { children: Number(e.target.value) })}
                    className={inputClass()}
                  />
                </Field>
                <Field label={t("applicationForm.desiredMoveInDate")}>
                  <input
                    type="date"
                    value={form.household?.desiredMoveInDate ?? ""}
                    onChange={(e) => patch("household", { desiredMoveInDate: e.target.value })}
                    className={inputClass()}
                  />
                </Field>
              </div>
              <div className="mt-3 grid gap-3 sm:grid-cols-3">
                <YesNo label={t("applicationForm.anyPets")} value={form.household?.pets} onChange={(v) => patch("household", { pets: v })} />
                <YesNo
                  label={t("applicationForm.anySubtenants")}
                  value={form.household?.subtenants}
                  onChange={(v) => patch("household", { subtenants: v })}
                />
                <YesNo
                  label={t("applicationForm.playsInstrument")}
                  value={form.household?.instrument}
                  onChange={(v) => patch("household", { instrument: v })}
                />
                <YesNo
                  label={t("applicationForm.familyApartment")}
                  value={form.household?.familyApartment}
                  onChange={(v) => patch("household", { familyApartment: v })}
                />
                <YesNo
                  label={t("applicationForm.parkingInterested")}
                  value={form.household?.parkingInterested}
                  onChange={(v) => patch("household", { parkingInterested: v })}
                />
                <YesNo
                  label={t("applicationForm.evChargingInterested")}
                  value={form.household?.evChargingInterested}
                  onChange={(v) => patch("household", { evChargingInterested: v })}
                />
              </div>
              <div className="mt-3 grid gap-3 sm:grid-cols-3">
                <Field label={t("applicationForm.vehiclePlate")}>
                  <input
                    value={form.household?.vehiclePlate ?? ""}
                    onChange={(e) => patch("household", { vehiclePlate: e.target.value })}
                    className={inputClass()}
                  />
                </Field>
                <Field label={t("applicationForm.depositType")}>
                  <input
                    value={form.household?.depositType ?? ""}
                    onChange={(e) => patch("household", { depositType: e.target.value })}
                    className={inputClass()}
                  />
                </Field>
              </div>
              <div className="mt-3">
                <YesNo
                  label={t("applicationForm.tenancyTerminated")}
                  value={form.household?.tenancyTerminated}
                  onChange={(v) => patch("household", { tenancyTerminated: v })}
                />
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <Field label={t("applicationForm.reasonForMoving")}>
                <input
                  value={form.reasonForMoving ?? ""}
                  onChange={(e) => setForm((prev) => ({ ...prev, reasonForMoving: e.target.value }))}
                  className={inputClass()}
                />
              </Field>
              <Field label={t("applicationForm.remarks")}>
                <input
                  value={form.remarks ?? ""}
                  onChange={(e) => setForm((prev) => ({ ...prev, remarks: e.target.value }))}
                  className={inputClass()}
                />
              </Field>
            </div>
          </div>
        ) : (
          <div className="space-y-6">
            <div className="rounded-[20px] bg-white p-5">
              <p className="text-sm font-medium text-ink">{t("applicationForm.sameAsApartmentTitle")}</p>
              <p className="text-xs text-muted">{t("applicationForm.sameAsApartmentBody")}</p>
              <dl className="mt-2 grid gap-2 text-xs sm:grid-cols-3">
                <div>
                  <dt className="text-muted">{t("field.firstName")} / {t("field.lastName")}</dt>
                  <dd className="font-medium text-ink">{firstName} {lastName}</dd>
                </div>
                <div>
                  <dt className="text-muted">{t("field.phone")}</dt>
                  <dd className="font-medium text-ink">{phone || "-"}</dd>
                </div>
                <div>
                  <dt className="text-muted">{t("property.city")}</dt>
                  <dd className="font-medium text-ink">{form.currentAddress?.city || "-"}</dd>
                </div>
              </dl>
            </div>

            <div>
              <h3 className="mb-4 text-[11px] font-extrabold uppercase tracking-[0.07em] text-muted">{t("applicationForm.yourStay")}</h3>
              <div className="grid gap-3 sm:grid-cols-3">
                <Field label={t("applicationForm.desiredMoveIn")}>
                  <input
                    type="date"
                    value={form.sharedFlat?.desiredMoveIn ?? ""}
                    onChange={(e) => patch("sharedFlat", { desiredMoveIn: e.target.value })}
                    className={inputClass()}
                  />
                </Field>
                <Field label={t("applicationForm.lengthOfStay")}>
                  <select
                    value={form.sharedFlat?.lengthOfStay ?? "open-ended"}
                    onChange={(e) => patch("sharedFlat", { lengthOfStay: e.target.value })}
                    className={inputClass()}
                  >
                    <option value="open-ended">{t("applicationForm.openEnded")}</option>
                    <option value="fixed-term">{t("applicationForm.fixedTerm")}</option>
                  </select>
                </Field>
                <Field label={t("applicationForm.until")}>
                  <input
                    type="date"
                    value={form.sharedFlat?.until ?? ""}
                    onChange={(e) => patch("sharedFlat", { until: e.target.value })}
                    className={inputClass()}
                  />
                </Field>
              </div>
            </div>

            <div>
              <h3 className="mb-4 text-[11px] font-extrabold uppercase tracking-[0.07em] text-muted">{t("applicationForm.documentsAndEmployment")}</h3>
              {documentsBlock}
              <label className="mt-3 flex items-start gap-2 text-sm text-ink">
                <input
                  type="checkbox"
                  checked={!!form.sharedFlat?.includeEmployerAndSalary}
                  onChange={(e) => patch("sharedFlat", { includeEmployerAndSalary: e.target.checked })}
                  className="mt-0.5 accent-accent"
                />
                <span>
                  {t("applicationForm.includeEmployerAndSalary")}
                  <span className="mt-0.5 block text-xs text-muted">{t("applicationForm.includeEmployerAndSalaryHelp")}</span>
                </span>
              </label>
            </div>
          </div>
        )}

        <div className="mt-6 flex items-center gap-3">
          <button
            type="submit"
            disabled={saving}
            className="rounded-full bg-brand px-6 py-3 text-sm font-bold text-white transition hover:bg-brand-hover disabled:cursor-not-allowed disabled:opacity-60"
          >
            {saving ? t("common.saving") : t("common.save")}
          </button>
          {saved && <span className="text-sm text-good">{t("common.saved")}</span>}
        </div>
      </div>
    </form>
  );
}
