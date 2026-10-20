import { useEffect, useRef, type FormEvent, type RefObject } from "react";
import { Button } from "@/components/ui/button";

type Props = {
  boxRef: RefObject<HTMLDivElement | null>;
  inputRef: RefObject<HTMLInputElement | null>;
  history: string[];
  command: string;
  onCommandChange: (value: string) => void;
  onRun: (e: FormEvent) => void;
};

export function Terminal({ boxRef, inputRef, history, command, onCommandChange, onRun }: Props) {
  const log = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (log.current) log.current.scrollTop = log.current.scrollHeight;
  }, [history]);
  return (
    <div className="terminal-box" ref={boxRef}>
      <div className="terminal-header">
        <i />
        <i />
        <i />
        <span>analyst@cyberarena — isolated sandbox</span>
      </div>
      <div className="terminal-history" ref={log} role="log" aria-label="Terminal output">
        {history.join("\n")}
      </div>
      <form onSubmit={onRun} className="terminal-input">
        <span>$</span>
        <input
          ref={inputRef}
          aria-label="Terminal command"
          autoComplete="off"
          spellCheck={false}
          maxLength={300}
          placeholder="Type a command…"
          value={command}
          onChange={(e) => onCommandChange(e.target.value)}
        />
        <Button variant="ghost" size="sm" type="submit" aria-label="Run command">
          ↵
        </Button>
      </form>
    </div>
  );
}
