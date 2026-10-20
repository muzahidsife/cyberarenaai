import { createFileRoute, Link } from '@tanstack/react-router';
import { useEffect, useState } from 'react';
import { ShieldAlert, Users } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useProgress } from '@/components/cyber/progress';
import { missions, challenges } from '@/lib/game-data';
import { pageHead } from '@/lib/metadata';
import { Button } from '@/components/ui/button';

export const Route = createFileRoute('/admin')({ head: () => pageHead('Admin', 'Role-protected CyberArena AI admin overview of learner progress.'), component: Admin });

type Row = { user_id: string; mission_id: string; score: number; completed_at: string };

function Admin() {
  const { user, isAdmin } = useProgress();
  const [rows, setRows] = useState<Row[]>([]);
  useEffect(() => { if (!isAdmin) return; supabase.from('training_progress').select('user_id,mission_id,score,completed_at').order('completed_at', { ascending: false }).then(({ data }) => setRows(data ?? [])); }, [isAdmin]);
  if (!user || !isAdmin) return <main className="workspace"><section className="py-16 text-center"><ShieldAlert size={36} className="mx-auto text-primary" /><h1 className="text-2xl mt-4 font-semibold">Admins only</h1><p className="text-sm text-muted-foreground my-3">Sign in with an admin account to view this page.</p><Button variant="lime" asChild><Link to="/auth">Sign in</Link></Button></section></main>;
  const learners = new Set(rows.map(r => r.user_id)).size;
  const avg = rows.length ? Math.round(rows.reduce((s, r) => s + r.score, 0) / rows.length) : 0;
  const label = (id: string) => missions.find(m => m.id === id)?.category ?? challenges.find(c => c.id === id)?.title ?? id;
  return <main className="workspace">
    <div className="workspace-header"><div><span className="eyebrow"><Users size={12} /> ADMIN</span><h1>Learner overview</h1><p>{learners} learners · {rows.length} completions · {avg} average score</p></div></div>
    <div className="overflow-x-auto"><table className="w-full text-sm"><thead><tr className="text-left text-muted-foreground border-b"><th className="py-3 font-medium">Learner</th><th className="py-3 font-medium">Mission</th><th className="py-3 font-medium">Score</th><th className="py-3 font-medium">Completed</th></tr></thead>
      <tbody>{rows.map(r => <tr key={r.user_id + r.mission_id} className="border-b"><td className="py-3 font-mono text-xs">{r.user_id.slice(0, 8)}</td><td>{label(r.mission_id)}</td><td>{r.score}</td><td>{new Date(r.completed_at).toLocaleDateString()}</td></tr>)}</tbody></table></div>
  </main>;
}
