// Central, server-only environment access. Call only inside server code.
const REQUIRED = ["SUPABASE_URL", "SUPABASE_PUBLISHABLE_KEY"] as const;
const OPTIONAL = ["OPENAI_API_KEY", "OPENAI_MODEL"] as const;

let validated = false;

/** Checks configuration once per server process and logs anything missing (values are never logged). */
export function validateEnv(): { missingRequired: string[]; missingOptional: string[] } {
  const missingRequired = REQUIRED.filter((k) => !process.env[k]);
  const missingOptional = OPTIONAL.filter((k) => !process.env[k]);
  if (!validated) {
    validated = true;
    if (missingRequired.length) console.error(`[config] Missing required env: ${missingRequired.join(", ")}`);
    if (missingOptional.includes("OPENAI_API_KEY")) console.info("[config] OPENAI_API_KEY not set: AI coaching disabled, built-in hints only.");
  }
  return { missingRequired, missingOptional };
}

export function getAiConfig() {
  validateEnv();
  return {
    apiKey: process.env["OPENAI_API_KEY"] ?? "",
    model: process.env["OPENAI_MODEL"] ?? "gpt-4.1-mini",
  };
}
