import { Link } from "@tanstack/react-router";
import { Check, ChevronRight, Flame } from "lucide-react";
import { Button } from "@/components/ui/button";
import { WEEKDAY_LABELS, currentWeek } from "@/lib/streak";

export function StreakCard({ days }: { days: Set<string> }) {
  const week = currentWeek();
  return (
    <section className="streak-card">
      <div className="panel-top">
        <span>Your learning streak</span>
        <Flame size={17} className="text-warning" />
      </div>
      <div className="streak-number">
        {days.size}
        <small>{days.size === 1 ? "active day" : "active days"}</small>
      </div>
      <div className="week">
        {WEEKDAY_LABELS.map((label, i) => {
          const checked = days.has(week[i] ?? "");
          return (
            <div className="week-day" key={i}>
              <span className={`day-disc ${checked ? "checked" : ""}`}>
                {checked ? <Check size={12} /> : label}
              </span>
              <span>{label}</span>
            </div>
          );
        })}
      </div>
      <div className="streak-view-all">
        <Button variant="ghost" asChild>
          <Link to="/activity">
            View all
            <ChevronRight size={12} />
          </Link>
        </Button>
      </div>
    </section>
  );
}
