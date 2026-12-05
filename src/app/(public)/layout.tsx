import type { ReactNode } from "react";

import { PublicNavbar } from "@/features/navigation/public-navbar";

export default function PublicLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <PublicNavbar />
      {children}
    </>
  );
}
