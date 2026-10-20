import { createFileRoute } from "@tanstack/react-router";
import { Terminal } from "lucide-react";
import { challenges } from "@/lib/game-data";
import { pageHead } from "@/lib/metadata";
import { useProgress } from "@/components/cyber/progress";
import { ChallengeCard } from "@/components/cyber/challenge-card";

export const Route = createFileRoute("/arena/")({
  head: () =>
    pageHead(
      "Ethical Hacking Arena",
      "Solve six beginner cybersecurity challenges in a safe virtual terminal.",
    ),
  component: Arena,
});

function Arena() {
  const { records } = useProgress();
  const done = new Set(records.map((r) => r.mission_id));
  return (
    <main className="workspace">
      <div className="workspace-header">
        <div>
          <span className="eyebrow">
            <Terminal size={12} />
            ETHICAL HACKING ARENA
          </span>
          <h1>Think like a hacker. Act like a hero.</h1>
          <p>Find the clues, connect the dots, capture the flag.</p>
        </div>
      </div>
      <div className="challenge-list">
        {challenges.map((c, i) => (
          <ChallengeCard key={c.id} challenge={c} isDone={done.has(c.id)} index={i} />
        ))}
      </div>
    </main>
  );
}
