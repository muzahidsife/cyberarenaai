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
  const indexedChallenges = challenges.map((challenge, index) => ({ challenge, index }));
  const levels = [
    { number: 1 as const, label: "BEGINNER", title: "Foundations", range: "Challenges 1–6" },
    {
      number: 2 as const,
      label: "ADVANCED",
      title: "Advanced investigations",
      range: "Challenges 7–12",
    },
  ];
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
      {levels.map((level) => {
        const group = indexedChallenges.filter(({ challenge }) => challenge.level === level.number);
        const completedCount = group.filter(({ challenge }) => done.has(challenge.id)).length;
        return (
          <section key={level.number} aria-labelledby={`level-${level.number}-heading`} className="mb-12 last:mb-0">
            <header className="mb-5 flex flex-wrap items-end justify-between gap-4">
              <div>
                <span className="eyebrow">LEVEL 0{level.number} · {level.label}</span>
                <h2 id={`level-${level.number}-heading`} className="mt-2 text-xl font-semibold">
                  {level.title}
                </h2>
                <p className="mt-1 text-sm text-muted-foreground">{level.range}</p>
              </div>
              <p className="text-sm text-muted-foreground">
                <span className="font-semibold text-foreground">{completedCount}/{group.length}</span> complete
              </p>
            </header>
            <div className="challenge-list">
              {group.map(({ challenge, index }) => (
                <ChallengeCard
                  key={challenge.id}
                  challenge={challenge}
                  isDone={done.has(challenge.id)}
                  index={index}
                />
              ))}
            </div>
          </section>
        );
      })}
    </main>
  );
}
