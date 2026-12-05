"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";

import { getSafeNextPath } from "@/features/auth/safe-next-path";
import { createClient } from "@/lib/supabase/server";

export async function signInWithGoogle(formData: FormData) {
  const origin = (await headers()).get("origin");
  if (!origin) {
    redirect("/auth/error");
  }

  const next = getSafeNextPath(formData.get("next"));
  const supabase = await createClient();
  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: "google",
    options: {
      redirectTo: `${origin}/auth/callback?next=${encodeURIComponent(next)}`,
    },
  });

  if (error || !data.url) {
    redirect("/auth/error");
  }

  redirect(data.url);
}

export async function signOut() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/");
}
