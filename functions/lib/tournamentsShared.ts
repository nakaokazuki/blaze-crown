import { adminClient, getUserFromRequest, json, type EventEnv } from './eventsShared';

export type TournamentEnv = EventEnv;

export { adminClient, getUserFromRequest, json };

export function randomSlug(length = 12): string {
  const alphabet = 'abcdefghijklmnopqrstuvwxyz0123456789';
  const bytes = crypto.getRandomValues(new Uint8Array(length));
  let out = '';
  for (let i = 0; i < length; i++) out += alphabet[bytes[i] % alphabet.length];
  return out;
}

export async function requireLogin(request: Request, env: TournamentEnv) {
  const user = await getUserFromRequest(request, env);
  if (!user) return { error: json({ error: 'ログインが必要です' }, 401) } as const;
  return { user } as const;
}

type TournamentRow = { id: string; creator_user_id: string; status: string };

export async function loadTournamentBySlug(supabase: NonNullable<ReturnType<typeof adminClient>>, slug: string) {
  const { data, error } = await supabase.from('tournaments').select('*').eq('slug', slug).maybeSingle();
  if (error) return { error: json({ error: error.message }, 500) } as const;
  if (!data) return { error: json({ error: '大会が見つかりません' }, 404) } as const;
  return { tournament: data } as const;
}

export function requireCreator(tournament: TournamentRow, userId: string) {
  if (tournament.creator_user_id !== userId) {
    return { error: json({ error: '作成者のみ操作できます' }, 403) } as const;
  }
  return null;
}

export function publicImageUrl(env: TournamentEnv, imagePath: string | null): string | null {
  if (!imagePath) return null;
  const base = env.PUBLIC_SUPABASE_URL?.replace(/\/$/, '');
  if (!base) return null;
  return `${base}/storage/v1/object/public/tournament-images/${imagePath}`;
}