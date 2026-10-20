create index if not exists idx_user_roles_user_id on public.user_roles(user_id);
create index if not exists idx_training_progress_mission_id on public.training_progress(mission_id);
create or replace function public.delete_user_progress() returns trigger language plpgsql security definer set search_path = public
as $$ begin delete from public.training_progress where user_id = old.id; return old; end $$;
revoke execute on function public.delete_user_progress() from public, anon, authenticated;
drop trigger if exists on_auth_user_deleted_progress on auth.users;
create trigger on_auth_user_deleted_progress after delete on auth.users for each row execute function public.delete_user_progress();