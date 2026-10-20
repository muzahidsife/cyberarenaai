# CLAUDE.md — guide for AI coding tools

## Folder map
- `src/routes/` — one file per page (TanStack file routes). `__root.tsx` is the shell.
- `src/components/cyber/` — app UI (shell, progress context, coach, capture).
- `src/components/ui/` — shadcn primitives and visual components (globe, skyline).
- `src/lib/game-data.ts` — missions/challenges content; `game-engine.ts` — sandbox commands and mission rules.
- `src/lib/*.functions.ts` — server functions; each uses `requireSupabaseAuth` + `requireUser`/`requireAdmin` (`auth-guards.ts`).
- `src/lib/progress-queries.ts` — shared progress queries; `env-config.ts` — central env access.
- `database/` — schema.sql + seed.sql; `drizzle/migrations/` — incremental migrations.
- `src/test/` — vitest tests.

## Conventions
- Styling via tokens in `src/styles.css`; no hard-coded colors in components.
- Server secrets only inside server function handlers.
- Roles live in `public.user_roles`; never trust client storage for permissions.

## Commands
`bun install`, `bun run dev`, `bun run build`, `bun run test`.

<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.
<!-- LOVABLE:END -->

## Architecture
- Display learning activity from existing completion records on its own file route; never substitute generated sample activity for real user progress.
- Reuse the themed glass-folder UI for mission selection; keep its artwork browser-painted and its styling in the global design system so SSR and page themes stay consistent.
- Use TanStack Start file routes for every screen and a shared root CyberShell so training progress survives navigation.
- Keep deterministic training content and sandbox-only command parsing in a browser-safe game engine; no terminal command reaches the host or an external network.
- Store signed-in progress in Cloud with owner-scoped RLS; unsigned guests keep in-memory progress only for their visit.
- Optional OpenAI coaching uses an authenticated server function and server-held credentials; built-in hints never depend on AI availability.
- Coaching has a basic process-local per-user hourly cap, not a distributed quota, because no standard backend limiter exists.
