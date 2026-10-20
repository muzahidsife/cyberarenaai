-- Demo data. Run after schema.sql.
-- No password is stored in this file. First create the demo user yourself:
--   Supabase → Authentication → Users → "Add user" → email demo@cyberarena.app,
--   a strong password of your choice, "Auto confirm user" on.
-- Then run this script: it makes that user an admin and adds two sample results.
do $$
declare uid uuid;
begin
  select id into uid from auth.users where email = 'demo@cyberarena.app';
  if uid is null then
    raise notice 'Demo user demo@cyberarena.app not found. Create it in Authentication → Users first.';
    return;
  end if;
  insert into public.user_roles (user_id, role) values (uid, 'admin'), (uid, 'user') on conflict do nothing;
  insert into public.training_progress (user_id, mission_id, score, completed_at) values
    (uid, 'network', 92, now() - interval '2 days'),
    (uid, 'account', 88, now() - interval '1 day')
  on conflict do nothing;
end $$;
