import type { ReactNode } from "react";
import { Medal, Target, Zap } from "lucide-react";

function StatCard({ icon, value, label }: { icon: ReactNode; value: ReactNode; label: string }) {
  return (
    <div className="stat-card">
      <span className="stat-icon">{icon}</span>
      <div>
        <strong>{value}</strong>
        <p>{label}</p>
      </div>
    </div>
  );
}

const pad = (n: number) => String(n).padStart(2, "0");

export function StatsRow({
  completed,
  xp,
  badges,
}: {
  completed: number;
  xp: number;
  badges: number;
}) {
  return (
    <div className="stats-row">
      <StatCard
        icon={<Target size={20} />}
        value={
          <>
            {pad(completed)}
            <span className="text-sm text-muted-foreground"> / 10</span>
          </>
        }
        label="Missions completed"
      />
      <StatCard icon={<Zap size={20} />} value={xp.toLocaleString()} label="Total XP earned" />
      <StatCard icon={<Medal size={20} />} value={pad(badges)} label="Badges unlocked" />
    </div>
  );
}
