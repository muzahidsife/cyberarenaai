-- Demo data (admin). BEFORE running, replace CHANGE_ME_DEMO_PASSWORD with your own strong password. Run after schema.sql.
do $$
declare uid uuid := gen_random_uuid();
begin
  if not exists (select 1 from auth.users where email='demo@cyberarena.app') then
    insert into auth.users (instance_id,id,aud,role,email,encrypted_password,email_confirmed_at,raw_app_meta_data,raw_user_meta_data,created_at,updated_at,confirmation_token,recovery_token,email_change_token_new,email_change)
    values ('00000000-0000-0000-0000-000000000000',uid,'authenticated','authenticated','demo@cyberarena.app',extensions.crypt('CHANGE_ME_DEMO_PASSWORD',extensions.gen_salt('bf')),now(),'{"provider":"email","providers":["email"]}','{"full_name":"Demo Analyst"}',now(),now(),'','','','');
    insert into auth.identities (id,user_id,provider_id,identity_data,provider,last_sign_in_at,created_at,updated_at)
    values (gen_random_uuid(),uid,uid::text,jsonb_build_object('sub',uid::text,'email','demo@cyberarena.app','email_verified',true),'email',now(),now(),now());
  end if;
  select id into uid from auth.users where email='demo@cyberarena.app';
  insert into public.user_roles(user_id,role) values (uid,'admin'),(uid,'user') on conflict do nothing;
  insert into public.training_progress(user_id,mission_id,score,completed_at) values
    (uid,'network',92,now()-interval '2 days'),(uid,'account',88,now()-interval '1 day')
  on conflict do nothing;
end $$;