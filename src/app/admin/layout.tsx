import { Suspense, type ReactNode } from "react";

import { AdminChrome } from "@/features/auth/admin-chrome";
import { requireAdmin } from "@/features/auth/require-admin";

// Auth-gated admin shell is not expected to navigate instantly.
export const instant = false;

export default function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <Suspense fallback={<p className="p-6">Checking access…</p>}>
      <AdminShell>{children}</AdminShell>
    </Suspense>
  );
}

async function AdminShell({ children }: { children: ReactNode }) {
  await requireAdmin();
  return (
    <AdminChrome>
      <Suspense fallback={<p>Loading…</p>}>{children}</Suspense>
    </AdminChrome>
  );
}
