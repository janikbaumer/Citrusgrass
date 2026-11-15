import { describe, expect, it } from "vitest";
import {
  APPLICATION_REQUIREMENTS,
  getMissingApplicationRequirements,
  getMissingRequirementLabelKeys,
} from "./applicationRequirements";
import type { UserProfile } from "./types";

function tenant(overrides: Partial<UserProfile> = {}): UserProfile {
  return {
    firstName: "Nora",
    lastName: "Keller",
    email: "nora@example.com",
    role: "tenant",
    createdAt: Date.now(),
    phone: "+41 79 000 00 00",
    salaryRange: "CHF 80k-100k",
    hasDebtRegisterDocument: true,
    hasIdDocument: true,
    hasSalaryStatement: true,
    ...overrides,
  };
}

describe("getMissingApplicationRequirements", () => {
  it("returns nothing when every required field is filled", () => {
    expect(getMissingApplicationRequirements(tenant())).toEqual([]);
  });

  it("returns exactly the required fields that are missing", () => {
    const missing = getMissingApplicationRequirements(
      tenant({ phone: undefined, hasIdDocument: false })
    );
    expect(new Set(missing)).toEqual(new Set(["phone", "hasIdDocument"]));
  });

  it("never flags a field the config marks as not required, even when empty", () => {
    // about/jobTitle/photoURL are all `false` in APPLICATION_REQUIREMENTS -
    // this is the whole point of the config file being the source of truth.
    expect(APPLICATION_REQUIREMENTS.about).toBe(false);
    expect(APPLICATION_REQUIREMENTS.jobTitle).toBe(false);
    expect(APPLICATION_REQUIREMENTS.photoURL).toBe(false);

    const missing = getMissingApplicationRequirements(
      tenant({ about: undefined, jobTitle: undefined, photoURL: undefined })
    );
    expect(missing).not.toContain("about");
    expect(missing).not.toContain("jobTitle");
    expect(missing).not.toContain("photoURL");
  });
});

describe("getMissingRequirementLabelKeys", () => {
  it("maps each missing field to its translation key", () => {
    const keys = getMissingRequirementLabelKeys(["phone", "hasIdDocument"]);
    expect(keys).toEqual(["field.phone", "tenantProfile.idDocumentLabel"]);
  });

  it("skips fields with no mapped label key instead of returning undefined entries", () => {
    const keys = getMissingRequirementLabelKeys(["notARealField" as never]);
    expect(keys).toEqual([]);
  });
});
