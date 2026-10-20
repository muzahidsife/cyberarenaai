import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import ContributionSkyline from "@/components/ui/contribution-skyline";
import { useProgress } from "@/components/cyber/progress";
import { pageHead } from "@/lib/metadata";

export const Route = createFileRoute("/activity")({
  head: () =>
    pageHead(
      "Learning activity",
      "Explore your CyberArena learning activity, completed missions and streaks in an interactive yearly skyline.",
    ),
  component: LearningActivity,
});

function LearningActivity() {
  const { records } = useProgress();
  const counts = new Map<string, number>();
  for (const record of records) {
    const date = record.completed_at.slice(0, 10);
    counts.set(date, (counts.get(date) ?? 0) + 1);
  }
  const data = [...counts].map(([date, count]) => ({ date, count }));
  return (
    <main className="workspace activity-workspace">
      <Button asChild variant="ghost" className="activity-back">
        <Link to="/">
          <ArrowLeft />
          Overview
        </Link>
      </Button>
      <div className="workspace-header">
        <div>
          <span className="eyebrow">YOUR LEARNING JOURNEY</span>
          <h1>Your learning activity</h1>
        </div>
      </div>
      <ContributionSkyline
        data={data}
        endDate={new Date()}
        unit="mission"
        unitPlural="missions"
        defaultView="3d"
        footer={null}
      />
      <p className="activity-note">
        {records.length === 0
          ? "No completed missions yet."
          : "Activity reflects the latest completion of each mission and challenge."}
      </p>
    </main>
  );
}
