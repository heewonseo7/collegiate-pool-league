import { Suspense } from "react";

import { getSafeNextPath } from "@/features/auth/safe-next-path";
import { signInWithGoogle } from "@/features/auth/actions";

type LoginPageProps = {
  searchParams: Promise<{ next?: string | string[] }>;
};

export default function LoginPage({ searchParams }: LoginPageProps) {
  return (
    <main>
      <h1>Staff sign in</h1>
      <p>Sign in with your Google account to manage the league.</p>
      <Suspense fallback={<p>Loading…</p>}>
        <LoginForm searchParams={searchParams} />
      </Suspense>
    </main>
  );
}

async function LoginForm({
  searchParams,
}: {
  searchParams: Promise<{ next?: string | string[] }>;
}) {
  const params = await searchParams;
  const rawNext = Array.isArray(params.next) ? params.next[0] : params.next;
  const next = getSafeNextPath(rawNext, "/admin");

  return (
    <form action={signInWithGoogle}>
      <input type="hidden" name="next" value={next} />
      <button type="submit">Sign in with Google</button>
    </form>
  );
}
