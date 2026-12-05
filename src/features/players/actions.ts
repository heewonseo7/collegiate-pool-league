"use server";

import { revalidatePath } from "next/cache";

import { requireAdmin } from "@/features/auth/require-admin";

import {
  archivePlayer,
  createPlayer,
  restorePlayer,
  updatePlayer,
} from "./data";
import { playerFieldsSchema } from "./schemas";

export type ActionResult = { ok: true } | { ok: false; error: string };

export async function createPlayerAction(
  input: unknown,
): Promise<ActionResult> {
  await requireAdmin();
  const parsed = playerFieldsSchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      error: parsed.error.issues[0]?.message ?? "Invalid player details",
    };
  }
  const result = await createPlayer(parsed.data);
  if (!result.ok) return result;
  revalidatePath("/admin/players");
  return { ok: true };
}

export async function updatePlayerAction(
  playerId: string,
  currentSchoolId: string | null,
  input: unknown,
): Promise<ActionResult> {
  await requireAdmin();
  const parsed = playerFieldsSchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      error: parsed.error.issues[0]?.message ?? "Invalid player details",
    };
  }
  const result = await updatePlayer(playerId, parsed.data, currentSchoolId);
  if (!result.ok) return result;
  revalidatePath("/admin/players");
  return { ok: true };
}

export async function archivePlayerAction(
  playerId: string,
): Promise<ActionResult> {
  await requireAdmin();
  const result = await archivePlayer(playerId);
  if (!result.ok) return result;
  revalidatePath("/admin/players");
  return { ok: true };
}

export async function restorePlayerAction(
  playerId: string,
): Promise<ActionResult> {
  await requireAdmin();
  const result = await restorePlayer(playerId);
  if (!result.ok) return result;
  revalidatePath("/admin/players");
  return { ok: true };
}
