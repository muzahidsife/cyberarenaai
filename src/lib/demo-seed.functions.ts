import { createServerFn } from '@tanstack/react-start';
export const seedDemoUser = createServerFn({ method: 'POST' }).handler(async () => {
  const { supabaseAdmin } = await import('@/integrations/supabase/client.server');
  const { data, error } = await supabaseAdmin.auth.admin.createUser({ email: 'demo@cyberarena.app', password: 'CyberDemo#2026', email_confirm: true, user_metadata: { full_name: 'Demo Analyst' } });
  return { id: data.user?.id ?? null, error: error?.message ?? null };
});
