import { useEffect, useState } from "react";
import type { Mission } from "@/lib/game-data";
import { applyAction } from "@/lib/game-engine";

const MONITOR_INTERVAL_MS = 15_000;

/** Ticks every 15s while the incident is still active, to drive the monitor feed. */
export function useLabTimer(active: boolean) {
  const [tick, setTick] = useState(0);
  useEffect(() => {
    if (!active) return;
    const timer = setInterval(() => setTick((t) => t + 1), MONITOR_INTERVAL_MS);
    return () => clearInterval(timer);
  }, [active]);
  return { tick, resetTick: () => setTick(0) };
}

/** State machine for one defense simulation. Calls onComplete with the final score once. */
export function useLabState(mission: Mission, onComplete: (score: number) => void) {
  const [completed, setCompleted] = useState<string[]>([]);
  const [penalty, setPenalty] = useState(0);
  const [events, setEvents] = useState(mission.evidence);
  const objectives = mission.actions.filter((a) => !a.unsafe);
  const done = completed.length === objectives.length;
  const { tick, resetTick } = useLabTimer(!done);

  function act(id: string) {
    if (done) return;
    const result = applyAction(mission, completed, id);
    setCompleted(result.completed);
    setPenalty((p) => p + result.penalty);
    setEvents((e) => [...e, "[ACTION] " + result.message]);
    if (result.completed.length === objectives.length)
      onComplete(Math.max(0, 100 - penalty - result.penalty));
  }

  function reset() {
    setCompleted([]);
    setPenalty(0);
    setEvents(mission.evidence);
    resetTick();
  }

  return {
    completed,
    penalty,
    events,
    tick,
    objectives,
    done,
    score: Math.max(0, 100 - penalty),
    act,
    reset,
  };
}
