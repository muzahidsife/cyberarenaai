import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { useServerFn } from "@tanstack/react-start";
import { AuthProvider, useAuth } from "./auth-context";
import { getMyProgress, saveMyProgress } from "@/lib/progress.functions";

type Progress = { mission_id: string; score: number; completed_at: string };
type ProgressState = {
  records: Progress[];
  notice: string;
  save: (id: string, score: number) => Promise<void>;
};

const ProgressContext = createContext<ProgressState>({
  records: [],
  notice: "",
  save: async () => {},
});

function mergeBest(server: Progress[], local: Progress[]): Progress[] {
  const merged = new Map(server.map((row) => [row.mission_id, row]));
  for (const row of local) {
    const old = merged.get(row.mission_id);
    if (!old || row.score > old.score) merged.set(row.mission_id, row);
  }
  return [...merged.values()];
}

function ProgressStore({ children }: { children: ReactNode }) {
  const { user, authNotice } = useAuth();
  const loadProgress = useServerFn(getMyProgress);
  const saveProgress = useServerFn(saveMyProgress);
  const [records, setRecords] = useState<Progress[]>([]);
  const [notice, setNotice] = useState("");

  useEffect(() => {
    if (authNotice) setNotice(authNotice);
  }, [authNotice]);

  // Signed-in reads go through a server function that only returns the caller's rows.
  useEffect(() => {
    if (!user) {
      setRecords([]);
      return;
    }
    let active = true;
    loadProgress()
      .then((rows) => {
        if (active) setRecords((previous) => mergeBest(rows, previous));
      })
      .catch(() => {
        if (active)
          setNotice("Saved progress could not be loaded. Your current session still works.");
      });
    return () => {
      active = false;
    };
  }, [user, loadProgress]);

  async function save(id: string, score: number) {
    const current = records.find((r) => r.mission_id === id);
    const row = {
      mission_id: id,
      score: Math.max(score, current?.score ?? 0),
      completed_at: new Date().toISOString(),
    };
    setRecords((previous) => [...previous.filter((r) => r.mission_id !== id), row]);
    if (!user) {
      setNotice("Progress kept for this visit. Sign in to save it across visits.");
      return;
    }
    try {
      // The server sets the owner from the verified session; the client never sends a user id.
      await saveProgress({ data: { missionId: id, score: row.score } });
      setNotice("Progress saved.");
    } catch {
      setNotice("Could not save progress. Your result is kept for this visit.");
    }
  }

  return (
    <ProgressContext.Provider value={{ records, notice, save }}>
      {children}
    </ProgressContext.Provider>
  );
}

export function ProgressProvider({ children }: { children: ReactNode }) {
  return (
    <AuthProvider>
      <ProgressStore>{children}</ProgressStore>
    </AuthProvider>
  );
}

/** Progress plus the current auth state, for screens that need both. */
export function useProgress() {
  return { ...useAuth(), ...useContext(ProgressContext) };
}
