import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ArrowUpRight,
  CheckCircle2,
  Clock3,
  Search,
  ShieldCheck,
  SlidersHorizontal,
  Terminal,
  Trophy,
} from "lucide-react";
import { useProgress } from "@/components/cyber/progress";
import { ProgressOverview, ProgressSkills } from "@/components/cyber/progress-overview";
import { ProgressCertificate } from "@/components/cyber/progress-certificate";
import { ProgressAchievements } from "@/components/cyber/progress-achievements";
import { missions, challenges } from "@/lib/game-data";
import { pageHead } from "@/lib/metadata";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export const Route = createFileRoute("/progress")({
  head: () =>
    pageHead(
      "My Progress",
      "Explore your CyberArena training progress, skill coverage, earned achievements and personal mission scores.",
    ),
  component: MyProgress,
});

function MyProgress() {
  const { records, user } = useProgress();
  const [filter, setFilter] = useState("all");
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState("curriculum");
  const done = new Set(records.map((r) => r.mission_id));
  const badgeCount = missions.filter((m) => done.has(m.id)).length;
  const items = [
    ...missions.map((m) => ({
      id: m.id,
      title: m.title,
      topic: m.category,
      type: "simulation" as const,
    })),
    ...challenges.map((c) => ({
      id: c.id,
      title: c.title,
      topic: c.topic,
      type: "challenge" as const,
    })),
  ]
    .map((m) => ({ ...m, record: records.find((r) => r.mission_id === m.id) }))
    .filter(
      (m) =>
        (filter === "all" || (filter === "completed" ? Boolean(m.record) : !m.record)) &&
        `${m.title} ${m.topic}`.toLowerCase().includes(query.toLowerCase()),
    );
  if (sort === "score") items.sort((a, b) => (b.record?.score ?? -1) - (a.record?.score ?? -1));
  if (sort === "recent")
    items.sort((a, b) =>
      (b.record?.completed_at ?? "").localeCompare(a.record?.completed_at ?? ""),
    );

  return (
    <main className="workspace progress-workspace">
      <header className="workspace-header progress-page-header">
        <div>
          <span className="progress-kicker">
            <Trophy size={12} /> YOUR LEARNING JOURNEY
          </span>
          <h1>
            My Progress<span className="progress-heading-dot">.</span>
          </h1>
          <p>A clear picture of how far you’ve come.</p>
        </div>
        <Button variant="round" asChild>
          <Link to="/activity">
            <Clock3 /> Learning activity <ArrowUpRight />
          </Link>
        </Button>
      </header>
      <ProgressOverview records={records} />
      {!user && (
        <div className="progress-guest-note">
          <ShieldCheck size={16} />
          <span>Your progress stays with you for this visit.</span>
          <Button variant="link" asChild>
            <Link to="/auth">
              Sign in to keep it <ArrowUpRight />
            </Link>
          </Button>
        </div>
      )}
      <ProgressOverviewHeading
        title="Your skill coverage"
        description="Two tracks. One stronger defender."
        detail="TRAINING TRACKS"
      />
      <ProgressSkills records={records} />
      <ProgressOverviewHeading
        title="The badge collection"
        description="A little recognition for every defense mastered."
        detail={`${badgeCount} OF ${missions.length} EARNED`}
      />
      <ProgressAchievements completedIds={done} />
      <ProgressCertificate records={records} user={user} />
      <section className="progress-record-section" aria-labelledby="mission-record-heading">
        <div className="section-heading">
          <div>
            <h2 id="mission-record-heading">Mission record</h2>
            <p>Your scores, your next steps, your personal bests.</p>
          </div>
          <span className="progress-section-detail">
            {missions.length + challenges.length} MISSIONS
          </span>
        </div>
        <div className="progress-record-toolbar">
          <Tabs value={filter} onValueChange={setFilter}>
            <TabsList aria-label="Filter missions">
              <TabsTrigger value="all">All</TabsTrigger>
              <TabsTrigger value="completed">Completed</TabsTrigger>
              <TabsTrigger value="remaining">Remaining</TabsTrigger>
            </TabsList>
          </Tabs>
          <div className="progress-record-controls">
            <div className="progress-search">
              <Search size={15} />
              <Input
                aria-label="Search mission record"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Find a mission…"
              />
            </div>
            <Select value={sort} onValueChange={setSort}>
              <SelectTrigger aria-label="Sort mission record" className="progress-sort">
                <SlidersHorizontal size={14} />
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="curriculum">Training order</SelectItem>
                <SelectItem value="recent">Most recent</SelectItem>
                <SelectItem value="score">Highest score</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
        <div className="progress-record-list">
          <div className="progress-record-labels">
            <span>MISSION / SKILL</span>
            <span>STATUS</span>
            <span>BEST SCORE</span>
            <span>LAST COMPLETED</span>
            <span />
          </div>
          {items.map((item) => (
            <article className="progress-record-row" key={item.id}>
              <div className="progress-record-title">
                <span className={`progress-icon ${item.type === "simulation" ? "blue" : "lime"}`}>
                  {item.type === "simulation" ? <ShieldCheck size={18} /> : <Terminal size={18} />}
                </span>
                <div>
                  <h3>{item.title}</h3>
                  <p>{item.topic}</p>
                </div>
              </div>
              <span className={`progress-record-status ${item.record ? "complete" : ""}`}>
                {item.record ? <CheckCircle2 size={13} /> : <Clock3 size={13} />}
                {item.record ? "Completed" : "Not started"}
              </span>
              <span className="progress-record-score">
                {item.record ? (
                  <>
                    <strong>{item.record.score}</strong>
                    <small> / 100</small>
                  </>
                ) : (
                  <span>—</span>
                )}
              </span>
              <span className="progress-record-date">
                {item.record
                  ? new Date(item.record.completed_at).toLocaleDateString("en-US", {
                      month: "short",
                      day: "numeric",
                      year: "numeric",
                    })
                  : "—"}
              </span>
              <Button asChild variant="ghost" size="icon">
                {item.type === "simulation" ? (
                  <Link
                    to="/simulations/$id"
                    params={{ id: item.id }}
                    aria-label={`${item.record ? "Replay" : "Start"} ${item.title}`}
                  >
                    <ArrowUpRight />
                  </Link>
                ) : (
                  <Link
                    to="/arena/$id"
                    params={{ id: item.id }}
                    aria-label={`${item.record ? "Replay" : "Start"} ${item.title}`}
                  >
                    <ArrowUpRight />
                  </Link>
                )}
              </Button>
            </article>
          ))}
          {!items.length && (
            <div className="progress-no-results">
              <Search size={24} />
              <h3>
                {query
                  ? "No matching missions"
                  : filter === "completed"
                    ? "Your first win is still ahead"
                    : "Every mission completed"}
              </h3>
              <p>
                {query
                  ? "Try another mission or skill name."
                  : filter === "completed"
                    ? "Choose a remaining mission to start your record."
                    : "Revisit a mission to sharpen your skills."}
              </p>
              <Button
                variant="ghost"
                onClick={() => {
                  setQuery("");
                  setFilter("all");
                }}
              >
                Show all missions
              </Button>
            </div>
          )}
        </div>
      </section>
    </main>
  );
}

function ProgressOverviewHeading({
  title,
  description,
  detail,
}: {
  title: string;
  description: string;
  detail: string;
}) {
  return (
    <div className="section-heading">
      <div>
        <h2>{title}</h2>
        <p>{description}</p>
      </div>
      <span className="progress-section-detail">{detail}</span>
    </div>
  );
}
