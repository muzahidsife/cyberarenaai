# Changelog

## 1.2.0
- Security: progress reads and saves moved to authenticated server functions; the owner is always the verified session user (client never sends a user id).
- Security: explicit `requireUser` / `requireAdmin` guards (src/lib/auth-guards.ts) in every server function, with unit tests.
- Security: no password anywhere in the project; demo user is created in Supabase Auth, seed only assigns roles and sample data.
- Database: separate select/insert/update/delete RLS policies on training_progress; explicit idx_training_progress_user_id; score range check.
- Structure: all route files formatted; terminal commands and mission rules are data-driven maps; new streak helpers, stats/streak/challenge cards and useLabState hook; shared progress queries; central env validation.
- Dependencies: drizzle pinned to exact versions; DEPENDENCIES.md documents Vite 8, Nitro 3 beta, rolldown override and TanStack version lines.

## 1.1.0
- Security: admin learner data now served by a server function that verifies the admin role (RLS kept as second layer).
- Security: demo password removed from source and docs.
- Database: indexes on user_roles.user_id and training_progress.mission_id; progress cleanup trigger on user deletion.
- Structure: game engine/validation split from content; terminal, command guide, flag form, auth context and error pages extracted; shared env config and rate limiter.
- Docs: prerequisites, migration steps, db:push/db:migrate scripts, engines field.

## 1.0.0 — 2026-10-20
- Four defensive simulations and six sandboxed terminal challenges
- XP, badges, learning streak and 3D activity skyline
- Personal dashboard, email/password and Google sign-in, demo account
- Role-protected admin learner overview
- Optional AI coaching and screenshot "Capture & understand"
- Database schema, seed data, Docker and VPS setup guides
