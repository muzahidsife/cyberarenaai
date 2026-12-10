import { describe, it, expect } from "vitest";
import { missions, challenges } from "@/lib/game-data";
import { applyAction, runCommand, resolvePath } from "@/lib/game-engine";
import { validateAnswer } from "@/lib/game-validation";
describe("Defense simulations", () => {
  for (const mission of missions) {
    it(`completes ${mission.id} through ordered actions`, () => {
      let completed: string[] = [];
      for (const a of mission.actions.filter((a) => !a.unsafe)) {
        const result = applyAction(mission, completed, a.id);
        expect(result.penalty).toBe(0);
        completed = result.completed;
      }
      expect(completed).toHaveLength(4);
    });
    it(`penalizes unsafe and out-of-order ${mission.id} actions`, () => {
      const unsafe = mission.actions.find((a) => a.unsafe);
      expect(applyAction(mission, [], unsafe?.id ?? "").penalty).toBe(15);
      expect(applyAction(mission, [], mission.actions[1]?.id ?? "").penalty).toBe(5);
    });
  }
});
describe("Safe terminal", () => {
  const first = challenges[0];
  it("keeps six challenges in each requested level", () => {
    expect(challenges).toHaveLength(12);
    expect(challenges.slice(0, 6).map((challenge) => challenge.level)).toEqual([1, 1, 1, 1, 1, 1]);
    expect(challenges.slice(6, 12).map((challenge) => challenge.level)).toEqual([2, 2, 2, 2, 2, 2]);
    expect(challenges[5]?.id).toBe("headers");
    expect(challenges[6]?.id).toBe("incident-correlation");
    expect(challenges[11]?.id).toBe("mailbox-audit");
  });
  it("keeps every advanced answer in the isolated training files", () => {
    for (const challenge of challenges.filter((item) => item.level === 2)) {
      expect(
        Object.values(challenge.files).some((file) =>
          file.toLowerCase().includes(challenge.answer.toLowerCase()),
        ),
      ).toBe(true);
    }
  });
  it("normalizes paths inside virtual root", () => {
    expect(resolvePath("/", "../../etc")).toBe("/etc");
  });
  it("navigates and reads the first flag", () => {
    if (!first) throw Error("Missing challenge");
    const cd = runCommand("cd docs", "/home/analyst", first.files);
    expect(cd.cwd).toBe("/home/analyst/docs");
    expect(runCommand("cat welcome.txt", cd.cwd, first.files).output).toContain(first.answer);
  });
  it("reveals hidden files only with -a", () => {
    const c = challenges[1];
    if (!c) throw Error("Missing");
    expect(runCommand("ls", "/home/analyst", c.files).output).not.toContain(".secret");
    expect(runCommand("ls -a", "/home/analyst", c.files).output).toContain(".secret");
  });
  it("filters auth evidence", () => {
    const c = challenges[2];
    if (!c) throw Error("Missing");
    expect(
      runCommand("grep suspicious /var/log/auth.log", "/home/analyst", c.files).output,
    ).toContain(c.answer);
  });
  it("rejects external curl and shell operators", () => {
    expect(runCommand("curl https://example.com", "/", {}).output).toContain("disabled");
    expect(runCommand("ls; cat /etc/passwd", "/", {}).output).toContain("disabled");
    expect(runCommand("curl https://lab.local.evil.com", "/", {}).output).toContain("disabled");
  });
  for (const c of challenges)
    it(`deterministically validates ${c.id}`, () => {
      expect(validateAnswer(c, c.answer)).toBe(true);
      expect(validateAnswer(c, "wrong")).toBe(false);
    });
  it("retrieves lab-only web resources", () => {
    const c = challenges[4];
    if (!c) throw Error("Missing");
    expect(runCommand("curl https://lab.local/training-vault", "/", c.files).output).toBe(c.answer);
  });
});
