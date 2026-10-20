import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { CheckCircle2, Circle, ArrowLeft, RotateCcw, ShieldCheck, Activity } from "lucide-react";
import { missions, type Mission } from "@/lib/game-data";
import { Button } from "@/components/ui/button";
import { Coach } from "@/components/cyber/coach";
import { useProgress } from "@/components/cyber/progress";
import { useLabState } from "@/hooks/use-lab-state";
import { pageHead } from "@/lib/metadata";

export const Route = createFileRoute("/simulations/$id")({
  loader: ({ params }) => {
    const mission = missions.find((m) => m.id === params.id);
    if (!mission) throw notFound();
    return mission;
  },
  head: ({ loaderData }) =>
    pageHead(
      loaderData?.category ?? "Defense lab",
      loaderData?.description ?? "Safe cybersecurity training",
    ),
  component: () => {
    const mission = Route.useLoaderData();
    return <Lab key={mission.id} mission={mission} />;
  },
});

function Lab({ mission }: { mission: Mission }) {
  const { save } = useProgress();
  const lab = useLabState(mission, (score) => void save(mission.id, score));
  const { completed, penalty, events, tick, objectives, done, score, act, reset } = lab;
  const isDone = (id: string) => completed.includes(id);

  return (
    <main className="workspace">
      <div className="workspace-header">
        <div>
          <Button variant="ghost" asChild className="p-0 h-auto text-xs">
            <Link to="/simulations">
              <ArrowLeft />
              All simulations
            </Link>
          </Button>
          <h1>{mission.category}</h1>
          <span className="eyebrow">{mission.title}</span>
        </div>
        <Button variant="round" size="icon" aria-label="Restart simulation" onClick={reset}>
          <RotateCcw />
        </Button>
      </div>

      <div className="lab-grid">
        <aside className="mission-panel">
          <h2>Your mission</h2>
          <p>{mission.briefing}</p>
          <progress
            className="w-full h-2 my-4 accent-primary"
            value={completed.length}
            max={objectives.length}
          />
          {objectives.map((a) => (
            <div className={`objective ${isDone(a.id) ? "done" : ""}`} key={a.id}>
              {isDone(a.id) ? <CheckCircle2 size={17} /> : <Circle size={17} />}
              <span>{a.label}</span>
            </div>
          ))}
          <Coach
            id={mission.id}
            hints={mission.hints}
            state={JSON.stringify({ completed, penalty })}
          />
        </aside>

        <section>
          <div className="panel-top mb-3">
            <span className="flex gap-2 items-center">
              <Activity size={15} />
              Live incident feed
            </span>
            <span className="sandbox-label">
              <span className="status-dot" />
              {done ? "Contained" : "Sandbox active"}
            </span>
          </div>
          <div className="event-stream" aria-live="polite">
            {events.map((e, i) => (
              <div key={i} className="event-line">
                {e}
              </div>
            ))}
            {tick > 0 && !done && (
              <div className="event-line">
                [MONITOR +{tick * 15}s]{" "}
                {completed.length
                  ? "Response in progress; outstanding objectives remain."
                  : "Threat activity continues. Investigate the evidence."}
              </div>
            )}
          </div>
          <div className="lab-controls">
            {mission.actions.map((a) => (
              <Button
                key={a.id}
                size="sm"
                variant={a.unsafe ? "outline" : isDone(a.id) ? "secondary" : "default"}
                disabled={done || isDone(a.id)}
                onClick={() => act(a.id)}
              >
                {isDone(a.id) && <CheckCircle2 />}
                {a.label}
              </Button>
            ))}
          </div>
          <div className="flex justify-between text-xs text-muted-foreground">
            <span>
              System: {done ? "Healthy" : completed.length ? "Containment in progress" : "At risk"}
            </span>
            <span>Potential score: {score} / 100</span>
          </div>
          {done && (
            <section className="results" role="status">
              <span className="eyebrow">
                <ShieldCheck size={13} />
                MISSION COMPLETE
              </span>
              <h3 className="mt-3">Threat contained. +{score} XP</h3>
              <p>{mission.explanation}</p>
              <div className="flex gap-2 mt-4">
                <Button variant="lime" asChild>
                  <Link to="/progress">View your progress</Link>
                </Button>
                <Button variant="outline" onClick={reset}>
                  <RotateCcw />
                  Play again
                </Button>
              </div>
            </section>
          )}
        </section>
      </div>
    </main>
  );
}
