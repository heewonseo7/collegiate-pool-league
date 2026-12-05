"use server";

import { revalidatePath } from "next/cache";

import { requireAdmin } from "@/features/auth/require-admin";

import {
  archiveSchool,
  createSchool,
  removeSchoolLogo,
  restoreSchool,
  setSchoolLogo,
  updateSchool,
} from "./data";
import { schoolFieldsSchema } from "./schemas";

export type ActionResult = { ok: true } | { ok: false; error: string };

function parseFields(input: unknown) {
  return schoolFieldsSchema.safeParse(input);
}

export async function createUniversityAction(
  input: unknown,
): Promise<ActionResult & { schoolId?: string }> {
  await requireAdmin();
  const parsed = parseFields(input);
  if (!parsed.success) {
    return {
      ok: false,
      error: parsed.error.issues[0]?.message ?? "Invalid university details",
    };
  }

  const result = await createSchool(parsed.data);
  if (!result.ok) {
    return result;
  }

  revalidatePath("/admin/universities");
  return { ok: true, schoolId: result.school.id };
}

export async function updateUniversityAction(
  schoolId: string,
  input: unknown,
): Promise<ActionResult> {
  await requireAdmin();
  const parsed = parseFields(input);
  if (!parsed.success) {
    return {
      ok: false,
      error: parsed.error.issues[0]?.message ?? "Invalid university details",
    };
  }

  const result = await updateSchool(schoolId, parsed.data);
  if (!result.ok) {
    return result;
  }

  revalidatePath("/admin/universities");
  return { ok: true };
}

export async function archiveUniversityAction(
  schoolId: string,
): Promise<ActionResult> {
  await requireAdmin();
  const result = await archiveSchool(schoolId);
  if (!result.ok) {
    return result;
  }
  revalidatePath("/admin/universities");
  return { ok: true };
}

export async function restoreUniversityAction(
  schoolId: string,
): Promise<ActionResult> {
  await requireAdmin();
  const result = await restoreSchool(schoolId);
  if (!result.ok) {
    return result;
  }
  revalidatePath("/admin/universities");
  return { ok: true };
}

export async function uploadUniversityLogoAction(
  schoolId: string,
  formData: FormData,
): Promise<ActionResult> {
  await requireAdmin();
  const file = formData.get("logo");
  if (!(file instanceof File) || file.size === 0) {
    return { ok: false, error: "Choose a logo file" };
  }

  const result = await setSchoolLogo(schoolId, file);
  if (!result.ok) {
    return result;
  }

  revalidatePath("/admin/universities");
  return { ok: true };
}

export async function removeUniversityLogoAction(
  schoolId: string,
): Promise<ActionResult> {
  await requireAdmin();
  const result = await removeSchoolLogo(schoolId);
  if (!result.ok) {
    return result;
  }
  revalidatePath("/admin/universities");
  return { ok: true };
}
