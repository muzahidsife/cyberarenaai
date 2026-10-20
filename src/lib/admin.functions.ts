import { createServerFn } from '@tanstack/react-start';
import { requireSupabaseAuth } from '@/integrations/supabase/auth-middleware';

export type LearnerRow = { user_id: string; mission_id: string; score: number; completed_at: string };

// Server-side admin guard: verifies the caller's admin role before returning any learner data.
// RLS (has_role) still applies on top as a second layer.
export const fetchLearnerProgress = createServerFn({ method: 'GET' })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }): Promise<LearnerRow[]> => {
    const { data: isAdmin, error: roleError } = await context.supabase.rpc('has_role', { _user_id: context.userId, _role: 'admin' });
    if (roleError || !isAdmin) throw new Error('Forbidden: admin role required');
    const { data, error } = await context.supabase
      .from('training_progress')
      .select('user_id,mission_id,score,completed_at')
      .order('completed_at', { ascending: false })
      .limit(500);
    if (error) throw new Error('Could not load learner progress');
    return data ?? [];
  });
