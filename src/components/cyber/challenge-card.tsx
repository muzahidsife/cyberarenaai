import { Link } from "@tanstack/react-router";
import { ArrowUpRight, CheckCircle2, Terminal } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { Challenge } from "@/lib/game-data";

export function ChallengeCard({
  challenge,
  isDone,
  index,
}: {
  challenge: Challenge;
  isDone: boolean;
  index: number;
}) {
  return (
    <article className="challenge-card">
      <div className="panel-top">
        <span className="text-primary font-display text-2xl">{String(index + 1).padStart(2, "0")}</span>
        {isDone ? (
          <CheckCircle2 className="text-success" />
        ) : (
          <Terminal className="text-muted-foreground" />
        )}
      </div>
      <span className="level-badge">{challenge.topic}</span>
      <h2>{challenge.title}</h2>
      <p>{challenge.description}</p>
      <Button asChild variant={isDone ? "secondary" : "lime"} className="mt-4 w-full">
        <Link to="/arena/$id" params={{ id: challenge.id }}>
          {isDone ? "Play again" : "Start challenge"}
          <ArrowUpRight />
        </Link>
      </Button>
    </article>
  );
}
