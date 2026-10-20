import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { ShieldAlert, Users } from "lucide-react";
import { useAuth } from "@/components/cyber/auth-context";
import { fetchLearnerProgress } from "@/lib/admin.functions";
import { missions, challenges } from "@/lib/game-data";
import { pageHead } from "@/lib/metadata";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/admin")({
  head: () => pageHead("Admin", "Role-protected CyberArena AI admin overview of learner progress."),
  component: Admin,
});

const label = (id: string) =>
  missions.find((m) => m.id === id)?.category ?? challenges.find((c) => c.id === id)?.title ?? id;

function Admin() {
  const { user, isAdmin } = useAuth();
  const load = useServerFn(fetchLearnerProgress);
  const { data: rows = [], isError } = useQuery({
    queryKey: ["admin-progress", user?.id],
    queryFn: () => load(),
    enabled: !!user && isAdmin,
  });
  if (!user || !isAdmin || isError)
    return (
      <main className="workspace">
        <section className="py-16 text-center">
          <ShieldAlert size={36} className="mx-auto text-primary" />
          <h1 className="text-2xl mt-4 font-semibold">Admins only</h1>
          <p className="text-sm text-muted-foreground my-3">
            Sign in with an admin account to view this page.
          </p>
          <Button variant="lime" asChild>
            <Link to="/auth">Sign in</Link>
          </Button>
        </section>
      </main>
    );
  const learners = new Set(rows.map((r) => r.user_id)).size;
  const avg = rows.length ? Math.round(rows.reduce((s, r) => s + r.score, 0) / rows.length) : 0;
  return (
    <main className="workspace">
      <div className="workspace-header">
        <div>
          <span className="eyebrow">
            <Users size={12} /> ADMIN
          </span>
          <h1>Learner overview</h1>
          <p>
            {learners} learners · {rows.length} completions · {avg} average score
          </p>
        </div>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left text-muted-foreground border-b">
              <th className="py-3 font-medium">Learner</th>
              <th className="py-3 font-medium">Mission</th>
              <th className="py-3 font-medium">Score</th>
              <th className="py-3 font-medium">Completed</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.user_id + r.mission_id} className="border-b">
                <td className="py-3 font-mono text-xs">{r.user_id.slice(0, 8)}</td>
                <td>{label(r.mission_id)}</td>
                <td>{r.score}</td>
                <td>{new Date(r.completed_at).toLocaleDateString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </main>
  );
}
