# How to set up CyberArena AI

Requirements: Node.js 20+ (or Bun 1.1+), a Supabase project (free tier works), Git.

## 1. Database
1. Create a Supabase project at supabase.com.
2. Open **SQL Editor**, paste and run `database/schema.sql` (tables, roles, row-level security, indexes).
3. Run `database/seed.sql` to create the demo admin account and sample progress:
   - Email: `demo@cyberarena.app` · Password: `CyberDemo#2026` — **change it** in Authentication → Users before going live.
4. In **Authentication → Providers**, enable Email. Optionally enable Google and add your site URL to the redirect list.

## 2. Configure
```bash
cp .env.example .env
```
Fill in the Supabase URL, publishable key, project ref and (optionally) `OPENAI_API_KEY`.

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
Sign in at `/auth` with the demo account (admin). To make another user an admin:
```sql
insert into public.user_roles(user_id, role)
select id, 'admin' from auth.users where email = 'you@example.com';
```
The **Admin** link appears in the top bar for admins; `/admin` is role-protected by RLS.

## Branding changes
- Name/logo: `src/components/cyber/shell.tsx` (brand block) and `src/lib/metadata.ts` (page titles).
- Colors and fonts: design tokens at the top of `src/styles.css`; font link in `src/routes/__root.tsx`.
- Hero copy and imagery: `src/routes/index.tsx`.
- Missions and challenges content: `src/lib/game-data.ts`.
