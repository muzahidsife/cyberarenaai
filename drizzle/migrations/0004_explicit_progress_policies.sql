drop policy if exists "Own progress" on public.training_progress;
create policy "training_progress_select_own" on public.training_progress for select to authenticated using (auth.uid() = user_id);
create policy "training_progress_insert_own" on public.training_progress for insert to authenticated with check (auth.uid() = user_id);
create policy "training_progress_update_own" on public.training_progress for update to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "training_progress_delete_own" on public.training_progress for delete to authenticated using (auth.uid() = user_id);
drop index if exists public.training_progress_user_idx;
create index if not exists idx_training_progress_user_id on public.training_progress(user_id);