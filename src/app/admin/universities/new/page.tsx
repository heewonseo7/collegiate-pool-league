import Link from "next/link";

import { requireAdmin } from "@/features/auth/require-admin";
import { createUniversityAction } from "@/features/universities/actions";
import { UniversityForm } from "@/features/universities/university-form";

export default async function NewUniversityPage() {
  await requireAdmin();

  return (
    <main>
      <h1>Add university</h1>
      <p>
        <Link href="/admin/universities">Back to list</Link>
      </p>
      <UniversityForm
        action={createUniversityAction}
        submitLabel="Create university"
        suggestSlugFromName
      />
    </main>
  );
}
