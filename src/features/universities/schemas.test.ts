import { describe, expect, it } from "vitest";

import {
  schoolFieldsSchema,
  suggestSlug,
  uniqueSlugCandidate,
  validateLogoFile,
} from "./schemas";

describe("schoolFieldsSchema", () => {
  it("accepts valid name fields", () => {
    expect(
      schoolFieldsSchema.parse({
        name: "Stanford University",
        short_name: "Stanford",
      }),
    ).toEqual({
      name: "Stanford University",
      short_name: "Stanford",
    });
  });

  it("rejects blank names", () => {
    expect(
      schoolFieldsSchema.safeParse({ name: "   ", short_name: "SU" }).success,
    ).toBe(false);
  });
});

describe("suggestSlug", () => {
  it("builds a URL-safe slug", () => {
    expect(suggestSlug("Ohio State University")).toBe("ohio-state-university");
  });

  it("falls back when empty", () => {
    expect(suggestSlug("???")).toBe("school");
  });
});

describe("uniqueSlugCandidate", () => {
  it("returns the base then numbered suffixes", () => {
    expect(uniqueSlugCandidate("stanford", 0)).toBe("stanford");
    expect(uniqueSlugCandidate("stanford", 2)).toBe("stanford-2");
  });
});

describe("validateLogoFile", () => {
  it("accepts a small PNG", () => {
    const file = new File([new Uint8Array([1, 2, 3])], "logo.png", {
      type: "image/png",
    });
    expect(validateLogoFile(file)).toEqual({ ok: true, mime: "image/png" });
  });

  it("rejects non-image types", () => {
    const file = new File(["x"], "logo.gif", { type: "image/gif" });
    expect(validateLogoFile(file).ok).toBe(false);
  });

  it("rejects oversized files", () => {
    const file = new File([new Uint8Array(2 * 1024 * 1024 + 1)], "big.png", {
      type: "image/png",
    });
    expect(validateLogoFile(file).ok).toBe(false);
  });
});
