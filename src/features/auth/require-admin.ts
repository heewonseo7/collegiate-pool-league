import { redirect } from "next/navigation";

import { resolveAdminAccess } from "@/features/auth/admin-access";
import { createClient } from "@/lib/supabase/server";

export async function requireAdmin(): Promise<{ userId: string }> {
  const supabase = await createClient();
  const { data, error } = await supabase.auth.getClaims();
  const userId =
    typeof data?.claims?.sub === "string" ? data.claims.sub : undefined;

  if (error || !userId) {
    redirect("/login?next=/admin");
  }

  const { data: admin, error: adminError } = await supabase
    .from("admins")
    .select("user_id")
    .eq("user_id", userId)
    .maybeSingle();

  const access = resolveAdminAccess({
    userId,
    isAdmin: !adminError && admin !== null,
  });

  if (access === "login") {
    redirect("/login?next=/admin");
  }

  if (access === "unauthorized") {
    redirect("/unauthorized");
  }

  return { userId };
}
