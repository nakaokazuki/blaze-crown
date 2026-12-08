import { adminClient, json } from '../../lib/eventsShared';
import {
  randomSlug,
  requireLogin,
  publicImageUrl,
  type TournamentEnv,
} from '../../lib/tournamentsShared';

export async function onRequestGet(context: { request: Request; env: TournamentEnv }) {
  const supabase = adminClient(context.env);
  if (!supabase) return json({ error: 'server not configured' }, 503);

  const url = new URL(context.request.url);
  const game = url.searchParams.get('game') ?? 'blaze-crown';

  const { data, error } = await supabase
    .from('tournaments')
    .select('slug, name, status, image_path, bracket_size, created_at, updated_at')
    .eq('game_slug', game)
    .order('created_at', { ascending: false })
    .limit(50);

  if (error) return json({ error: error.message }, 500);

  return json({
    tournaments: (data ?? []).map((t) => ({
      ...t,
      image_url: publicImageUrl(context.env, t.image_path),
    })),
  });
}

export async function onRequestPost(context: { request: Request; env: TournamentEnv }) {
  const auth = await requireLogin(context.request, context.env);
  if ('error' in auth) return auth.error;

  const supabase = adminClient(context.env);
  if (!supabase) return json({ error: 'server not configured' }, 503);

  const since = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();
  const { count, error: countErr } = await supabase
    .from('tournaments')
    .select('id', { count: 'exact', head: true })
    .eq('creator_user_id', auth.user.id)
    .gte('created_at', since);

  if (countErr) return json({ error: countErr.message }, 500);
  if ((count ?? 0) >= 10) {
    return json({ error: '1日あたりの作成上限（10件）に達しています' }, 429);
  }

  let body: { name?: string; game?: string };
  try {
    body = await context.request.json();
  } catch {
    return json({ error: 'invalid json' }, 400);
  }

  const name = body.name?.trim();
  if (!name || name.length > 80) {
    return json({ error: '大会名は1〜80文字で入力してください' }, 400);
  }

  const game_slug = body.game?.trim() || 'blaze-crown';
  const slug = randomSlug(12);

  const { data, error } = await supabase
    .from('tournaments')
    .insert({
      slug,
      name,
      game_slug,
      creator_user_id: auth.user.id,
    })
    .select('slug, name, status')
    .single();

  if (error) return json({ error: error.message }, 500);
  return json({ tournament: data }, 201);
}