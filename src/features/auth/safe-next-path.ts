/**
 * Only same-app relative paths are allowed after OAuth.
 * Rejects protocol-relative URLs like `//evil.example`.
 */
export function getSafeNextPath(
  value: unknown,
  fallback: string = "/",
): string {
  if (typeof value !== "string") {
    return fallback;
  }

  if (!value.startsWith("/") || value.startsWith("//")) {
    return fallback;
  }

  return value;
}
