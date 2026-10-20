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
- Admin and roles: admins are read-only via has_role() RLS policies; role rows are managed only by SQL/service role so users cannot self-promote.
