import { createClient } from "@/lib/supabase/server";
import type { Database } from "@/types/database";

import {
  logoExtension,
  suggestSlug,
  uniqueSlugCandidate,
  validateLogoFile,
  type LogoMimeType,
  type SchoolFields,
} from "./schemas";

export type School = Database["public"]["Tables"]["schools"]["Row"];

function isUniqueViolation(error: {
  code?: string;
  message?: string;
}): boolean {
  return (
    error.code === "23505" ||
    (error.message?.toLowerCase().includes("duplicate") ?? false) ||
    (error.message?.toLowerCase().includes("unique") ?? false)
  );
}

export async function listSchools(): Promise<School[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("schools")
    .select("*")
    .order("name", { ascending: true });

  if (error) {
    throw new Error(`Failed to list schools: ${error.message}`);
  }

  return data ?? [];
}

export async function getSchoolById(id: string): Promise<School | null> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("schools")
    .select("*")
    .eq("id", id)
    .maybeSingle();

  if (error) {
    throw new Error(`Failed to load school: ${error.message}`);
  }

  return data;
}

export async function getSchoolBySlug(slug: string): Promise<School | null> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("schools")
    .select("*")
    .eq("slug", slug)
    .maybeSingle();

  if (error) {
    throw new Error(`Failed to load school: ${error.message}`);
  }

  return data;
}

export async function createSchool(
  fields: SchoolFields,
): Promise<{ ok: true; school: School } | { ok: false; error: string }> {
  const supabase = await createClient();
  const base = suggestSlug(fields.name);

  for (let attempt = 0; attempt < 50; attempt += 1) {
    const slug = uniqueSlugCandidate(base, attempt);
    const { data, error } = await supabase
      .from("schools")
      .insert({
        name: fields.name,
        short_name: fields.short_name,
        slug,
      })
      .select("*")
      .single();

    if (!error && data) {
      return { ok: true, school: data };
    }
    if (!error || !isUniqueViolation(error)) {
      return {
        ok: false,
        error: error?.message ?? "Failed to create university",
      };
    }
  }

  return { ok: false, error: "Could not allocate a unique slug" };
}

export async function updateSchool(
  id: string,
  fields: SchoolFields,
): Promise<{ ok: true; school: School } | { ok: false; error: string }> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("schools")
    .update({
      name: fields.name,
      short_name: fields.short_name,
    })
    .eq("id", id)
    .select("*")
    .maybeSingle();

  if (error) {
    return { ok: false, error: error.message };
  }

  if (!data) {
    return { ok: false, error: "University not found or not updated" };
  }

  return { ok: true, school: data };
}

export async function archiveSchool(
  id: string,
): Promise<{ ok: true } | { ok: false; error: string }> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("schools")
    .update({ archived_at: new Date().toISOString() })
    .eq("id", id)
    .select("id")
    .maybeSingle();

  if (error) {
    return { ok: false, error: error.message };
  }
  if (!data) {
    return { ok: false, error: "University not found or not updated" };
  }
  return { ok: true };
}

export async function restoreSchool(
  id: string,
): Promise<{ ok: true } | { ok: false; error: string }> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("schools")
    .update({ archived_at: null })
    .eq("id", id)
    .select("id")
    .maybeSingle();

  if (error) {
    return { ok: false, error: error.message };
  }
  if (!data) {
    return { ok: false, error: "University not found or not updated" };
  }
  return { ok: true };
}

async function uploadLogoObject(
  schoolId: string,
  bytes: ArrayBuffer,
  mime: LogoMimeType,
): Promise<{ ok: true; path: string } | { ok: false; error: string }> {
  const supabase = await createClient();
  const path = `${schoolId}/${crypto.randomUUID()}.${logoExtension(mime)}`;
  const { error } = await supabase.storage
    .from("school-logos")
    .upload(path, bytes, { contentType: mime, upsert: false });

  if (error) {
    return { ok: false, error: error.message };
  }
  return { ok: true, path };
}

async function deleteLogoObject(path: string): Promise<void> {
  const supabase = await createClient();
  await supabase.storage.from("school-logos").remove([path]);
}

export async function setSchoolLogo(
  schoolId: string,
  file: File,
): Promise<{ ok: true; school: School } | { ok: false; error: string }> {
  const validated = validateLogoFile(file);
  if (!validated.ok) {
    return validated;
  }

  const school = await getSchoolById(schoolId);
  if (!school) {
    return { ok: false, error: "University not found" };
  }

  const bytes = await file.arrayBuffer();
  const uploaded = await uploadLogoObject(schoolId, bytes, validated.mime);
  if (!uploaded.ok) {
    return uploaded;
  }

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("schools")
    .update({ logo_path: uploaded.path })
    .eq("id", schoolId)
    .select("*")
    .maybeSingle();

  if (error || !data) {
    await deleteLogoObject(uploaded.path);
    return { ok: false, error: error?.message ?? "Failed to save logo path" };
  }

  if (school.logo_path && school.logo_path !== uploaded.path) {
    await deleteLogoObject(school.logo_path);
  }

  return { ok: true, school: data };
}

export async function removeSchoolLogo(
  schoolId: string,
): Promise<{ ok: true; school: School } | { ok: false; error: string }> {
  const school = await getSchoolById(schoolId);
  if (!school) {
    return { ok: false, error: "University not found" };
  }

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("schools")
    .update({ logo_path: null })
    .eq("id", schoolId)
    .select("*")
    .maybeSingle();

  if (error || !data) {
    return { ok: false, error: error?.message ?? "Failed to clear logo" };
  }

  if (school.logo_path) {
    await deleteLogoObject(school.logo_path);
  }

  return { ok: true, school: data };
}
