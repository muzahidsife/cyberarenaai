import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { requireAdmin } from "./auth-guards";
import { fetchAllProgress } from "./progress-queries";

export type LearnerRow = {
  user_id: string;
  mission_id: string;
  score: number;
  completed_at: string;
};

/**
 * Admin-only. Guard chain, all on the server:
 * 1. requireSupabaseAuth verifies the bearer JWT (rejects anonymous calls).
 * 2. requireAdmin checks has_role(user, 'admin') in the database (rejects non-admins).
 * 3. RLS policy "Admins read all progress" applies again at the database.
 * The client-side isAdmin flag only hides the menu link; it grants nothing.
 */
export const fetchLearnerProgress = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }): Promise<LearnerRow[]> => {
    await requireAdmin(context);
    const { data, error } = await fetchAllProgress(context.supabase);
    if (error) throw new Error("Could not load learner progress");
    return data ?? [];
  });
