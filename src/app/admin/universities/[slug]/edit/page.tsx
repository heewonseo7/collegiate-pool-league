import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { requireAdmin } from "@/features/auth/require-admin";
import {
  archiveUniversityAction,
  restoreUniversityAction,
  updateUniversityAction,
} from "@/features/universities/actions";
import { getSchoolBySlug } from "@/features/universities/data";
import { UniversityForm } from "@/features/universities/university-form";

type EditUniversityPageProps = {
  params: Promise<{ slug: string }>;
};

export default function EditUniversityPage({
  params,
}: EditUniversityPageProps) {
  return (
    <Suspense fallback={<p>Loading…</p>}>
      <EditUniversityContent params={params} />
    </Suspense>
  );
}

async function EditUniversityContent({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  await requireAdmin();
  const { slug } = await params;
  const school = await getSchoolBySlug(slug);

  if (!school) {
    notFound();
  }

  const updateAction = updateUniversityAction.bind(null, school.id);
  const archived = school.archived_at !== null;

  return (
    <main>
      <h1>Edit university</h1>
      <p>
        <Link href="/admin/universities">Back to list</Link>
        {" · "}
        <Link href={`/schools/${school.slug}`}>View public page</Link>
      </p>
      {archived ? <p>This university is archived.</p> : null}

      <UniversityForm
        action={updateAction}
        initial={{
          name: school.name,
          short_name: school.short_name,
          slug: school.slug,
        }}
        submitLabel="Save changes"
      />

      {archived ? (
        <form action={restoreUniversityAction}>
          <input type="hidden" name="id" value={school.id} />
          <input type="hidden" name="slug" value={school.slug} />
          <button type="submit">Restore</button>
        </form>
      ) : (
        <form action={archiveUniversityAction}>
          <input type="hidden" name="id" value={school.id} />
          <input type="hidden" name="slug" value={school.slug} />
          <button type="submit">Archive</button>
        </form>
      )}
    </main>
  );
}
