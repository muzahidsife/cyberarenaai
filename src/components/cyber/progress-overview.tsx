import { ArrowUpRight, Check, Crosshair, Medal, ShieldCheck, Terminal, Zap } from "lucide-react";
import { Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { missions, challenges } from "@/lib/game-data";

type Record = { mission_id: string; score: number; completed_at: string };

export function ProgressOverview({ records }: { records: Record[] }) {
  const done = new Set(records.map((r) => r.mission_id));
  const total = missions.length + challenges.length;
  const completed = [...missions, ...challenges].filter((m) => done.has(m.id)).length;
  const percentage = Math.round((completed / total) * 100);
  const xp = records.reduce((sum, r) => sum + r.score, 0);
  const badges = missions.filter((m) => done.has(m.id)).length;
  const next = missions.find((m) => !done.has(m.id));
  const nextChallenge = challenges.find((c) => !done.has(c.id));
  return (
    <>
      <section className="progress-summary" aria-label="Training overview">
        <div className="progress-orbit">
          <svg viewBox="0 0 180 180" aria-hidden="true">
            <circle cx="90" cy="90" r="76" className="orbit-track" />
            <circle
              cx="90"
              cy="90"
              r="76"
              pathLength="100"
              strokeDasharray={`${percentage} 100`}
              className="orbit-fill"
            />
          </svg>
          <div>
            <ShieldCheck size={22} />
            <strong>{percentage}%</strong>
            <span>training complete</span>
          </div>
        </div>
        <div className="progress-summary-copy">
          <span className="progress-kicker">YOUR DEFENDER JOURNEY</span>
          <h2>
            {completed === total
              ? "A complete toolkit. A stronger you."
              : completed
                ? "Your skills are taking shape."
                : "Your next chapter starts here."}
          </h2>
          <p>
            {completed} of {total} missions completed.{" "}
            {completed === total
              ? "Revisit a mission and sharpen your score."
              : "Every challenge brings you one step closer."}
          </p>
          <div className="progress-summary-action">
            <Button variant="lime" asChild>
              {next ? (
                <Link to="/simulations/$id" params={{ id: next.id }}>
                  Next mission <ArrowUpRight />
                </Link>
              ) : nextChallenge ? (
                <Link to="/arena/$id" params={{ id: nextChallenge.id }}>
                  Next challenge <ArrowUpRight />
                </Link>
              ) : (
                <Link to="/simulations">
                  Practice again <ArrowUpRight />
                </Link>
              )}
            </Button>
            <span>{next?.category ?? nextChallenge?.title ?? "All missions completed"}</span>
          </div>
        </div>
        <div className="progress-summary-stats">
          {[
            { Icon: Zap, value: xp.toLocaleString(), label: "Total XP", tone: "lime" },
            {
              Icon: Crosshair,
              value: records.length ? `${Math.round(xp / records.length)}%` : "—",
              label: "Average score",
              tone: "blue",
            },
            {
              Icon: Medal,
              value: `${badges} / ${missions.length}`,
              label: "Badges earned",
              tone: "warm",
            },
          ].map(({ Icon, value, label, tone }) => (
            <div className="progress-metric" key={label}>
              <span className={`progress-icon ${tone}`}>
                <Icon size={18} />
              </span>
              <div>
                <strong>{value}</strong>
                <span>{label}</span>
              </div>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}

export function ProgressSkills({ records }: { records: Record[] }) {
  const done = new Set(records.map((r) => r.mission_id));
  return (
    <section className="progress-skills" aria-label="Training coverage">
      {[
        {
          title: "Defense simulations",
          items: missions,
          Icon: ShieldCheck,
          tone: "blue",
          subtitle: "Threat detection & response",
        },
        {
          title: "Terminal challenges",
          items: challenges,
          Icon: Terminal,
          tone: "lime",
          subtitle: "Investigation & problem solving",
        },
      ].map(({ title, items, Icon, tone, subtitle }) => {
        const count = items.filter((m) => done.has(m.id)).length;
        return (
          <article className={`progress-skill ${tone}`} key={title}>
            <div className="progress-skill-top">
              <span className={`progress-icon ${tone}`}>
                <Icon size={20} />
              </span>
              <span>
                {count} / {items.length} complete
              </span>
            </div>
            <h3>{title}</h3>
            <p>{subtitle}</p>
            <Progress value={(count / items.length) * 100} aria-label={`${title} completion`} />
            <div className="progress-skill-steps">
              {items.map((m) => (
                <span key={m.id} className={done.has(m.id) ? "is-done" : ""} title={m.title}>
                  {done.has(m.id) ? <Check size={12} /> : <span />}
                </span>
              ))}
            </div>
          </article>
        );
      })}
    </section>
  );
}
