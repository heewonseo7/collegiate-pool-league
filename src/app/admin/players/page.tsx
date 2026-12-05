import { Suspense } from "react";

import { requireAdmin } from "@/features/auth/require-admin";
import { listPlayers } from "@/features/players/data";
import { PlayersAdmin } from "@/features/players/players-admin";
import { listSchools } from "@/features/universities/data";

export const instant = false;

export default function AdminPlayersPage() {
  return (
    <Suspense fallback={<p>Loading players…</p>}>
      <AdminPlayersContent />
    </Suspense>
  );
}

async function AdminPlayersContent() {
  await requireAdmin();
  const [players, schools] = await Promise.all([listPlayers(), listSchools()]);
  return <PlayersAdmin players={players} schools={schools} />;
}
