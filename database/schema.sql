-- CyberArena AI full schema. Run on a fresh Supabase (Postgres 15+) project.
-- Access model: every table has RLS enabled; learners can only touch their own rows;
-- admins (via has_role) can read all progress; nobody can grant themselves a role.

-- 1. Roles ---------------------------------------------------------------------
create type public.app_role as enum ('admin', 'user');

create table public.user_roles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  role public.app_role not null,
  created_at timestamptz not null default now(),
  unique (user_id, role)
);
create index if not exists idx_user_roles_user_id on public.user_roles(user_id);

grant select on public.user_roles to authenticated;   -- read-only for users; no insert/update/delete grant
grant all on public.user_roles to service_role;
alter table public.user_roles enable row level security;

create or replace function public.has_role(_user_id uuid, _role public.app_role)
returns boolean language sql stable security definer set search_path = public
as $$ select exists (select 1 from public.user_roles where user_id = _user_id and role = _role) $$;

create policy "Users read own roles" on public.user_roles
  for select to authenticated using (auth.uid() = user_id);
create policy "Admins read all roles" on public.user_roles
  for select to authenticated using (public.has_role(auth.uid(), 'admin'));

-- 2. Training progress -----------------------------------------------------------
-- user_id is the owner (auth.users.id). No FK by platform convention; the trigger below gives cascade cleanup.
create table public.training_progress (
  user_id uuid not null,
  mission_id text not null,
  score integer not null default 0 check (score between 0 and 100),
  completed_at timestamptz not null default now(),
  primary key (user_id, mission_id)
);
create index if not exists idx_training_progress_user_id on public.training_progress(user_id);
create index if not exists idx_training_progress_mission_id on public.training_progress(mission_id);

grant select, insert, update, delete on public.training_progress to authenticated;
grant all on public.training_progress to service_role;
alter table public.training_progress enable row level security;

create policy "training_progress_select_own" on public.training_progress
  for select to authenticated using (auth.uid() = user_id);
create policy "training_progress_insert_own" on public.training_progress
  for insert to authenticated with check (auth.uid() = user_id);
create policy "training_progress_update_own" on public.training_progress
  for update to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "training_progress_delete_own" on public.training_progress
  for delete to authenticated using (auth.uid() = user_id);
create policy "Admins read all progress" on public.training_progress
  for select to authenticated using (public.has_role(auth.uid(), 'admin'));

-- 3. Cascade cleanup when an auth user is deleted ----------------------------------
create or replace function public.delete_user_progress() returns trigger
language plpgsql security definer set search_path = public
as $$ begin delete from public.training_progress where user_id = old.id; return old; end $$;
revoke execute on function public.delete_user_progress() from public, anon, authenticated;

drop trigger if exists on_auth_user_deleted_progress on auth.users;
create trigger on_auth_user_deleted_progress after delete on auth.users
  for each row execute function public.delete_user_progress();
