import { lockTournamentBracket } from '../../../lib/tournamentService';
import { fetchTournamentPayload } from '../../../lib/tournamentSerialize';
import {
  adminClient,
  json,
  loadTournamentBySlug,
  requireCreator,
  requireLogin,
  type TournamentEnv,
} from '../../../lib/tournamentsShared';

export async function onRequestPost(context: {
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
    return json({ error: 'すでにトーナメント表は確定しています' }, 400);
  }

  const locked = await lockTournamentBracket(supabase, loaded.tournament.id);
  if (locked.error) return json({ error: locked.error }, 400);

  const result = await fetchTournamentPayload(supabase, context.env, context.params.slug, auth.user.id);
  if ('error' in result) return json({ error: result.error }, 500);
  return json(result.payload);
}