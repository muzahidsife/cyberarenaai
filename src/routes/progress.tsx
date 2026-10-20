import { createFileRoute, Link } from "@tanstack/react-router";
import { Network, Fingerprint, ShieldAlert, Code2, Trophy, Target } from "lucide-react";
import { useProgress } from "@/components/cyber/progress";
import { missions, challenges } from "@/lib/game-data";
import { pageHead } from "@/lib/metadata";
import { Button } from "@/components/ui/button";
export const Route = createFileRoute("/progress")({
  head: () =>
    pageHead(
      "My Progress",
      "Track your cybersecurity mission scores, achievements and training progress.",
    ),
  component: Progress,
});
function Progress() {
  const { records, user, signIn } = useProgress();
  const xp = records.reduce((sum, r) => sum + r.score, 0);
  const icons = [Network, Fingerprint, ShieldAlert, Code2];
  const names = ["Network Guardian", "Identity Protector", "Recovery Specialist", "Web Defender"];
  return (
    <main className="workspace">
      <div className="workspace-header">
        <div>
          <span className="eyebrow">
            <Trophy size={12} /> YOUR LEARNING JOURNEY
          </span>
          <h1>Every mission makes you stronger.</h1>
          <p>
            {records.length} of 10 completed · {xp} total XP ·{" "}
            {records.length ? Math.round(xp / records.length) : 0} average score
          </p>
        </div>
        {!user && (
          <Button variant="lime" onClick={signIn}>
            Save with Google
          </Button>
        )}
      </div>
      <div className="badge-grid">
        {missions.map((m, i) => {
          const Icon = icons[i] ?? Trophy;
          const done = records.some((r) => r.mission_id === m.id);
          return (
            <article className={`badge-card ${done ? "" : "locked"}`} key={m.id}>
              <Icon />
              <h3>{names[i]}</h3>
              <p className="text-xs text-muted-foreground">
                {done ? "Unlocked" : `Complete ${m.category}`}
              </p>
            </article>
          );
        })}
      </div>
      <div className="section-heading">
        <h2>Mission record</h2>
      </div>
      {records.length ? (
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-muted-foreground border-b">
                <th className="py-3 font-medium">Mission</th>
                <th className="py-3 font-medium">Score</th>
                <th className="py-3 font-medium">Completed</th>
              </tr>
            </thead>
            <tbody>
              {records.map((r) => (
                <tr key={r.mission_id} className="border-b">
                  <td className="py-4">
                    {missions.find((m) => m.id === r.mission_id)?.category ??
                      challenges.find((c) => c.id === r.mission_id)?.title ??
                      r.mission_id}
                  </td>
                  <td>{r.score} / 100</td>
                  <td>{new Date(r.completed_at).toLocaleDateString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <section className="py-12 text-center">
          <Target size={36} className="mx-auto text-primary" />
          <h2 className="text-xl mt-4">Your first win is waiting.</h2>
          <p className="text-sm text-muted-foreground my-3">
            Complete a mission to earn XP and unlock your first badge.
          </p>
          <Button variant="lime" asChild>
            <Link to="/simulations">Find a mission</Link>
          </Button>
        </section>
      )}
    </main>
  );
}
