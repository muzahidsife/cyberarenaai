import { createFileRoute } from "@tanstack/react-router";
import { missions } from "@/lib/game-data";
import { MissionCard } from "@/components/cyber/mission-card";
import { pageHead } from "@/lib/metadata";
export const Route = createFileRoute("/simulations/")({
  head: () =>
    pageHead(
      "Defense simulations",
      "Practice network, identity, ransomware and web defense in safe interactive labs.",
    ),
  component: () => (
    <main className="workspace">
      <div className="workspace-header">
        <div>
          <span className="eyebrow">DEFENSE SIMULATIONS</span>
          <h1>Choose your battleground</h1>
          <p>Real decisions. Real lessons. No real-world risk.</p>
        </div>
      </div>
      <div className="mission-grid">
        {missions.map((m) => (
          <MissionCard key={m.id} mission={m} />
        ))}
      </div>
    </main>
  ),
});
