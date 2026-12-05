import { z } from "zod";

const nonBlankMax = (max: number) =>
  z
    .string()
    .trim()
    .min(1, "Required")
    .max(max)
    .refine((value) => /\S/.test(value), "Cannot be blank");

export const playerFieldsSchema = z.object({
  first_name: nonBlankMax(60),
  last_name: nonBlankMax(60),
  school_id: z.string().uuid("Choose a university"),
});

export type PlayerFields = z.infer<typeof playerFieldsSchema>;

export const playerSlugSchema = z
  .string()
  .trim()
  .min(1)
  .max(80)
  .regex(/^[a-z0-9]+(-[a-z0-9]+)*$/);

export function suggestPlayerSlug(firstName: string, lastName: string): string {
  const slug = `${firstName} ${lastName}`
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
  return slug.length > 0 ? slug : "player";
}

export function uniqueSlugCandidate(base: string, attempt: number): string {
  const normalized = playerSlugSchema.safeParse(base);
  const root = normalized.success ? normalized.data : "player";
  if (attempt <= 0) {
    return root.slice(0, 80);
  }
  const suffix = `-${attempt}`;
  return `${root.slice(0, Math.max(1, 80 - suffix.length))}${suffix}`;
}

export function todayDateString(now = new Date()): string {
  return now.toISOString().slice(0, 10);
}
