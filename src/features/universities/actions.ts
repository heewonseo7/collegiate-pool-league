"use server";

import { redirect } from "next/navigation";

import { requireAdmin } from "@/features/auth/require-admin";

import {
  archiveSchool,
  createSchool,
  restoreSchool,
  updateSchool,
} from "./data";
import { parseSchoolForm } from "./schemas";

export type SchoolActionState = {
  error?: string;
};

export async function createUniversityAction(
  _prev: SchoolActionState,
  formData: FormData,
): Promise<SchoolActionState> {
  await requireAdmin();

  const parsed = parseSchoolForm(formData);
  if (!parsed.ok) {
    return { error: parsed.error };
  }

  const result = await createSchool(parsed.data);
  if (!result.ok) {
    return { error: result.error };
  }

  redirect(`/admin/universities/${result.school.slug}/edit`);
}

export async function updateUniversityAction(
  schoolId: string,
  _prev: SchoolActionState,
  formData: FormData,
): Promise<SchoolActionState> {
  await requireAdmin();

  const parsed = parseSchoolForm(formData);
  if (!parsed.ok) {
    return { error: parsed.error };
  }

  const result = await updateSchool(schoolId, parsed.data);
  if (!result.ok) {
    return { error: result.error };
  }

  redirect(`/admin/universities/${result.school.slug}/edit`);
}

export async function archiveUniversityAction(formData: FormData) {
  await requireAdmin();

  const id = String(formData.get("id") ?? "");
  if (!id) {
    redirect("/admin/universities");
  }

  const result = await archiveSchool(id);
  if (!result.ok) {
    redirect("/admin/universities?error=archive");
  }

  const slug = String(formData.get("slug") ?? "");
  redirect(slug ? `/admin/universities/${slug}/edit` : "/admin/universities");
}

export async function restoreUniversityAction(formData: FormData) {
  await requireAdmin();

  const id = String(formData.get("id") ?? "");
  if (!id) {
    redirect("/admin/universities");
  }

  const result = await restoreSchool(id);
  if (!result.ok) {
    redirect("/admin/universities?error=restore");
  }

  const slug = String(formData.get("slug") ?? "");
  redirect(slug ? `/admin/universities/${slug}/edit` : "/admin/universities");
}
