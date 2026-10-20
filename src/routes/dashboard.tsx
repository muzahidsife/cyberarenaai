import { createFileRoute, Link } from "@tanstack/react-router";
import {
  LayoutDashboard,
  Target,
  Zap,
  Medal,
  Flame,
  ArrowUpRight,
  Terminal,
  Network,
  Fingerprint,
  ShieldAlert,
  Code2,
  Trophy,
  Clock,
} from "lucide-react";
import { useProgress } from "@/components/cyber/progress";
import { missions, challenges } from "@/lib/game-data";
import { pageHead } from "@/lib/metadata";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/dashboard")({
  head: () =>
    pageHead(
      "My Dashboard",
      "Your personal CyberArena AI dashboard: stats, next missions, badges and recent activity.",
    ),
  component: Dashboard,
});

function streak(dates: Set<string>) {
  let n = 0;
  const d = new Date();
  if (!dates.has(d.toISOString().slice(0, 10))) d.setDate(d.getDate() - 1);
  while (dates.has(d.toISOString().slice(0, 10))) {
    n++;
    d.setDate(d.getDate() - 1);
  }
  return n;
}

function Dashboard() {
  const { records, user, signIn } = useProgress();
  if (!user)
    return (
      <main className="workspace">
        <section className="py-16 text-center">
          <LayoutDashboard size={38} className="mx-auto text-primary" />
          <h1 className="text-2xl mt-4 font-semibold">Your dashboard is waiting.</h1>
          <p className="text-sm text-muted-foreground my-3">
            Sign in with Google to see your stats, badges and saved progress.
          </p>
          <Button variant="lime" onClick={signIn}>
            Sign in with Google
          </Button>
        </section>
      </main>
    );
  const name = user.user_metadata?.["full_name"] ?? "Analyst";
  const done = new Set(records.map((r) => r.mission_id));
  const xp = records.reduce((s, r) => s + r.score, 0);
  const badges = missions.filter((m) => done.has(m.id)).length;
  const days = new Set(records.map((r) => r.completed_at.slice(0, 10)));
  const nextMission = missions.find((m) => !done.has(m.id));
  const nextChallenge = challenges.find((c) => !done.has(c.id));
  const recent = [...records]
    .sort((a, b) => b.completed_at.localeCompare(a.completed_at))
    .slice(0, 5);
  const icons = [Network, Fingerprint, ShieldAlert, Code2];
  const label = (id: string) =>
    missions.find((m) => m.id === id)?.category ?? challenges.find((c) => c.id === id)?.title ?? id;
  const pct = Math.round((records.length / 10) * 100);
  return (
    <main className="workspace">
      <div className="workspace-header">
        <div>
          <span className="eyebrow">
            <LayoutDashboard size={12} /> MY DASHBOARD
          </span>
          <h1>Welcome back, {name.split(" ")[0]}.</h1>
          <p>
            {user.email} · {pct}% of training complete
          </p>
        </div>
        <Button variant="ghost" asChild>
          <Link to="/progress">
            Full progress
            <ArrowUpRight size={14} />
          </Link>
        </Button>
      </div>
      <div className="stats-row dashboard-stats">
        {[
          { I: Target, v: `${records.length} / 10`, l: "Completed" },
          { I: Zap, v: xp.toLocaleString(), l: "Total XP" },
          { I: Medal, v: `${badges} / 4`, l: "Badges" },
          { I: Flame, v: `${streak(days)}`, l: "Day streak" },
        ].map(({ I, v, l }) => (
          <div className="stat-card" key={l}>
            <span className="stat-icon">
              <I size={20} />
            </span>
            <div>
              <strong>{v}</strong>
              <p>{l}</p>
            </div>
          </div>
        ))}
      </div>
      <div className="dashboard-progress" aria-label={`${pct}% complete`}>
        <span style={{ width: `${pct}%` }} />
      </div>
      <div className="dashboard-grid">
        <section className="dashboard-panel">
          <h2>Up next</h2>
          {nextMission ? (
            <Link className="dashboard-row" to="/simulations/$id" params={{ id: nextMission.id }}>
              <ShieldAlert size={16} />
              <span>
                <strong>{nextMission.category}</strong>
                <small>
                  {nextMission.title} · {nextMission.minutes} min
                </small>
              </span>
              <ArrowUpRight size={14} />
            </Link>
          ) : (
            <p className="text-sm text-muted-foreground">All simulations complete.</p>
          )}
          {nextChallenge ? (
            <Link className="dashboard-row" to="/arena/$id" params={{ id: nextChallenge.id }}>
              <Terminal size={16} />
              <span>
                <strong>{nextChallenge.title}</strong>
                <small>Terminal challenge</small>
              </span>
              <ArrowUpRight size={14} />
            </Link>
          ) : (
            <p className="text-sm text-muted-foreground">All terminal challenges complete.</p>
          )}
        </section>
        <section className="dashboard-panel">
          <div className="flex justify-between items-center">
            <h2>Recent activity</h2>
            <Link to="/activity" className="text-xs">
              View all
            </Link>
          </div>
          {recent.length ? (
            recent.map((r) => (
              <div className="dashboard-row" key={r.mission_id}>
                <Clock size={16} />
                <span>
                  <strong>{label(r.mission_id)}</strong>
                  <small>{new Date(r.completed_at).toLocaleDateString()}</small>
                </span>
                <b>{r.score}</b>
              </div>
            ))
          ) : (
            <p className="text-sm text-muted-foreground">
              No completed missions yet. Start one above.
            </p>
          )}
        </section>
      </div>
      <div className="section-heading">
        <h2>Badges</h2>
      </div>
      <div className="badge-grid">
        {missions.map((m, i) => {
          const Icon = icons[i] ?? Trophy;
          const got = done.has(m.id);
          return (
            <article className={`badge-card ${got ? "" : "locked"}`} key={m.id}>
              <Icon />
              <h3>{m.category}</h3>
              <p className="text-xs text-muted-foreground">{got ? "Unlocked" : "Locked"}</p>
            </article>
          );
        })}
      </div>
    </main>
  );
}
