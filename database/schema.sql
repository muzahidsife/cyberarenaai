-- CyberArena AI full schema. Run on a fresh Supabase (Postgres 15+) project.
CREATE TABLE public.training_progress (user_id uuid NOT NULL, mission_id text NOT NULL, score integer NOT NULL DEFAULT 0, completed_at timestamptz NOT NULL DEFAULT now(), PRIMARY KEY (user_id, mission_id));
GRANT SELECT, INSERT, UPDATE, DELETE ON public.training_progress TO authenticated;
GRANT ALL ON public.training_progress TO service_role;
ALTER TABLE public.training_progress ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Own progress" ON public.training_progress FOR ALL TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
create type public.app_role as enum ('admin','user');
create table public.user_roles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade not null,
  role public.app_role not null,
  created_at timestamptz not null default now(),
  unique (user_id, role)
);
grant select on public.user_roles to authenticated;
grant all on public.user_roles to service_role;
alter table public.user_roles enable row level security;
create or replace function public.has_role(_user_id uuid, _role public.app_role)
returns boolean language sql stable security definer set search_path = public
as $$ select exists (select 1 from public.user_roles where user_id=_user_id and role=_role) $$;
create policy "Users read own roles" on public.user_roles for select to authenticated using (auth.uid() = user_id);
create policy "Admins read all roles" on public.user_roles for select to authenticated using (public.has_role(auth.uid(),'admin'));
create policy "Admins read all progress" on public.training_progress for select to authenticated using (public.has_role(auth.uid(),'admin'));
create index if not exists training_progress_user_idx on public.training_progress(user_id);-- Indexes for per-user and per-mission lookups. user_roles.user_id cascades on user deletion (see above).
create index if not exists idx_user_roles_user_id on public.user_roles(user_id);
create index if not exists idx_training_progress_mission_id on public.training_progress(mission_id);
-- training_progress.user_id intentionally has no FK to auth.users (platform rule); this trigger gives the same cascade cleanup.
create or replace function public.delete_user_progress() returns trigger language plpgsql security definer set search_path = public
as $$ begin delete from public.training_progress where user_id = old.id; return old; end $$;
drop trigger if exists on_auth_user_deleted_progress on auth.users;
create trigger on_auth_user_deleted_progress after delete on auth.users for each row execute function public.delete_user_progress();
