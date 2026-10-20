import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { requireUser } from "./auth-guards";
import { fetchUserProgress, upsertBestScore } from "./progress-queries";
import { missions, challenges } from "./game-data";

const knownIds = new Set([...missions.map((m) => m.id), ...challenges.map((c) => c.id)]);

/** Returns only the signed-in user's own progress. No user id is accepted from the client. */
export const getMyProgress = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const userId = requireUser(context);
    const { data, error } = await fetchUserProgress(context.supabase, userId);
    if (error) throw new Error("Could not load progress");
    return data ?? [];
  });

/** Saves progress for the signed-in user. The owner is always the verified session user. */
export const saveMyProgress = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator(
    z.object({
      missionId: z
        .string()
        .max(40)
        .refine((id) => knownIds.has(id), "Unknown mission"),
      score: z.number().int().min(0).max(100),
    }),
  )
  .handler(async ({ data, context }) => {
    const userId = requireUser(context);
    return upsertBestScore(context.supabase, userId, data.missionId, data.score);
  });
