import Link from "next/link";

import { requireAdmin } from "@/features/auth/require-admin";
import { listSchools } from "@/features/universities/data";

export default async function AdminUniversitiesPage() {
  await requireAdmin();
  const schools = await listSchools();
  const active = schools.filter((school) => school.archived_at === null);
  const archived = schools.filter((school) => school.archived_at !== null);

  return (
    <main>
      <h1>Universities</h1>
      <p>
        <Link href="/admin/universities/new">Add university</Link>
        {" · "}
        <Link href="/admin">Back to admin</Link>
      </p>

      <h2>Active</h2>
      {active.length === 0 ? (
        <p>No active universities yet.</p>
      ) : (
        <ul>
          {active.map((school) => (
            <li key={school.id}>
              <Link href={`/admin/universities/${school.slug}/edit`}>
                {school.name}
              </Link>{" "}
              ({school.short_name})
            </li>
          ))}
        </ul>
      )}

      <h2>Archived</h2>
      {archived.length === 0 ? (
        <p>No archived universities.</p>
      ) : (
        <ul>
          {archived.map((school) => (
            <li key={school.id}>
              <Link href={`/admin/universities/${school.slug}/edit`}>
                {school.name}
              </Link>{" "}
              ({school.short_name})
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}
