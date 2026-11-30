import { describe, expect, it } from "vitest";
import { certificateStatus } from "@/lib/certificate";
import { missions, challenges } from "@/lib/game-data";

const all = [...missions, ...challenges].map((m, i) => ({
  mission_id: m.id, score: 80, completed_at: `2026-01-${String(i + 1).padStart(2, "0")}T00:00:00Z`,
}));

describe("certificate", () => {
  it("is locked until every mission is completed", () => {
    expect(certificateStatus(all.slice(1)).earned).toBe(false);
  });
  it("is earned when all missions are completed", () => {
    const s = certificateStatus(all);
    expect(s.earned).toBe(true);
    expect(s.average).toBe(80);
  });
});
