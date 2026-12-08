import type { SupabaseClient } from '@supabase/supabase-js';
import {
  computeBracketSize,
  initialRoundOneSides,
  listAllMatchCoords,
  nextMatchCoords,
  singleSidedWinner,
} from './tournamentBracket';

type MatchRow = {
  id: string;
  round: number;
  position: number;
  participant_a_id: string | null;
  participant_b_id: string | null;
  winner_participant_id: string | null;
};

export async function lockTournamentBracket(
  supabase: SupabaseClient,
  tournamentId: string,
): Promise<{ error?: string }> {
  const { data: parts, error: pErr } = await supabase
    .from('tournament_participants')
    .select('id, seed_order')
    .eq('tournament_id', tournamentId)
    .order('seed_order', { ascending: true });

  if (pErr) return { error: pErr.message };
  if (!parts?.length || parts.length < 2) {
    return { error: '参加者は2名以上必要です' };
  }
  if (parts.length > 32) return { error: '参加者は32名までです' };

  const bracketSize = computeBracketSize(parts.length);
  const orderedIds = parts.map((p) => p.id);
  const roundOne = initialRoundOneSides(orderedIds, bracketSize);

  await supabase.from('tournament_matches').delete().eq('tournament_id', tournamentId);

  const coords = listAllMatchCoords(bracketSize);
  const inserts = coords.map(({ round, position }) => {
    const base = {
      tournament_id: tournamentId,
      round,
      position,
      participant_a_id: null as string | null,
      participant_b_id: null as string | null,
      winner_participant_id: null as string | null,
    };
    if (round === 1) {
      const side = roundOne.get(position);
      if (side) {
        base.participant_a_id = side.a;
        base.participant_b_id = side.b;
      }
    }
    return base;
  });

  const { error: insErr } = await supabase.from('tournament_matches').insert(inserts);
  if (insErr) return { error: insErr.message };

  const { error: upErr } = await supabase
    .from('tournaments')
    .update({
      status: 'locked',
      bracket_size: bracketSize,
      updated_at: new Date().toISOString(),
    })
    .eq('id', tournamentId);

  if (upErr) return { error: upErr.message };

  await cascadeByesAndWinners(supabase, tournamentId, bracketSize);
  return {};
}

async function loadMatches(supabase: SupabaseClient, tournamentId: string) {
  const { data, error } = await supabase
    .from('tournament_matches')
    .select('id, round, position, participant_a_id, participant_b_id, winner_participant_id')
    .eq('tournament_id', tournamentId)
    .order('round', { ascending: true })
    .order('position', { ascending: true });
  if (error) throw new Error(error.message);
  return data ?? [];
}

function matchKey(round: number, position: number) {
  return `${round}:${position}`;
}

export async function cascadeByesAndWinners(
  supabase: SupabaseClient,
  tournamentId: string,
  bracketSize: number,
) {
  const rounds = Math.log2(bracketSize);
  let changed = true;
  while (changed) {
    changed = false;
    const matches = await loadMatches(supabase, tournamentId);
    const byKey = new Map(matches.map((m) => [matchKey(m.round, m.position), m]));

    for (const m of matches) {
      if (m.participant_a_id && m.participant_b_id) continue;
      const auto = singleSidedWinner(m.participant_a_id, m.participant_b_id);
      if (auto && m.winner_participant_id !== auto) {
        await setWinnerInternal(supabase, tournamentId, bracketSize, m, auto, byKey, true);
        changed = true;
        break;
      }
    }
  }

  const finalMatch = (await loadMatches(supabase, tournamentId)).find(
    (m) => m.round === rounds && m.position === 0,
  );
  if (finalMatch?.winner_participant_id) {
    await supabase
      .from('tournaments')
      .update({ status: 'finished', updated_at: new Date().toISOString() })
      .eq('id', tournamentId);
  }
}

async function clearDownstream(
  supabase: SupabaseClient,
  tournamentId: string,
  round: number,
  position: number,
) {
  const next = nextMatchCoords(round, position);
  if (!next) return;

  const { data: child } = await supabase
    .from('tournament_matches')
    .select('id, round, position, participant_a_id, participant_b_id, winner_participant_id')
    .eq('tournament_id', tournamentId)
    .eq('round', next.round)
    .eq('position', next.position)
    .maybeSingle();

  if (!child) return;

  const patch =
    next.side === 'a'
      ? {
          participant_a_id: null,
          winner_participant_id: null,
        }
      : {
          participant_b_id: null,
          winner_participant_id: null,
        };

  await supabase.from('tournament_matches').update(patch).eq('id', child.id);
  await clearDownstream(supabase, tournamentId, child.round, child.position);
}

async function setWinnerInternal(
  supabase: SupabaseClient,
  tournamentId: string,
  bracketSize: number,
  match: MatchRow,
  winnerId: string,
  byKey: Map<string, MatchRow>,
  skipClear: boolean,
) {
  if (!skipClear && match.winner_participant_id && match.winner_participant_id !== winnerId) {
    await clearDownstream(supabase, tournamentId, match.round, match.position);
  }

  await supabase
    .from('tournament_matches')
    .update({ winner_participant_id: winnerId })
    .eq('id', match.id);

  const next = nextMatchCoords(match.round, match.position);
  if (!next) return;

  const child = byKey.get(matchKey(next.round, next.position));
  if (!child) return;

  const patch =
    next.side === 'a' ? { participant_a_id: winnerId } : { participant_b_id: winnerId };
  await supabase.from('tournament_matches').update(patch).eq('id', child.id);
}

export async function setMatchWinner(
  supabase: SupabaseClient,
  tournamentId: string,
  bracketSize: number,
  matchId: string,
  winnerParticipantId: string,
): Promise<{ error?: string }> {
  const { data: match, error } = await supabase
    .from('tournament_matches')
    .select('id, round, position, participant_a_id, participant_b_id, winner_participant_id')
    .eq('id', matchId)
    .eq('tournament_id', tournamentId)
    .maybeSingle();

  if (error) return { error: error.message };
  if (!match) return { error: '試合が見つかりません' };

  const { participant_a_id: a, participant_b_id: b } = match;
  if (!a && !b) return { error: 'この試合は無効です' };
  if (winnerParticipantId !== a && winnerParticipantId !== b) {
    return { error: '勝者は対戦参加者のどちらかである必要があります' };
  }
  if (!a || !b) {
    return { error: 'バイの試合は自動で進みます' };
  }

  if (match.winner_participant_id && match.winner_participant_id !== winnerParticipantId) {
    await clearDownstream(supabase, tournamentId, match.round, match.position);
  }

  const matches = await loadMatches(supabase, tournamentId);
  const byKey = new Map(matches.map((m) => [matchKey(m.round, m.position), m]));
  await setWinnerInternal(
    supabase,
    tournamentId,
    bracketSize,
    match,
    winnerParticipantId,
    byKey,
    false,
  );

  await cascadeByesAndWinners(supabase, tournamentId, bracketSize);
  return {};
}