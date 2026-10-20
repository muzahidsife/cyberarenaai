import { describe, it, expect } from "vitest";
import { requireUser, requireAdmin, type AuthedContext } from "@/lib/auth-guards";

const fakeDb = (isAdmin: boolean) =>
  ({ rpc: async () => ({ data: isAdmin, error: null }) }) as unknown as AuthedContext["supabase"];

describe("server auth guards", () => {
  it("rejects a request with no verified user", () => {
    expect(() => requireUser(undefined)).toThrow(/Unauthorized/);
    expect(() => requireUser({ supabase: fakeDb(false) })).toThrow(/Unauthorized/);
  });

  it("returns the verified user id from the session", () => {
    expect(requireUser({ supabase: fakeDb(false), userId: "user-a" })).toBe("user-a");
  });

  it("rejects non-admins from admin data", async () => {
    await expect(requireAdmin({ supabase: fakeDb(false), userId: "user-a" })).rejects.toThrow(/Forbidden/);
  });

  it("allows admins", async () => {
    await expect(requireAdmin({ supabase: fakeDb(true), userId: "admin-1" })).resolves.toBe("admin-1");
  });
});
