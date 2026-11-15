import { describe, expect, it } from "vitest";
import { authErrorKey } from "./authErrors";

describe("authErrorKey", () => {
  it("maps every wrong-email/wrong-password variant to one generic message", () => {
    for (const code of [
      "auth/invalid-credential",
      "auth/wrong-password",
      "auth/user-not-found",
      "auth/invalid-login-credentials",
    ]) {
      expect(authErrorKey({ code })).toBe("authError.invalidCredential");
    }
  });

  it("maps sign-up errors", () => {
    expect(authErrorKey({ code: "auth/email-already-in-use" })).toBe("authError.emailInUse");
    expect(authErrorKey({ code: "auth/weak-password" })).toBe("authError.weakPassword");
  });

  it("falls back to the generic message for unknown or malformed errors", () => {
    expect(authErrorKey({ code: "auth/something-new" })).toBe("common.somethingWrong");
    expect(authErrorKey(new Error("boom"))).toBe("common.somethingWrong");
    expect(authErrorKey(null)).toBe("common.somethingWrong");
    expect(authErrorKey(undefined)).toBe("common.somethingWrong");
  });
});
