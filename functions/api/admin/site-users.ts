import { adminClient, json, requireEventAdmin, type EventEnv } from '../../lib/eventsShared';
import { SITE_USERNAME_META_KEY } from '../../lib/siteUsername';

type Env = EventEnv;

export async function onRequest(context: { request: Request; env: Env }): Promise<Response> {
  if (context.request.method !== 'GET') {
    return json({ error: 'Method not allowed' }, 405);
  }

  const auth = await requireEventAdmin(context.request, context.env);
  if ('error' in auth) return auth.error;

  const supabase = adminClient(context.env);
  if (!supabase) {
    return json({ error: 'Supabase が未設定です' }, 500);
  }

  const { data, error } = await supabase.auth.admin.listUsers({ page: 1, perPage: 1000 });
  if (error) {
    return json({ error: error.message }, 500);
  }

  const users = (data.users ?? [])
    .filter((u) => u.last_sign_in_at)
    .map((u) => {
      const meta = u.user_metadata as Record<string, unknown> | undefined;
      const raw = meta?.[SITE_USERNAME_META_KEY];
      const siteUsername = typeof raw === 'string' ? raw.trim() : '';
      return {
        id: u.id,
        email: u.email ?? '',
        site_username: siteUsername,
        last_sign_in_at: u.last_sign_in_at,
      };
    })
    .sort((a, b) => {
      const ta = a.last_sign_in_at ? Date.parse(a.last_sign_in_at) : 0;
      const tb = b.last_sign_in_at ? Date.parse(b.last_sign_in_at) : 0;
      return tb - ta;
    });

  return json({ users });
}