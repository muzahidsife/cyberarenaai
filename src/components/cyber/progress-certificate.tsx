import { useRef, useState } from "react";
import { Award, Download, Lock, ShieldCheck } from "lucide-react";
import { toPng } from "html-to-image";
import type { User } from "@supabase/supabase-js";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { certificateId, certificateStatus } from "@/lib/certificate";

type Rec = { mission_id: string; score: number; completed_at: string };

export function ProgressCertificate({ records, user }: { records: Rec[]; user: User | null }) {
  const ref = useRef<HTMLDivElement>(null);
  const [busy, setBusy] = useState(false);
  const s = certificateStatus(records);
  const meta = user?.user_metadata as { full_name?: string; name?: string } | undefined;
  const name = meta?.full_name ?? meta?.name ?? user?.email?.split("@")[0] ?? "CyberArena Defender";
  const issued = s.issuedAt ?? "2026-01-01T00:00:00.000Z";
  const id = certificateId(user?.id ?? name, issued);
  const date = new Date(issued).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" });

  async function download() {
    if (!ref.current) return;
    setBusy(true);
    try {
      const url = await toPng(ref.current, { pixelRatio: 2, cacheBust: true });
      const a = document.createElement("a");
      a.href = url;
      a.download = `cyberarena-certificate-${id}.png`;
      a.click();
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="cert-section" aria-labelledby="cert-heading">
      <div className="section-heading">
        <div>
          <h2 id="cert-heading">Your certificate</h2>
          <p>Generated automatically when every mission is complete.</p>
        </div>
        <span className="progress-section-detail">{s.earned ? "EARNED" : `${s.completed} OF ${s.total} DONE`}</span>
      </div>
      <div className="cert-layout">
        <div className={`cert-frame ${s.earned ? "" : "is-locked"}`}>
          <div className="cert" ref={ref}>
            <div className="cert-border">
              <div className="cert-top">
                <span className="cert-brand"><ShieldCheck size={18} /> CyberArena AI</span>
                <span className="cert-id">No. {id}</span>
              </div>
              <span className="cert-kicker">CERTIFICATE OF COMPLETION</span>
              <p className="cert-small">This certifies that</p>
              <h3 className="cert-name">{name}</h3>
              <p className="cert-text">
                has completed every defensive simulation and terminal challenge of the
                CyberArena hands-on cybersecurity training program.
              </p>
              <div className="cert-bottom">
                <div><strong>{s.issuedAt ? date : "On completion"}</strong><span>Date issued</span></div>
                <div className="cert-seal"><Award size={30} /><span>{s.average}%</span></div>
                <div><strong>{s.total} missions</strong><span>Average score {s.average}%</span></div>
              </div>
            </div>
          </div>
          {!s.earned && (
            <div className="cert-lock"><Lock size={20} /><span>Locked preview</span></div>
          )}
        </div>
        <aside className="cert-side">
          <span className={`progress-icon ${s.earned ? "lime" : "blue"}`}><Award size={20} /></span>
          <h3>{s.earned ? "Congratulations, defender!" : "Finish all missions to unlock"}</h3>
          <p>
            {s.earned
              ? "Your certificate is ready with your name, score and a unique certificate number."
              : `${s.total - s.completed} missions left. Your certificate will appear here automatically.`}
          </p>
          <Progress value={(s.completed / s.total) * 100} aria-label="Certificate progress" />
          <Button variant="lime" onClick={download} disabled={!s.earned || busy}>
            <Download /> {busy ? "Preparing…" : "Download certificate"}
          </Button>
        </aside>
      </div>
    </section>
  );
}
