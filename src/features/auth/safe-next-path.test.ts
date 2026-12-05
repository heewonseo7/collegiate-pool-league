import { describe, expect, it } from "vitest";

import { getSafeNextPath } from "./safe-next-path";

describe("getSafeNextPath", () => {
  it("keeps a relative app path", () => {
    expect(getSafeNextPath("/admin")).toBe("/admin");
  });

  it("falls back for missing values", () => {
    expect(getSafeNextPath(null)).toBe("/");
    expect(getSafeNextPath(undefined)).toBe("/");
  });

  it("rejects absolute URLs", () => {
    expect(getSafeNextPath("https://evil.example")).toBe("/");
  });

  it("rejects protocol-relative URLs", () => {
    expect(getSafeNextPath("//evil.example")).toBe("/");
  });

  it("uses a custom fallback", () => {
    expect(getSafeNextPath("nope", "/login")).toBe("/login");
  });
});
