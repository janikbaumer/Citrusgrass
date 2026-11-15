import { describe, expect, it } from "vitest";
import { buildMinimalTenantSnapshot, buildTenantSnapshot } from "./application";

describe("buildTenantSnapshot", () => {
  const fullProfile = {
    firstName: "Nora",
    lastName: "Keller",
    email: "nora@example.com",
    phone: "+41 79 000 00 00",
    salaryRange: "CHF 80k-100k",
    about: "Tidy tenant, non-smoker.",
    jobTitle: "Product designer",
    hasDebtRegisterDocument: true,
    hasIdDocument: true,
    hasSalaryStatement: true,
  };

  it("includes every optional field when present", () => {
    expect(buildTenantSnapshot(fullProfile)).toEqual(fullProfile);
  });

  it("omits falsy optional fields entirely instead of writing false/empty-string", () => {
    const snapshot = buildTenantSnapshot({
      firstName: "Nora",
      lastName: "Keller",
      email: "nora@example.com",
      phone: "",
      salaryRange: undefined,
      about: undefined,
      jobTitle: undefined,
      hasDebtRegisterDocument: false,
      hasIdDocument: false,
      hasSalaryStatement: false,
    });

    expect(snapshot).toEqual({
      firstName: "Nora",
      lastName: "Keller",
      email: "nora@example.com",
    });
    expect(snapshot).not.toHaveProperty("hasDebtRegisterDocument");
    expect(snapshot).not.toHaveProperty("hasIdDocument");
    expect(snapshot).not.toHaveProperty("hasSalaryStatement");
  });
});

describe("buildMinimalTenantSnapshot", () => {
  it("returns only firstName/lastName/email, even when given a full profile", () => {
    const snapshot = buildMinimalTenantSnapshot({
      firstName: "Nora",
      lastName: "Keller",
      email: "nora@example.com",
      phone: "+41 79 000 00 00",
      salaryRange: "CHF 80k-100k",
      about: "Tidy tenant, non-smoker.",
      jobTitle: "Product designer",
      hasDebtRegisterDocument: true,
      hasIdDocument: true,
      hasSalaryStatement: true,
      // Extra fields a caller might accidentally spread in - buildMinimalTenantSnapshot
      // must not leak any of the profile's full data onto a viewing_requested
      // application, which is the entire point of having a separate builder.
    } as never);

    expect(Object.keys(snapshot).sort()).toEqual(["email", "firstName", "lastName"]);
    expect(snapshot).toEqual({
      firstName: "Nora",
      lastName: "Keller",
      email: "nora@example.com",
    });
  });
});
