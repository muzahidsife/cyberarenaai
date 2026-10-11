CREATE TABLE public.training_progress (user_id uuid NOT NULL, mission_id text NOT NULL, score integer NOT NULL DEFAULT 0, completed_at timestamptz NOT NULL DEFAULT now(), PRIMARY KEY (user_id, mission_id));
GRANT SELECT, INSERT, UPDATE, DELETE ON public.training_progress TO authenticated;
GRANT ALL ON public.training_progress TO service_role;
ALTER TABLE public.training_progress ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Own progress" ON public.training_progress FOR ALL TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);