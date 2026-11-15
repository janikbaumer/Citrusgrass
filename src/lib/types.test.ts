import { describe, expect, it } from "vitest";
import {
  displayName,
  formatPropertyAddress,
  formatPropertySummary,
  formatViewingSlotTime,
  getPipelineColumns,
  getPipelineStatusLabels,
  getProfileCompletion,
  getTenantStatusLabels,
  isUserRole,
  type UserProfile,
} from "./types";

function baseTenant(overrides: Partial<UserProfile> = {}): UserProfile {
  return {
    firstName: "Nora",
    lastName: "Keller",
    email: "nora@example.com",
    role: "tenant",
    createdAt: Date.now(),
    ...overrides,
  };
}

describe("isUserRole", () => {
  it("accepts landlord and tenant", () => {
    expect(isUserRole("landlord")).toBe(true);
    expect(isUserRole("tenant")).toBe(true);
  });

  it("rejects anything else, including null", () => {
    expect(isUserRole("admin")).toBe(false);
    expect(isUserRole(null)).toBe(false);
    expect(isUserRole("")).toBe(false);
  });
});

describe("displayName", () => {
  it("joins first and last name", () => {
    expect(displayName({ firstName: "Nora", lastName: "Keller", email: "n@e.com" })).toBe(
      "Nora Keller"
    );
  });

  it("falls back to email when both names are empty", () => {
    expect(displayName({ firstName: "", lastName: "", email: "n@e.com" })).toBe("n@e.com");
  });
});

describe("getProfileCompletion", () => {
  it("gives a non-zero baseline from mandatory signup fields alone", () => {
    const completion = getProfileCompletion(baseTenant());
    expect(completion).toBeGreaterThan(0);
    expect(completion).toBeLessThan(100);
  });

  it("reaches 100% once every tenant completion field is filled", () => {
    const completion = getProfileCompletion(
      baseTenant({
        photoURL: "https://example.com/p.jpg",
        jobTitle: "Designer",
        phone: "+41 79 000 00 00",
        salaryRange: "CHF 80k-100k",
        about: "Tidy tenant.",
        hasDebtRegisterDocument: true,
        hasIdDocument: true,
        hasSalaryStatement: true,
        hasEmploymentConfirmation: true,
        applicationForm: { updatedAt: Date.now() },
      })
    );
    expect(completion).toBe(100);
  });

  it("uses the landlord field list for a landlord profile", () => {
    const emptyLandlord = getProfileCompletion({
      firstName: "Sam",
      lastName: "Owner",
      email: "sam@example.com",
      role: "landlord",
      createdAt: Date.now(),
    });
    const fullLandlord = getProfileCompletion({
      firstName: "Sam",
      lastName: "Owner",
      email: "sam@example.com",
      role: "landlord",
      createdAt: Date.now(),
      photoURL: "https://example.com/p.jpg",
      phone: "+41 79 000 00 00",
      landlordType: "private",
    });
    expect(emptyLandlord).toBeGreaterThan(0);
    expect(fullLandlord).toBe(100);
  });
});

describe("formatPropertyAddress / formatPropertySummary", () => {
  it("formats the address as street, zip, city", () => {
    expect(
      formatPropertyAddress({ street: "Bahnhofstrasse 12", zipCode: "8001", city: "Zurich" })
    ).toBe("Bahnhofstrasse 12, 8001 Zurich");
  });

  it("formats the summary line", () => {
    expect(
      formatPropertySummary({
        rooms: 2.5,
        sizeSqm: 65,
        rent: 2450,
        additionalCosts: 150,
        availableFrom: "2026-10-01",
      })
    ).toBe("2.5 rooms · 65 m² · CHF 2450 + 150 NK/month · available 2026-10-01");
  });
});

describe("formatViewingSlotTime", () => {
  const slot = { startTime: Date.parse("2026-08-22T17:00:00Z"), endTime: Date.parse("2026-08-22T18:30:00Z") };

  it("formats in English", () => {
    expect(formatViewingSlotTime(slot, "en")).toBe("Sat, 22 Aug, 17:00–18:30");
  });

  it("formats in German", () => {
    expect(formatViewingSlotTime(slot, "de")).toBe("Sa., 22. Aug., 17:00–18:30");
  });
});

describe("getPipelineStatusLabels / getTenantStatusLabels", () => {
  const t = (key: string) => `[${key}]`;

  it("uses the same label for every status except application_received", () => {
    const landlord = getPipelineStatusLabels(t as never);
    const tenant = getTenantStatusLabels(t as never);

    expect(tenant.viewing_requested).toBe(landlord.viewing_requested);
    expect(tenant.under_review).toBe(landlord.under_review);
    expect(tenant.accepted).toBe(landlord.accepted);
    expect(tenant.declined).toBe(landlord.declined);

    // This is the exact regression CLAUDE.md documents happening once before:
    // a shared hardcoded label caused the tenant board to show landlord wording.
    expect(tenant.application_received).not.toBe(landlord.application_received);
    expect(landlord.application_received).toBe("[pipeline.applicationReceived]");
    expect(tenant.application_received).toBe("[pipeline.applicationSent]");
  });
});

describe("getPipelineColumns", () => {
  it("groups viewing_requested and application_received into their own columns", () => {
    const t = (key: string) => key;
    const columns = getPipelineColumns(getPipelineStatusLabels(t as never));

    expect(columns.map((c) => c.statuses)).toEqual([
      ["viewing_requested"],
      ["application_received"],
      ["under_review", "shortlisted"],
      ["invited"],
      ["accepted", "declined"],
    ]);
  });

  it("joins multi-status column titles with a slash", () => {
    const t = (key: string) => key;
    const columns = getPipelineColumns(getPipelineStatusLabels(t as never));
    const finalColumn = columns[columns.length - 1];
    expect(finalColumn.title).toBe("pipeline.accepted / pipeline.declined");
  });

  it("derives column titles from whichever label map is passed in", () => {
    const landlordColumns = getPipelineColumns(getPipelineStatusLabels((k: string) => k) as never);
    const tenantColumns = getPipelineColumns(getTenantStatusLabels((k: string) => k) as never);

    const landlordTitle = landlordColumns[1].title;
    const tenantTitle = tenantColumns[1].title;
    expect(landlordTitle).not.toBe(tenantTitle);
  });
});
