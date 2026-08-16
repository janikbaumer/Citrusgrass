import type { UserProfile } from "@/lib/types";
import type { TranslationKey } from "@/lib/i18n/en";

// Which UserProfile fields must be filled in before a tenant can submit
// the full application (the /apply/[propertyId] step). Toggle booleans
// here to change gating without touching component logic. Deliberately
// separate from getProfileCompletion()/TENANT_COMPLETION_FIELDS in
// types.ts, which is a general profile-completeness percentage meter, not
// an apply-eligibility gate - a field can matter for one and not the other.
export const APPLICATION_REQUIREMENTS: Partial<Record<keyof UserProfile, boolean>> = {
  phone: true,
  salaryRange: true,
  hasDebtRegisterDocument: true,
  hasIdDocument: true,
  hasSalaryStatement: true,
  about: false,
  jobTitle: false,
  photoURL: false,
};

const REQUIREMENT_LABEL_KEYS: Partial<Record<keyof UserProfile, TranslationKey>> = {
  phone: "field.phone",
  salaryRange: "tenantProfile.salaryRange",
  about: "tenantProfile.about",
  jobTitle: "tenantProfile.jobTitle",
  hasDebtRegisterDocument: "tenantProfile.debtRegisterLabel",
  hasIdDocument: "tenantProfile.idDocumentLabel",
  hasSalaryStatement: "tenantProfile.salaryStatementLabel",
  photoURL: "applyGate.photo",
};

export function getMissingApplicationRequirements(profile: UserProfile): (keyof UserProfile)[] {
  return (Object.keys(APPLICATION_REQUIREMENTS) as (keyof UserProfile)[]).filter(
    (field) => APPLICATION_REQUIREMENTS[field] && !profile[field]
  );
}

export function getMissingRequirementLabelKeys(missing: (keyof UserProfile)[]): TranslationKey[] {
  return missing
    .map((field) => REQUIREMENT_LABEL_KEYS[field])
    .filter((key): key is TranslationKey => key !== undefined);
}
