import { describe, expect, it } from "vitest";
import { isSafeRedirect } from "./safeRedirect";

describe("isSafeRedirect", () => {
  it("accepts a plain in-app path", () => {
    expect(isSafeRedirect("/apply/abc123")).toBe(true);
  });

  it("rejects null and empty string", () => {
    expect(isSafeRedirect(null)).toBe(false);
    expect(isSafeRedirect("")).toBe(false);
  });

  it("rejects protocol-relative URLs (open-redirect via //evil.com)", () => {
    expect(isSafeRedirect("//evil.com")).toBe(false);
  });

  it("rejects absolute URLs to another host", () => {
    expect(isSafeRedirect("http://evil.com")).toBe(false);
    expect(isSafeRedirect("https://evil.com/apply/abc")).toBe(false);
  });

  it("rejects a path that doesn't start with a slash", () => {
    expect(isSafeRedirect("apply/abc123")).toBe(false);
  });
});
