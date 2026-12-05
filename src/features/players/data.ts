import { createClient } from "@/lib/supabase/server";
import type { Database } from "@/types/database";

import {
  suggestPlayerSlug,
  todayDateString,
  uniqueSlugCandidate,
  type PlayerFields,
} from "./schemas";

export type Player = Database["public"]["Tables"]["players"]["Row"];

export type PlayerListItem = Player & {
  school_id: string | null;
  school_name: string | null;
};

function isUniqueViolation(error: {
  code?: string;
  message?: string;
}): boolean {
  return (
    error.code === "23505" ||
    (error.message?.toLowerCase().includes("duplicate") ?? false) ||
    (error.message?.toLowerCase().includes("unique") ?? false)
  );
}

export async function listPlayers(): Promise<PlayerListItem[]> {
  const supabase = await createClient();
  const { data: players, error } = await supabase
    .from("players")
    .select("*")
    .order("last_name", { ascending: true })
    .order("first_name", { ascending: true });

  if (error) {
    throw new Error(`Failed to list players: ${error.message}`);
  }

  const { data: memberships, error: membershipError } = await supabase
    .from("school_memberships")
    .select("player_id, school_id, schools(name)")
    .is("left_at", null);

  if (membershipError) {
    throw new Error(`Failed to list memberships: ${membershipError.message}`);
  }

  const byPlayer = new Map<
    string,
    { school_id: string; school_name: string | null }
  >();
  for (const row of memberships ?? []) {
    const school = row.schools as { name: string } | null;
    byPlayer.set(row.player_id, {
      school_id: row.school_id,
      school_name: school?.name ?? null,
    });
  }

  return (players ?? []).map((player) => {
    const current = byPlayer.get(player.id);
    return {
      ...player,
      school_id: current?.school_id ?? null,
      school_name: current?.school_name ?? null,
    };
  });
}

export async function createPlayer(
  fields: PlayerFields,
): Promise<{ ok: true; player: Player } | { ok: false; error: string }> {
  const supabase = await createClient();
  const base = suggestPlayerSlug(fields.first_name, fields.last_name);

  let player: Player | null = null;
  for (let attempt = 0; attempt < 50; attempt += 1) {
    const slug = uniqueSlugCandidate(base, attempt);
    const { data, error } = await supabase
      .from("players")
      .insert({
        first_name: fields.first_name,
        last_name: fields.last_name,
        slug,
      })
      .select("*")
      .single();

    if (!error && data) {
      player = data;
      break;
    }
    if (!error || !isUniqueViolation(error)) {
      return { ok: false, error: error?.message ?? "Failed to create player" };
    }
  }

  if (!player) {
    return { ok: false, error: "Could not allocate a unique slug" };
  }

  const { error: assignError } = await supabase.rpc("assign_player_school", {
    p_player_id: player.id,
    p_school_id: fields.school_id,
    p_on: todayDateString(),
  });

  if (assignError) {
    await supabase
      .from("players")
      .update({ archived_at: new Date().toISOString() })
      .eq("id", player.id);
    return { ok: false, error: assignError.message };
  }

  return { ok: true, player };
}

export async function updatePlayer(
  playerId: string,
  fields: PlayerFields,
  currentSchoolId: string | null,
): Promise<{ ok: true } | { ok: false; error: string }> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("players")
    .update({
      first_name: fields.first_name,
      last_name: fields.last_name,
    })
    .eq("id", playerId)
    .select("id")
    .maybeSingle();

  if (error) {
    return { ok: false, error: error.message };
  }
  if (!data) {
    return { ok: false, error: "Player not found or not updated" };
  }

  if (currentSchoolId !== fields.school_id) {
    const { error: assignError } = await supabase.rpc("assign_player_school", {
      p_player_id: playerId,
      p_school_id: fields.school_id,
      p_on: todayDateString(),
    });
    if (assignError) {
      return { ok: false, error: assignError.message };
    }
  }

  return { ok: true };
}

export async function archivePlayer(
  id: string,
): Promise<{ ok: true } | { ok: false; error: string }> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("players")
    .update({ archived_at: new Date().toISOString() })
    .eq("id", id)
    .select("id")
    .maybeSingle();
  if (error) return { ok: false, error: error.message };
  if (!data) return { ok: false, error: "Player not found or not updated" };
  return { ok: true };
}

export async function restorePlayer(
  id: string,
): Promise<{ ok: true } | { ok: false; error: string }> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("players")
    .update({ archived_at: null })
    .eq("id", id)
    .select("id")
    .maybeSingle();
  if (error) return { ok: false, error: error.message };
  if (!data) return { ok: false, error: "Player not found or not updated" };
  return { ok: true };
}
