import { useEffect, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowUpRight, ShieldCheck, Terminal, ChevronRight, Zap } from "lucide-react";
import { Button } from "@/components/ui/button";
import { missions } from "@/lib/game-data";
import { activeDays } from "@/lib/streak";
import { MissionCard } from "@/components/cyber/mission-card";
import { useProgress } from "@/components/cyber/progress";
import { StatsRow } from "@/components/cyber/stats-row";
import { StreakCard } from "@/components/cyber/streak-card";
import { GlobeCdn } from "@/components/ui/cobe-globe-cdn";

const TITLE = "CyberArena AI — Your defense starts here";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: TITLE },
      {
        name: "description",
        content:
          "Build real cybersecurity skills with safe hands-on defense simulations and ethical hacking challenges.",
      },
      { property: "og:title", content: TITLE },
      {
        property: "og:description",
        content: "Your personal arena for hands-on cybersecurity learning.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Overview,
});

function Overview() {
  const { records, user } = useProgress();
  const xp = records.reduce((sum, r) => sum + r.score, 0);
  const badges = Math.min(
    4,
    records.filter((r) => missions.some((m) => m.id === r.mission_id)).length,
  );
  const firstName = user?.user_metadata?.["full_name"]?.split(" ")[0] ?? "defender";

  return (
    <main>
      <div className="page-heading">
        <div>
          <h1>
            Good to see you, {firstName} <span className="text-xl">✳</span>
          </h1>
          <p>A little practice today. A stronger defense tomorrow.</p>
        </div>
        <div className="sandbox-label">
          <span className="status-dot" />
          Your sandbox is ready
        </div>
      </div>

      <div className="overview-grid">
        <div>
          <HeroBand />
          <StatsRow completed={records.length} xp={xp} badges={badges} />
        </div>
        <aside className="side-stack">
          <StreakCard days={activeDays(records.map((r) => r.completed_at))} />
          <ArenaTeaser />
        </aside>
      </div>

      <section>
        <div className="section-heading">
          <div>
            <h2>Choose your battleground</h2>
            <p>Four ways to put your defense skills to the test.</p>
          </div>
          <Button variant="ghost" asChild className="text-xs">
            <Link to="/simulations">
              Explore simulations
              <ChevronRight size={13} />
            </Link>
          </Button>
        </div>
        <div className="mission-grid">
          {missions.map((m) => (
            <MissionCard key={m.id} mission={m} />
          ))}
        </div>
      </section>
    </main>
  );
}

function HeroBand() {
  return (
    <section className="hero-band">
      <div className="hero-copy">
        <span className="eyebrow">
          <ShieldCheck size={11} /> YOUR CYBERSECURITY PLAYGROUND
        </span>
        <h2>
          Your defense
          <br />
          starts here.
        </h2>
        <p>
          Real-world threats. Hands-on missions.
          <br />
          Build the instincts that make a great defender.
        </p>
        <Button asChild variant="lime" className="hero-cta h-auto">
          <Link to="/simulations/$id" params={{ id: "network" }}>
            Start your first mission
            <span className="arrow-disc">
              <ArrowUpRight size={18} />
            </span>
          </Link>
        </Button>
        <div className="hero-bottom">
          <span>
            <ShieldCheck size={12} />
            100% safe environment
          </span>
          <span>
            <Zap size={12} />
            AI-guided learning
          </span>
        </div>
      </div>
      <HeroGlobe />
    </section>
  );
}

function ArenaTeaser() {
  return (
    <section className="arena-teaser">
      <span className="eyebrow">
        <Terminal size={11} /> ETHICAL HACKING ARENA
      </span>
      <h3>
        Think like a hacker.
        <br />
        Act like a hero.
      </h3>
      <p>
        Six challenges. One terminal.
        <br />
        How far can you go?
      </p>
      <Terminal className="terminal-glyph" size={62} strokeWidth={1.5} />
      <Button variant="ghost" asChild className="mini-link h-auto p-0">
        <Link to="/arena">
          Enter the arena
          <ArrowUpRight size={13} />
        </Link>
      </Button>
    </section>
  );
}

// The globe uses WebGL, so it renders only after hydration.
function HeroGlobe() {
  const [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);
  return (
    <div className="hero-globe" aria-label="Interactive globe of defense nodes">
      {ready && <GlobeCdn className="w-full max-w-[340px]" />}
    </div>
  );
}
