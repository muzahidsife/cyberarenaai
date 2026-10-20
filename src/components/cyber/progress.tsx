import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { AuthProvider, useAuth } from './auth-context';

type Progress = { mission_id: string; score: number; completed_at: string };
type ProgressState = { records: Progress[]; notice: string; save: (id: string, score: number) => Promise<void> };

const ProgressContext = createContext<ProgressState>({ records: [], notice: '', save: async () => {} });

function ProgressStore({ children }: { children: ReactNode }) {
  const { user, authNotice } = useAuth();
  const [records, setRecords] = useState<Progress[]>([]);
  const [notice, setNotice] = useState('');
  useEffect(() => { if (authNotice) setNotice(authNotice); }, [authNotice]);
  useEffect(() => {
    if (!user) { setRecords([]); return; }
    let active = true;
    // RLS restricts this read to the caller's own rows; the filter is explicit as well.
    supabase.from('training_progress').select('mission_id,score,completed_at').eq('user_id', user.id).then(({ data, error }) => {
      if (!active) return;
      if (error) { setNotice('Saved progress could not be loaded. Your current session still works.'); return; }
      setRecords(previous => {
        const merged = new Map((data ?? []).map(row => [row.mission_id, row]));
        for (const row of previous) { const old = merged.get(row.mission_id); if (!old || row.score > old.score) merged.set(row.mission_id, row); }
        return [...merged.values()];
      });
    });
    return () => { active = false; };
  }, [user]);
  async function save(id: string, score: number) {
    const current = records.find(r => r.mission_id === id);
    const row = { mission_id: id, score: Math.max(score, current?.score ?? 0), completed_at: new Date().toISOString() };
    setRecords(previous => [...previous.filter(r => r.mission_id !== id), row]);
    if (!user) { setNotice('Progress kept for this visit. Sign in with Google to save it across visits.'); return; }
    const { error } = await supabase.from('training_progress').upsert({ ...row, user_id: user.id });
    setNotice(error ? 'Could not save progress. Your result is kept for this visit.' : 'Progress saved.');
  }
  return <ProgressContext.Provider value={{ records, notice, save }}>{children}</ProgressContext.Provider>;
}

export function ProgressProvider({ children }: { children: ReactNode }) {
  return <AuthProvider><ProgressStore>{children}</ProgressStore></AuthProvider>;
}

/** Progress plus the current auth state, for screens that need both. */
export function useProgress() {
  return { ...useAuth(), ...useContext(ProgressContext) };
}
