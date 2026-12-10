import { useRef, useState, type FormEvent } from "react";
import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { ArrowLeft, RotateCcw, Flag, CheckCircle2 } from "lucide-react";
import { challenges, type Challenge } from "@/lib/game-data";
import { runCommand } from "@/lib/game-engine";
import { validateAnswer } from "@/lib/game-validation";
import { Button } from "@/components/ui/button";
import { Coach } from "@/components/cyber/coach";
import { useProgress } from "@/components/cyber/progress";
import { pageHead } from "@/lib/metadata";
import { CaptureAsk } from "@/components/cyber/capture-ask";
import { Terminal } from "@/components/cyber/terminal";
import { CommandGuide } from "@/components/cyber/command-guide";
import { FlagSubmission } from "@/components/cyber/flag-submission";

const INTRO = ["CyberArena isolated terminal v1.0", "Type help for available commands."];

export const Route = createFileRoute("/arena/$id")({
  loader: ({ params }) => {
    const c = challenges.find((c) => c.id === params.id);
    if (!c) throw notFound();
    return c;
  },
  head: ({ loaderData }) =>
    pageHead(
      loaderData?.title ?? "Terminal challenge",
      loaderData?.description ?? "Safe terminal training.",
    ),
  component: () => {
    const c = Route.useLoaderData();
    return <Lab key={c.id} challenge={c} />;
  },
});

function Lab({ challenge }: { challenge: Challenge }) {
  const { save } = useProgress();
  const [cwd, setCwd] = useState("/home/analyst");
  const [command, setCommand] = useState("");
  const [history, setHistory] = useState(INTRO);
  const [answer, setAnswer] = useState("");
  const [feedback, setFeedback] = useState("");
  const [solved, setSolved] = useState(false);
  const [attempts, setAttempts] = useState(0);
  const term = useRef<HTMLDivElement>(null);
  const cmdInput = useRef<HTMLInputElement>(null);

  function execute(e: FormEvent) {
    e.preventDefault();
    const r = runCommand(command, cwd, challenge.files);
    setCwd(r.cwd);
    setHistory((h) => (r.output === "__CLEAR__" ? [] : [...h, `${cwd} $ ${command}`, r.output]));
    setCommand("");
  }
  function submit(e: FormEvent) {
    e.preventDefault();
    if (!answer.trim() || solved) return;
    setAttempts((a) => a + 1);
    if (validateAnswer(challenge, answer)) {
      setSolved(true);
      setFeedback("Flag accepted. Challenge complete!");
      void save(challenge.id, Math.max(50, 100 - attempts * 5));
    } else setFeedback("Not quite. Revisit the evidence and try again.");
  }
  function reset() {
    setCwd("/home/analyst");
    setHistory(INTRO);
    setCommand("");
    setAnswer("");
    setFeedback("");
    setSolved(false);
    setAttempts(0);
  }

  return (
    <main className="workspace">
      <div className="workspace-header">
        <div>
          <Button variant="ghost" asChild className="p-0 h-auto text-xs">
            <Link to="/arena">
              <ArrowLeft />
              All challenges
            </Link>
          </Button>
          <h1>{challenge.title}</h1>
          <span className="eyebrow">
            LEVEL {challenge.level} · {challenge.level === 1 ? "BEGINNER" : "ADVANCED"} · {challenge.topic}
          </span>
        </div>
        <Button variant="round" size="icon" aria-label="Restart challenge" onClick={reset}>
          <RotateCcw />
        </Button>
      </div>
      <div className="lab-grid">
        <aside className="mission-panel">
          <h2>Capture the flag</h2>
          <p>{challenge.objective}</p>
          <div className="objective">
            <Flag size={16} />
            <span>100 XP · deterministic validation</span>
          </div>
          <Coach id={challenge.id} hints={challenge.hints} state={history.slice(-8).join("\n")} />
          <CommandGuide
            onPick={(c) => {
              setCommand(c);
              cmdInput.current?.focus();
            }}
          />
          <CaptureAsk terminalRef={term} context={`${challenge.title}: ${challenge.objective}`} />
        </aside>
        <section>
          <Terminal
            boxRef={term}
            inputRef={cmdInput}
            history={history}
            command={command}
            onCommandChange={setCommand}
            onRun={execute}
          />
          <FlagSubmission
            answer={answer}
            onChange={setAnswer}
            onSubmit={submit}
            solved={solved}
            feedback={feedback}
          />
          {solved && (
            <section className="results">
              <h3 className="flex gap-2 items-center">
                <CheckCircle2 className="text-success" />
                Challenge conquered
              </h3>
              <p>{challenge.explanation}</p>
              <Button variant="outline" asChild className="mt-3">
                <Link to="/arena">Next challenge</Link>
              </Button>
            </section>
          )}
        </section>
      </div>
    </main>
  );
}
