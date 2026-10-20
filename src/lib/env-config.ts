// Server-only environment access. Call inside server handlers only.
export function getAiConfig() {
  return {
    apiKey: process.env['OPENAI_API_KEY'] ?? '',
    model: process.env['OPENAI_MODEL'] ?? 'gpt-4.1-mini',
  };
}
