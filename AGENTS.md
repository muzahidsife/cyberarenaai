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
- Keep My Progress presentation in focused summary and achievement components using existing completion records, so visual enhancements never invent activity or change scoring.
- Display learning activity from existing completion records on its own file route; never substitute generated sample activity for real user progress.
- Reuse the themed glass-folder UI for mission selection; keep its artwork browser-painted and its styling in the global design system so SSR and page themes stay consistent.
- Use TanStack Start file routes for every screen and a shared root CyberShell so training progress survives navigation.
- Keep deterministic training content and sandbox-only command parsing in a browser-safe game engine; no terminal command reaches the host or an external network.
- Store each Arena challenge's level in its content record; maintain six ordered challenges per level so numbered ranges stay consistent across selection and play views.
- Signed-in progress reads/writes go through authenticated server functions that take the owner from the verified session, backed by owner-scoped RLS; guests keep in-memory progress only for their visit.
- Every server function touching user data or paid APIs calls requireUser/requireAdmin from src/lib/auth-guards.ts after requireSupabaseAuth, so guards are explicit and testable.
- No passwords in the repository; demo users are created in auth and seeds only assign roles/sample rows.
- Optional OpenAI coaching uses an authenticated server function and server-held credentials; built-in hints never depend on AI availability.
- Coaching has a basic process-local per-user hourly cap, not a distributed quota, because no standard backend limiter exists.
- Admin and roles: admins are read-only via has_role() RLS policies; role rows are managed only by SQL/service role so users cannot self-promote.
