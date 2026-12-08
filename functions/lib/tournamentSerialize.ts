import type { SupabaseClient } from '@supabase/supabase-js';
import type { TournamentEnv } from './tournamentsShared';
import { publicImageUrl } from './tournamentsShared';

export async function fetchTournamentPayload(
  supabase: SupabaseClient,
  env: TournamentEnv,
  slug: string,
  viewerUserId: string | null,
) {
  const { data: tournament, error: tErr } = await supabase
    .from('tournaments')
    .select('*')
    .eq('slug', slug)
    .maybeSingle();

  if (tErr) return { error: tErr.message };
  if (!tournament) return { error: 'not_found' as const };

  const { data: participants, error: pErr } = await supabase
    .from('tournament_participants')
    .select('id, seed_order, display_name')
    .eq('tournament_id', tournament.id)
    .order('seed_order', { ascending: true });

  if (pErr) return { error: pErr.message };

  const { data: matches, error: mErr } = await supabase
    .from('tournament_matches')
    .select(
      'id, round, position, participant_a_id, participant_b_id, winner_participant_id',
    )
    .eq('tournament_id', tournament.id)
    .order('round', { ascending: true })
    .order('position', { ascending: true });

  if (mErr) return { error: mErr.message };

  const isCreator = viewerUserId === tournament.creator_user_id;

  return {
    payload: {
      tournament: {
        slug: tournament.slug,
        name: tournament.name,
        status: tournament.status,
        bracket_size: tournament.bracket_size,
        image_url: publicImageUrl(env, tournament.image_path),
        created_at: tournament.created_at,
        updated_at: tournament.updated_at,
        is_creator: isCreator,
      },
      participants: participants ?? [],
      matches: matches ?? [],
    },
  };
}