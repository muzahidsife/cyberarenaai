import { missions, challenges } from "./game-data";

type Rec = { mission_id: string; score: number; completed_at: string };

/** Certificate is earned only when every simulation and terminal challenge is completed. */
export function certificateStatus(records: Rec[]) {
  const ids = [...missions, ...challenges].map((m) => m.id);
  const done = records.filter((r) => ids.includes(r.mission_id));
  const earned = done.length === ids.length;
  const average = done.length ? Math.round(done.reduce((s, r) => s + r.score, 0) / done.length) : 0;
  const issuedAt = done.map((r) => r.completed_at).sort().at(-1) ?? null;
  return { earned, completed: done.length, total: ids.length, average, issuedAt };
}

export function certificateId(seed: string, issuedAt: string) {
  let h = 2166136261;
  for (const c of `${seed}|${issuedAt}`) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return `CA-${(h >>> 0).toString(36).toUpperCase().padStart(7, "0")}`;
}
