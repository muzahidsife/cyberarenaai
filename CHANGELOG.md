# Changelog

## 1.1.0
- Security: admin learner data now served by a server function that verifies the admin role (RLS kept as second layer).
- Security: demo password removed from source and docs; optional demo login via VITE_DEMO_* env vars; seed uses a placeholder.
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
