// Explicit server-side guards. Every server function that touches user data or paid APIs
// runs behind `requireSupabaseAuth` (which verifies the bearer JWT) AND calls one of these.
import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";

export type AuthedContext = { supabase: SupabaseClient<Database>; userId: string };

/** Throws unless the request carries a verified user session. Returns the verified user id. */
export function requireUser(context: Partial<AuthedContext> | undefined): string {
  if (!context?.userId || !context.supabase) throw new Error("Unauthorized: sign in required");
  return context.userId;
}

/** Throws unless the verified user has the admin role (checked in the database via has_role). */
export async function requireAdmin(context: AuthedContext): Promise<string> {
  const userId = requireUser(context);
  const { data, error } = await context.supabase.rpc("has_role", {
    _user_id: userId,
    _role: "admin",
  });
  if (error || data !== true) throw new Error("Forbidden: admin role required");
  return userId;
}
