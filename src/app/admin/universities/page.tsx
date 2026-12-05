import { Suspense } from "react";

import { requireAdmin } from "@/features/auth/require-admin";
import { listSchools } from "@/features/universities/data";
import { UniversitiesAdmin } from "@/features/universities/universities-admin";

export const instant = false;

export default function AdminUniversitiesPage() {
  return (
    <Suspense fallback={<p>Loading universities…</p>}>
      <AdminUniversitiesContent />
    </Suspense>
  );
}

async function AdminUniversitiesContent() {
  await requireAdmin();
  const schools = await listSchools();
  return <UniversitiesAdmin schools={schools} />;
}
