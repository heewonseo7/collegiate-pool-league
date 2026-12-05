import { describe, expect, it } from "vitest";
import { ZodError } from "zod";

import { getPublicEnv } from "./env";

const validEnv = {
  NEXT_PUBLIC_SUPABASE_URL: "https://example.supabase.co",
  NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: "sb_publishable_test",
};

describe("getPublicEnv", () => {
  it("returns the public Supabase values when they are valid", () => {
    expect(getPublicEnv(validEnv)).toEqual(validEnv);
  });

  it("rejects a missing URL", () => {
    expect(() =>
      getPublicEnv({
        NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY:
          validEnv.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
      }),
    ).toThrow(ZodError);
  });

  it("rejects an invalid URL", () => {
    expect(() =>
      getPublicEnv({
        ...validEnv,
        NEXT_PUBLIC_SUPABASE_URL: "not-a-url",
      }),
    ).toThrow(ZodError);
  });

  it("rejects a blank publishable key", () => {
    expect(() =>
      getPublicEnv({
        ...validEnv,
        NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: "",
      }),
    ).toThrow(ZodError);
  });
});
