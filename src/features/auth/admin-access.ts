export type AdminAccess = "login" | "unauthorized" | "ok";

export function resolveAdminAccess(input: {
  userId: string | undefined;
  isAdmin: boolean;
}): AdminAccess {
  if (!input.userId) {
    return "login";
  }

  if (!input.isAdmin) {
    return "unauthorized";
  }

  return "ok";
}
