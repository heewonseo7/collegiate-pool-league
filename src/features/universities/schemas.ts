import { z } from "zod";

const nonBlankMax = (max: number) =>
  z
    .string()
    .trim()
    .min(1, "Required")
    .max(max)
    .refine((value) => /\S/.test(value), "Cannot be blank");

export const schoolFieldsSchema = z.object({
  name: nonBlankMax(120),
  short_name: nonBlankMax(30),
});

export type SchoolFields = z.infer<typeof schoolFieldsSchema>;

export const schoolSlugSchema = z
  .string()
  .trim()
  .min(1)
  .max(80)
  .regex(/^[a-z0-9]+(-[a-z0-9]+)*$/);

export function suggestSlug(name: string): string {
  const slug = name
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
  return slug.length > 0 ? slug : "school";
}

export function uniqueSlugCandidate(base: string, attempt: number): string {
  const normalized = schoolSlugSchema.safeParse(base);
  const root = normalized.success ? normalized.data : "school";
  if (attempt <= 0) {
    return root.slice(0, 80);
  }
  const suffix = `-${attempt}`;
  return `${root.slice(0, Math.max(1, 80 - suffix.length))}${suffix}`;
}

export const LOGO_MAX_BYTES = 2 * 1024 * 1024;
export const LOGO_MIME_TYPES = [
  "image/png",
  "image/jpeg",
  "image/webp",
] as const;

export type LogoMimeType = (typeof LOGO_MIME_TYPES)[number];

export function logoExtension(mime: LogoMimeType): string {
  if (mime === "image/png") return "png";
  if (mime === "image/webp") return "webp";
  return "jpg";
}

export function validateLogoFile(
  file: File,
): { ok: true; mime: LogoMimeType } | { ok: false; error: string } {
  if (!LOGO_MIME_TYPES.includes(file.type as LogoMimeType)) {
    return { ok: false, error: "Logo must be PNG, JPEG, or WebP" };
  }
  if (file.size > LOGO_MAX_BYTES) {
    return { ok: false, error: "Logo must be 2 MB or smaller" };
  }
  return { ok: true, mime: file.type as LogoMimeType };
}
