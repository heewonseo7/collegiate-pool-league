import { describe, expect, it } from "vitest";

import {
  playerFieldsSchema,
  suggestPlayerSlug,
  uniqueSlugCandidate,
} from "./schemas";

describe("playerFieldsSchema", () => {
  it("accepts valid fields", () => {
    expect(
      playerFieldsSchema.parse({
        first_name: "Ana",
        last_name: "Lee",
        school_id: "11111111-1111-4111-8111-111111111111",
      }),
    ).toMatchObject({ first_name: "Ana", last_name: "Lee" });
  });

  it("rejects blank names", () => {
    expect(
      playerFieldsSchema.safeParse({
        first_name: "  ",
        last_name: "Lee",
        school_id: "11111111-1111-4111-8111-111111111111",
      }).success,
    ).toBe(false);
  });
});

describe("suggestPlayerSlug", () => {
  it("builds a slug from names", () => {
    expect(suggestPlayerSlug("Ana", "Lee")).toBe("ana-lee");
  });
});

describe("uniqueSlugCandidate", () => {
  it("adds numeric suffixes", () => {
    expect(uniqueSlugCandidate("ana-lee", 0)).toBe("ana-lee");
    expect(uniqueSlugCandidate("ana-lee", 3)).toBe("ana-lee-3");
  });
});
