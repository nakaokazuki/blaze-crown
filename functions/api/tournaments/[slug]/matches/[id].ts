import { setMatchWinner } from '../../../../lib/tournamentService';
import { fetchTournamentPayload } from '../../../../lib/tournamentSerialize';
import {
  adminClient,
  json,
  loadTournamentBySlug,
  requireCreator,
  requireLogin,
  type TournamentEnv,
} from '../../../../lib/tournamentsShared';

type Body = { winner_participant_id?: string };

export async function onRequestPatch(context: {
  request: Request;
  env: TournamentEnv;
  params: { slug: string; id: string };
}) {
  const auth = await requireLogin(context.request, context.env);
  if ('error' in auth) return auth.error;

  const supabase = adminClient(context.env);
  if (!supabase) return json({ error: 'server not configured' }, 503);

  const loaded = await loadTournamentBySlug(supabase, context.params.slug);
  if ('error' in loaded) return loaded.error;
  const forbidden = requireCreator(loaded.tournament, auth.user.id);
  if (forbidden) return forbidden.error;

  if (loaded.tournament.status === 'draft') {
    return json({ error: '先にトーナメント表を確定してください' }, 400);
  }
  if (!loaded.tournament.bracket_size) {
    return json({ error: 'ブラケットが未設定です' }, 400);
  }

  let body: Body;
  try {
    body = await context.request.json();
  } catch {
    return json({ error: 'invalid json' }, 400);
  }

  const winnerId = body.winner_participant_id?.trim();
  if (!winnerId) return json({ error: '勝者を指定してください' }, 400);

  const result = await setMatchWinner(
    supabase,
    loaded.tournament.id,
    loaded.tournament.bracket_size,
    context.params.id,
    winnerId,
  );
  if (result.error) return json({ error: result.error }, 400);

  const payload = await fetchTournamentPayload(supabase, context.env, context.params.slug, auth.user.id);
  if ('error' in payload) return json({ error: payload.error }, 500);
  return json(payload.payload);
}