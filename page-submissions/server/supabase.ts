import { createClient, type SupabaseClient } from '@supabase/supabase-js';

export type PageSubmissionEnv = {
  PUBLIC_SUPABASE_URL: string;
  SUPABASE_SERVICE_ROLE_KEY: string;
  TURNSTILE_SECRET_KEY?: string;
  PUBLIC_SUPABASE_ANON_KEY?: string;
  EVENT_ADMIN_EMAILS?: string;
};

export function serviceClient(env: PageSubmissionEnv): SupabaseClient | null {
  if (!env.PUBLIC_SUPABASE_URL || !env.SUPABASE_SERVICE_ROLE_KEY) return null;
  return createClient(env.PUBLIC_SUPABASE_URL, env.SUPABASE_SERVICE_ROLE_KEY, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}