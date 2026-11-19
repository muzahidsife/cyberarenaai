import { Network, Fingerprint, ShieldAlert, Code2, Check, LockKeyhole } from "lucide-react";
import { missions } from "@/lib/game-data";

const icons = [Network, Fingerprint, ShieldAlert, Code2];
const names = ["Network Guardian", "Identity Protector", "Recovery Specialist", "Web Defender"];
const tones = ["blue", "lime", "warm", "teal"];

export function ProgressAchievements({ completedIds }: { completedIds: Set<string> }) {
  return (
    <section className="progress-achievements" aria-label="Achievements">
      {missions.map((mission, i) => {
        const Icon = icons[i] ?? Network;
        const unlocked = completedIds.has(mission.id);
        return (
          <article
            className={`progress-achievement ${tones[i]} ${unlocked ? "unlocked" : ""}`}
            key={mission.id}
          >
            <span className="achievement-state">
              {unlocked ? <Check size={13} /> : <LockKeyhole size={13} />}{" "}
              {unlocked ? "Earned" : "Locked"}
            </span>
            <div className="achievement-emblem">
              <Icon size={32} strokeWidth={1.5} />
            </div>
            <h3>{names[i]}</h3>
            <p>{mission.category}</p>
            <span className="achievement-requirement">
              {unlocked ? "Mission accomplished" : "Complete this simulation"}
            </span>
          </article>
        );
      })}
    </section>
  );
}
