// Shared training_progress queries. RLS still scopes every query to the caller.
import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";

type Db = SupabaseClient<Database>;
export const PROGRESS_COLUMNS = "mission_id,score,completed_at" as const;
export const ADMIN_PROGRESS_COLUMNS = "user_id,mission_id,score,completed_at" as const;

export function fetchUserProgress(db: Db, userId: string) {
  return db.from("training_progress").select(PROGRESS_COLUMNS).eq("user_id", userId);
}

export function fetchAllProgress(db: Db, limit = 500) {
  return db
    .from("training_progress")
    .select(ADMIN_PROGRESS_COLUMNS)
    .order("completed_at", { ascending: false })
    .limit(limit);
}

/** Keeps the best score. `userId` must come from the verified session, never from the client. */
export async function upsertBestScore(db: Db, userId: string, missionId: string, score: number) {
  const { data: existing } = await db
    .from("training_progress")
    .select("score")
    .eq("user_id", userId)
    .eq("mission_id", missionId)
    .maybeSingle();
  const row = {
    user_id: userId,
    mission_id: missionId,
    score: Math.max(score, existing?.score ?? 0),
    completed_at: new Date().toISOString(),
  };
  const { error } = await db.from("training_progress").upsert(row);
  if (error) throw new Error("Could not save progress");
  return { mission_id: row.mission_id, score: row.score, completed_at: row.completed_at };
}
