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
`demo@cyberarena.app` with the password you set in `database/seed.sql` (admin)

## Tech stack
TanStack Start (React 19, TypeScript, Vite), Tailwind CSS v4, Supabase (Postgres, Auth, RLS).

## Screenshots
See `docs/screenshots/`.

## Setup
See [HowToSetup.md](HowToSetup.md). Database scripts are in `database/`.

## Security
Every table uses row-level security: learners read/write only their own progress; admin read access is granted through the `user_roles` table and `has_role()` function. AI keys stay server-side.

## License
See [LICENSE-NOTE.md](LICENSE-NOTE.md).

