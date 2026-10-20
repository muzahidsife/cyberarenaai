import { useState, type RefObject } from "react";
import { useServerFn } from "@tanstack/react-start";
import { Camera, Terminal, LoaderCircle, Send, X } from "lucide-react";
import ReactMarkdown from "react-markdown";
import { Button } from "@/components/ui/button";
import { analyzeCapture } from "@/lib/capture.functions";
import { useProgress } from "./progress";

export function CaptureAsk({
  terminalRef,
  context,
}: {
  terminalRef: RefObject<HTMLElement | null>;
  context: string;
}) {
  const { user, signIn } = useProgress();
  const ask = useServerFn(analyzeCapture);
  const [shot, setShot] = useState("");
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState("");
  const [busy, setBusy] = useState<"" | "capture" | "ask">("");

  async function capture(target: "terminal" | "page") {
    const el = target === "terminal" ? terminalRef.current : document.querySelector("main");
    if (!el) return;
    setBusy("capture");
    setAnswer("");
    try {
      const { toJpeg } = await import("html-to-image");
      setShot(await toJpeg(el as HTMLElement, { quality: 0.8, pixelRatio: 1, cacheBust: true }));
    } catch {
      setAnswer("Screenshot failed. Try capturing the terminal instead.");
    } finally {
      setBusy("");
    }
  }

  async function send() {
    if (!shot || busy) return;
    setBusy("ask");
    try {
      const r = await ask({
        data: { image: shot, question: question.slice(0, 500), context: context.slice(0, 400) },
      });
      setAnswer(r.text);
    } catch {
      setAnswer("The AI could not be reached. Try again shortly.");
    } finally {
      setBusy("");
    }
  }

  return (
    <div className="hint-box">
      <h3 className="flex items-center gap-2 font-medium">
        <Camera size={16} /> Capture &amp; understand
      </h3>
      <p className="text-muted-foreground mt-1">
        Snap the terminal or the whole page, then ask the AI what’s going on.
      </p>
      <div className="flex flex-wrap gap-2 my-3">
        <Button variant="outline" size="sm" disabled={!!busy} onClick={() => capture("terminal")}>
          <Terminal />
          Terminal
        </Button>
        <Button variant="outline" size="sm" disabled={!!busy} onClick={() => capture("page")}>
          <Camera />
          Full page
        </Button>
      </div>
      {busy === "capture" && (
        <p className="text-muted-foreground flex items-center gap-2">
          <LoaderCircle size={14} className="animate-spin" />
          Capturing…
        </p>
      )}
      {shot && (
        <div className="capture-preview">
          <img src={shot} alt="Captured screenshot" />
          <button
            type="button"
            aria-label="Remove screenshot"
            onClick={() => {
              setShot("");
              setAnswer("");
            }}
          >
            <X size={12} />
          </button>
        </div>
      )}
      {shot && (
        <div className="flex gap-2 mt-2">
          <input
            className="input-field flex-1 min-w-0"
            placeholder="Ask about this screenshot…"
            maxLength={500}
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") void (user ? send() : signIn());
            }}
          />
          <Button
            variant="secondary"
            size="sm"
            disabled={!!busy}
            onClick={user ? send : signIn}
            aria-label="Ask AI"
          >
            {busy === "ask" ? <LoaderCircle className="animate-spin" /> : <Send />}
            {user ? "Ask" : "Sign in"}
          </Button>
        </div>
      )}
      {answer && (
        <div className="prose mt-3" aria-live="polite">
          <ReactMarkdown>{answer}</ReactMarkdown>
        </div>
      )}
    </div>
  );
}
