import type { FormEvent } from "react";
import { Flag } from "lucide-react";
import { Button } from "@/components/ui/button";

type Props = {
  answer: string;
  onChange: (v: string) => void;
  onSubmit: (e: FormEvent) => void;
  solved: boolean;
  feedback: string;
};

export function FlagSubmission({ answer, onChange, onSubmit, solved, feedback }: Props) {
  return (
    <>
      <form onSubmit={onSubmit} className="flex flex-wrap gap-3 mt-5">
        <input
          className="input-field flex-1 min-w-40"
          aria-label="Challenge answer"
          placeholder="Enter your flag or answer…"
          maxLength={200}
          value={answer}
          onChange={(e) => onChange(e.target.value)}
          disabled={solved}
        />
        <Button variant="lime" type="submit" disabled={solved || !answer.trim()}>
          <Flag />
          Submit solution
        </Button>
      </form>
      {feedback && (
        <p className={`mt-3 text-sm ${solved ? "text-success" : "text-destructive"}`} role="status">
          {feedback}
        </p>
      )}
    </>
  );
}
