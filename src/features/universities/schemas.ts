import { z } from "zod";

const nonBlankMax = (max: number) =>
  z
    .string()
    .trim()
    .min(1, "Required")
    .max(max)
    .refine((value) => /\S/.test(value), "Cannot be blank");

export const schoolSlugSchema = z
  .string()
  .trim()
  .min(1, "Required")
  .max(80)
  .regex(
    /^[a-z0-9]+(-[a-z0-9]+)*$/,
    "Use lowercase letters, digits, and single hyphens",
  );

export const schoolFieldsSchema = z.object({
  name: nonBlankMax(120),
  short_name: nonBlankMax(30),
  slug: schoolSlugSchema,
});

export type SchoolFields = z.infer<typeof schoolFieldsSchema>;

export function suggestSlug(name: string): string {
  return name
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

export function parseSchoolForm(
  formData: FormData,
): { ok: true; data: SchoolFields } | { ok: false; error: string } {
  const parsed = schoolFieldsSchema.safeParse({
    name: formData.get("name"),
    short_name: formData.get("short_name"),
    slug: formData.get("slug"),
  });

  if (!parsed.success) {
    const first = parsed.error.issues[0];
    return {
      ok: false,
      error: first?.message ?? "Invalid university details",
    };
  }

  return { ok: true, data: parsed.data };
}
