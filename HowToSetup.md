# How to set up CyberArena AI

## Prerequisites
- Bun >= 1.1 (or Node.js >= 20 with npm)
- A Supabase project (Postgres 15+, free tier works)
- Git; Docker 24+ only if you use the Docker target

## 1. Database
1. Create a Supabase project.
2. Open **SQL Editor**, paste and run `database/schema.sql` (tables, roles, row-level security, indexes, cleanup trigger).
3. Open `database/seed.sql`, replace `CHANGE_ME_DEMO_PASSWORD` with your own strong password, then run it. It creates the demo admin `demo@cyberarena.app` and sample progress.
   - **IMPORTANT:** use a unique password and change or delete the demo account in Authentication → Users before going live.
4. Alternative to steps 2–3: apply the incremental migrations in `drizzle/migrations/` in order (`bun run db:migrate`, with `LOVABLE_DB_MIGRATION_URL` set to your database URL). Migration `0002_seed_demo_account.sql` creates the demo account — edit its password placeholder first.
5. In **Authentication → Providers**, enable Email. Optionally enable Google and add your site URL to the redirect list.

## 2. Configure
```bash
cp .env.example .env
```
Fill in the Supabase URL, publishable key, project ref and (optionally) `OPENAI_API_KEY`. `VITE_DEMO_EMAIL` / `VITE_DEMO_PASSWORD` are optional and only enable a "Fill demo login" button.

Secrets stay on the server: OpenAI keys are read only inside server functions. If you use scheduled jobs, rotate `LOVABLE_CRON_SECRET` regularly and restrict callers by IP at your reverse proxy.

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
```bash
cd Project
cp .env.example .env   # edit values
docker compose up -d --build
```
Open http://localhost:3000.

## Local development
```bash
bun install
bun run dev        # http://localhost:8080
bun run test       # unit tests
```

## First admin login
Sign in at `/auth` with the demo account and the password you chose. To make another user an admin:
```sql
insert into public.user_roles(user_id, role)
select id, 'admin' from auth.users where email = 'you@example.com';
```
The **Admin** link appears for admins. `/admin` data is served by a server function that verifies the admin role, with row-level security as a second layer.

## Branding changes
- Name/logo: `src/components/cyber/shell.tsx` (brand block) and `src/lib/metadata.ts` (page titles).
- Colors and fonts: design tokens at the top of `src/styles.css`; font link in `src/routes/__root.tsx`.
- Hero copy and imagery: `src/routes/index.tsx`.
- Missions and challenges content: `src/lib/game-data.ts`; terminal sandbox logic: `src/lib/game-engine.ts`.
