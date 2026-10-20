import { useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { Lightbulb, Bot, LoaderCircle } from "lucide-react";
import ReactMarkdown from "react-markdown";
import { Button } from "@/components/ui/button";
import { getCoaching } from "@/lib/coaching.functions";
import { useProgress } from "./progress";
export function Coach({ id, hints, state }: { id: string; hints: string[]; state: string }) {
  const { user, signIn } = useProgress();
  const [level, setLevel] = useState(0);
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const ask = useServerFn(getCoaching);
  async function request() {
    if (busy) return;
    setBusy(true);
    try {
      const result = await ask({
        data: { id, level: Math.min(level, 2), state: state.slice(0, 2000) },
      });
      setText(result.text);
      setLevel((n) => Math.min(n + 1, 2));
    } catch {
      setText("Coaching could not be reached. Use a built-in hint below.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className="hint-box">
      <h3 className="flex items-center gap-2 font-medium">
        <Bot size={16} /> Your AI coach
      </h3>
      <div className="flex flex-wrap gap-2 my-3">
        <Button
          variant="outline"
          size="sm"
          disabled={busy}
          onClick={() => {
            setText(hints[Math.min(level, 2)] ?? "Review the evidence before taking action.");
            setLevel((n) => Math.min(n + 1, 2));
          }}
        >
          <Lightbulb />
          Built-in hint
        </Button>
        <Button variant="secondary" size="sm" onClick={user ? request : signIn} disabled={busy}>
          {busy ? <LoaderCircle className="animate-spin" /> : <Bot />}
          {busy ? "Thinking…" : user ? "Ask AI coach" : "Sign in for AI"}
        </Button>
      </div>
      {text && (
        <div className="prose" aria-live="polite">
          <ReactMarkdown>{text}</ReactMarkdown>
        </div>
      )}
    </div>
  );
}
