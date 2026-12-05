import { describe, expect, it } from "vitest";

import {
  parseSchoolForm,
  schoolFieldsSchema,
  schoolSlugSchema,
  suggestSlug,
} from "./schemas";

describe("schoolSlugSchema", () => {
  it("accepts a valid slug", () => {
    expect(schoolSlugSchema.parse("stanford")).toBe("stanford");
    expect(schoolSlugSchema.parse("ohio-state")).toBe("ohio-state");
  });

  it("rejects uppercase and spaces", () => {
    expect(schoolSlugSchema.safeParse("Stanford").success).toBe(false);
    expect(schoolSlugSchema.safeParse("ohio state").success).toBe(false);
  });

  it("rejects leading, trailing, and doubled hyphens", () => {
    expect(schoolSlugSchema.safeParse("-stanford").success).toBe(false);
    expect(schoolSlugSchema.safeParse("stanford-").success).toBe(false);
    expect(schoolSlugSchema.safeParse("ohio--state").success).toBe(false);
  });
});

describe("schoolFieldsSchema", () => {
  const valid = {
    name: "Stanford University",
    short_name: "Stanford",
    slug: "stanford",
  };

  it("accepts valid fields", () => {
    expect(schoolFieldsSchema.parse(valid)).toEqual(valid);
  });

  it("rejects blank names", () => {
    expect(
      schoolFieldsSchema.safeParse({ ...valid, name: "   " }).success,
    ).toBe(false);
  });

  it("rejects oversized short names", () => {
    expect(
      schoolFieldsSchema.safeParse({
        ...valid,
        short_name: "x".repeat(31),
      }).success,
    ).toBe(false);
  });
});

describe("suggestSlug", () => {
  it("builds a URL-safe slug from a name", () => {
    expect(suggestSlug("Ohio State University")).toBe("ohio-state-university");
  });
});

describe("parseSchoolForm", () => {
  it("parses FormData fields", () => {
    const formData = new FormData();
    formData.set("name", "Stanford University");
    formData.set("short_name", "Stanford");
    formData.set("slug", "stanford");

    expect(parseSchoolForm(formData)).toEqual({
      ok: true,
      data: {
        name: "Stanford University",
        short_name: "Stanford",
        slug: "stanford",
      },
    });
  });

  it("returns an error for invalid slug", () => {
    const formData = new FormData();
    formData.set("name", "Stanford");
    formData.set("short_name", "SU");
    formData.set("slug", "Bad Slug");

    const result = parseSchoolForm(formData);
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.error.length).toBeGreaterThan(0);
    }
  });
});
