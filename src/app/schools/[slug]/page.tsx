import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { getSchoolBySlug } from "@/features/universities/data";

type SchoolProfilePageProps = {
  params: Promise<{ slug: string }>;
};

export default function SchoolProfilePage({ params }: SchoolProfilePageProps) {
  return (
    <Suspense fallback={<p>Loading…</p>}>
      <SchoolProfileContent params={params} />
    </Suspense>
  );
}

async function SchoolProfileContent({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const school = await getSchoolBySlug(slug);

  if (!school) {
    notFound();
  }

  return (
    <main>
      <h1>{school.name}</h1>
      <p>{school.short_name}</p>
      {school.archived_at ? <p>This university is archived.</p> : null}
      <p>
        <Link href="/">Home</Link>
      </p>
    </main>
  );
}
