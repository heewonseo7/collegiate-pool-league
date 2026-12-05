import { Suspense, type ReactNode } from "react";

import { signOut } from "@/features/auth/actions";
import { requireAdmin } from "@/features/auth/require-admin";

export default function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <Suspense fallback={<p>Checking access…</p>}>
      <AdminShell>{children}</AdminShell>
    </Suspense>
  );
}

async function AdminShell({ children }: { children: ReactNode }) {
  await requireAdmin();

  return (
    <div>
      <header>
        <p>Admin</p>
        <form action={signOut}>
          <button type="submit">Sign out</button>
        </form>
      </header>
      {children}
    </div>
  );
}
