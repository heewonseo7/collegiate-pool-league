import { createClient } from "@/lib/supabase/server";
import type { Database } from "@/types/database";

import type { SchoolFields } from "./schemas";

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
  const { data, error } = await supabase
    .from("schools")
    .insert({
      name: fields.name,
      short_name: fields.short_name,
      slug: fields.slug,
    })
    .select("*")
    .single();

  if (error) {
    if (isUniqueViolation(error)) {
      return { ok: false, error: "That slug is already in use" };
    }
    return { ok: false, error: error.message };
  }

  return { ok: true, school: data };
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
      slug: fields.slug,
    })
    .eq("id", id)
    .select("*")
    .maybeSingle();

  if (error) {
    if (isUniqueViolation(error)) {
      return { ok: false, error: "That slug is already in use" };
    }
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
