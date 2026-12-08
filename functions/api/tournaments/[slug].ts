import { fetchTournamentPayload } from '../../lib/tournamentSerialize';
import {
  adminClient,
  getUserFromRequest,
  json,
  loadTournamentBySlug,
  requireCreator,
  requireLogin,
  type TournamentEnv,
} from '../../lib/tournamentsShared';

export async function onRequestGet(context: {
  request: Request;
  env: TournamentEnv;
  params: { slug: string };
}) {
  const supabase = adminClient(context.env);
  if (!supabase) return json({ error: 'server not configured' }, 503);

  const user = await getUserFromRequest(context.request, context.env);
  const result = await fetchTournamentPayload(supabase, context.env, context.params.slug, user?.id ?? null);
  if ('error' in result && result.error === 'not_found') {
    return json({ error: '大会が見つかりません' }, 404);
  }
  if ('error' in result) return json({ error: result.error }, 500);
  return json(result.payload);
}

type PatchBody = {
  name?: string;
  participants?: { display_name: string }[];
};

export async function onRequestPatch(context: {
  request: Request;
  env: TournamentEnv;
  params: { slug: string };
}) {
  const auth = await requireLogin(context.request, context.env);
  if ('error' in auth) return auth.error;

  const supabase = adminClient(context.env);
  if (!supabase) return json({ error: 'server not configured' }, 503);

  const loaded = await loadTournamentBySlug(supabase, context.params.slug);
  if ('error' in loaded) return loaded.error;
  const forbidden = requireCreator(loaded.tournament, auth.user.id);
  if (forbidden) return forbidden.error;

  if (loaded.tournament.status !== 'draft') {
    return json({ error: '確定後は参加者・大会名を変更できません' }, 400);
  }

  let body: PatchBody;
  try {
    body = await context.request.json();
  } catch {
    return json({ error: 'invalid json' }, 400);
  }

  if (body.name !== undefined) {
    const name = body.name.trim();
    if (!name || name.length > 80) {
      return json({ error: '大会名は1〜80文字で入力してください' }, 400);
    }
    const { error } = await supabase
      .from('tournaments')
      .update({ name, updated_at: new Date().toISOString() })
      .eq('id', loaded.tournament.id);
    if (error) return json({ error: error.message }, 500);
  }

  if (body.participants !== undefined) {
    if (body.participants.length < 2 || body.participants.length > 32) {
      return json({ error: '参加者は2〜32名です' }, 400);
    }
    const names = body.participants.map((p) => p.display_name?.trim()).filter(Boolean);
    if (names.length !== body.participants.length) {
      return json({ error: '参加者名を入力してください' }, 400);
    }
    if (names.some((n) => n.length > 32)) {
      return json({ error: '参加者名は32文字以内です' }, 400);
    }
    if (new Set(names).size !== names.length) {
      return json({ error: '参加者名が重複しています' }, 400);
    }

    await supabase.from('tournament_participants').delete().eq('tournament_id', loaded.tournament.id);
    const rows = names.map((display_name, seed_order) => ({
      tournament_id: loaded.tournament.id,
      seed_order,
      display_name,
    }));
    const { error } = await supabase.from('tournament_participants').insert(rows);
    if (error) return json({ error: error.message }, 500);
  }

  const result = await fetchTournamentPayload(supabase, context.env, context.params.slug, auth.user.id);
  if ('error' in result) return json({ error: result.error }, 500);
  return json(result.payload);
}