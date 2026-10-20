# CyberArena AI

A gamified web app that teaches cybersecurity through short, practical missions instead of dry theory. Learners work through realistic attack scenarios in a safe sandbox, build defensive instincts, and track growth with XP, badges and learning streaks.

**Who it's for:** schools, bootcamps, training providers and companies running security-awareness programs.

## Features
- 4 interactive defense simulations (network, account takeover, ransomware, web app)
- 6 ethical-hacking terminal challenges in a fully virtual sandbox, with a command guide
- XP, badges, learning streak and an interactive 3D activity skyline
- Personal learner dashboard; email/password and Google sign-in
- Role-protected admin learner overview (`/admin`)
- Optional AI coach and "Capture & understand" screenshot help (works without AI too)
- Responsive glass-style UI, SEO metadata on every page

## Demo login
Live demo: sign in with the demo login shown in the Vibe96 bar. For your own install, create `demo@cyberarena.app` in Supabase Auth with your own password, then run `database/seed.sql` (makes it an admin). No password ships with this project.

## Tech stack
TanStack Start (React 19, TypeScript, Vite), Tailwind CSS v4, Supabase (Postgres, Auth, RLS).

## Screenshots
See `docs/screenshots/`.

## Setup
See [HowToSetup.md](HowToSetup.md). Database scripts are in `database/`.

## Security
- All user data goes through authenticated server functions with explicit guards (`src/lib/auth-guards.ts`); progress owners come from the verified session only.
- `/admin` data requires `has_role(user,'admin')`, checked on the server.
- Row-level security repeats the same rules in the database (own rows only; admins read all).
- AI keys stay server-side, with per-user hourly limits.
- Dependency notes: [DEPENDENCIES.md](DEPENDENCIES.md).

## License
See [LICENSE-NOTE.md](LICENSE-NOTE.md).

