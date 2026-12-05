import { describe, expect, it } from "vitest";

import { resolveAdminAccess } from "./admin-access";

describe("resolveAdminAccess", () => {
  it("sends signed-out users to login", () => {
    expect(resolveAdminAccess({ userId: undefined, isAdmin: false })).toBe(
      "login",
    );
  });

  it("sends signed-in non-admins to unauthorized", () => {
    expect(resolveAdminAccess({ userId: "user-1", isAdmin: false })).toBe(
      "unauthorized",
    );
  });

  it("allows admins", () => {
    expect(resolveAdminAccess({ userId: "user-1", isAdmin: true })).toBe("ok");
  });
});
