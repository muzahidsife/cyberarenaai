import { Clock, ArrowUpRight, Check } from "lucide-react";
import { Link, useNavigate } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import GlassFolder, { type ArtPreset } from "@/components/ui/glass-folder-cards";
import type { Mission } from "@/lib/game-data";
import { useProgress } from "./progress";
const artwork: Record<string, ArtPreset> = {
  network: "aurora",
  account: "verdant",
  ransomware: "ember",
  web: "glacier",
};

export function MissionCard({ mission }: { mission: Mission }) {
  const { records } = useProgress();
  const navigate = useNavigate();
  const completed = records.some((record) => record.mission_id === mission.id);
  return (
    <article className="mission-folder-card">
      <GlassFolder
        label={mission.category}
        meta={`${mission.minutes} min · 100 XP`}
        art={artwork[mission.id] ?? "aurora"}
        seed={mission.minutes}
        action="none"
        files={[{ name: mission.title, meta: "MISSION", art: artwork[mission.id] ?? "aurora" }]}
        onFileSelect={() => navigate({ to: "/simulations/$id", params: { id: mission.id } })}
      />
      <p className="mission-folder-description">{mission.description}</p>
      <div className="mission-folder-details">
        <span className="level-badge">{completed ? "Completed" : "Beginner friendly"}</span>
        <span>
          <Clock size={12} />
          {mission.minutes} min
        </span>
        <Button
          asChild
          variant={completed ? "lime" : "round"}
          size="icon"
          aria-label={`Start ${mission.category}`}
        >
          <Link to="/simulations/$id" params={{ id: mission.id }}>
            {completed ? <Check /> : <ArrowUpRight />}
          </Link>
        </Button>
      </div>
    </article>
  );
}
