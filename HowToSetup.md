# How to set up CyberArena AI

## Prerequisites
- Bun >= 1.1 (or Node.js >= 20 with npm)
- A Supabase project (Postgres 15+, free tier works)
- Git; Docker 24+ only if you use the Docker target

## 1. Database (pick ONE of A or B, then do step C)
**A. One script (simplest):** in Supabase → **SQL Editor**, run `database/schema.sql`. It creates the tables, roles, row-level security, indexes and the cleanup trigger.

**B. Migrations:** set `LOVABLE_DB_MIGRATION_URL` to your database connection string and run `bun run db:migrate`. This applies `drizzle/migrations/0000`–`0004` in order and ends in the same state as `schema.sql`.

**C. Demo account (no password is shipped in this project):**
1. Supabase → **Authentication → Users → Add user**: email `demo@cyberarena.app`, a strong password you choose, "Auto confirm user" on. Supabase hashes the password for you.
2. Run `database/seed.sql` in the SQL Editor. It makes that user an admin and adds two sample results. (Migration `0002_seed_demo_account.sql` does the same thing if you used option B.)
3. Before going live, change or delete the demo account.

Then in **Authentication → Providers**, enable Email. Optionally enable Google and add your site URL to the redirect list.

## 2. Configure
```bash
cp .env.example .env
```
Fill in the Supabase URL, publishable key, project ref and (optionally) `OPENAI_API_KEY`. On start the server logs any missing settings (never their values).

Secrets stay on the server: the OpenAI key is read only inside server functions. If you add scheduled jobs, rotate `LOVABLE_CRON_SECRET` regularly and restrict callers by IP at your reverse proxy.

## Target A — VPS (Ubuntu 22.04+)
```bash
sudo apt update && sudo apt install -y git nginx
curl -fsSL https://bun.sh/install | bash && source ~/.bashrc
git clone <your-repo> cyberarena && cd cyberarena/Project
cp .env.example .env   # edit values
bun install --frozen-lockfile
bun run build
PORT=3000 bun run preview --host 0.0.0.0 --port 3000
```
Keep it running with `pm2` (`npm i -g pm2 && pm2 start "bun run preview --host 0.0.0.0 --port 3000" --name cyberarena`) and proxy Nginx `location / { proxy_pass http://127.0.0.1:3000; }`. Add HTTPS with `certbot --nginx`.

## Target B — Docker
`docker-compose.yml` sits in the archive root (next to `Project/`) and also inside `Project/`.
```bash
cp Project/.env.example Project/.env   # edit values
docker compose up -d --build           # run from the archive root (or from inside Project/)
```
Open http://localhost:3000.

## Local development
```bash
bun install
bun run dev        # http://localhost:8080
bun run test       # unit tests (game engine, routing, server auth guards)
```

## Access control (how it is enforced)
- Every server function that reads or writes user data uses `requireSupabaseAuth` (verifies the session token) and then `requireUser` / `requireAdmin` from `src/lib/auth-guards.ts`.
- Progress is saved by `saveMyProgress` (`src/lib/progress.functions.ts`): the owner is always the verified session user; the browser never sends a user id.
- `/admin` data comes from `fetchLearnerProgress`, which checks `has_role(user, 'admin')` in the database before returning anything.
- Row-level security repeats these rules in the database (select/insert/update/delete own rows; admins read all).

## First admin login
Sign in at `/auth` with the demo account. To make another user an admin:
```sql
insert into public.user_roles(user_id, role)
select id, 'admin' from auth.users where email = 'you@example.com';
```

## Branding changes
- Name/logo: `src/components/cyber/shell.tsx` (brand block) and `src/lib/metadata.ts` (page titles).
- Colors and fonts: design tokens at the top of `src/styles.css`; font link in `src/routes/__root.tsx`.
- Hero copy and imagery: `src/routes/index.tsx`.
- Missions and challenges content: `src/lib/game-data.ts`; terminal sandbox commands: `src/lib/game-engine.ts`.
