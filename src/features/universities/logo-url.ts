import { getPublicEnv } from "@/lib/env";

export function schoolLogoPublicUrl(logoPath: string | null): string | null {
  if (!logoPath) return null;
  const { NEXT_PUBLIC_SUPABASE_URL } = getPublicEnv();
  return `${NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/school-logos/${logoPath}`;
}
