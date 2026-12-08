import { apiFetch } from './eventApi';
import type { TournamentListItem, TournamentPayload } from './tournamentTypes';

export function tournamentListUrl(game: string): string {
  return `/api/tournaments?game=${encodeURIComponent(game)}`;
}

export function tournamentSlugUrl(slug: string): string {
  return `/api/tournaments/${encodeURIComponent(slug)}`;
}

export function tournamentLockUrl(slug: string): string {
  return `${tournamentSlugUrl(slug)}/lock`;
}

export function tournamentImageUrl(slug: string): string {
  return `${tournamentSlugUrl(slug)}/image`;
}

export function tournamentMatchUrl(slug: string, matchId: string): string {
  return `${tournamentSlugUrl(slug)}/matches/${encodeURIComponent(matchId)}`;
}

export async function fetchTournamentList(game: string): Promise<TournamentListItem[]> {
  const data = await apiFetch<{ tournaments: TournamentListItem[] }>(tournamentListUrl(game));
  return data.tournaments;
}

export async function fetchTournament(slug: string, accessToken?: string | null): Promise<TournamentPayload> {
  return apiFetch<TournamentPayload>(tournamentSlugUrl(slug), { accessToken });
}

export async function createTournament(
  name: string,
  game: string,
  accessToken: string,
): Promise<{ slug: string }> {
  const data = await apiFetch<{ tournament: { slug: string } }>('/api/tournaments', {
    method: 'POST',
    accessToken,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name, game }),
  });
  return { slug: data.tournament.slug };
}

export async function saveTournamentDraft(
  slug: string,
  body: { name?: string; participants?: { display_name: string }[] },
  accessToken: string,
): Promise<TournamentPayload> {
  return apiFetch<TournamentPayload>(tournamentSlugUrl(slug), {
    method: 'PATCH',
    accessToken,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
}

export async function lockTournament(slug: string, accessToken: string): Promise<TournamentPayload> {
  return apiFetch<TournamentPayload>(tournamentLockUrl(slug), {
    method: 'POST',
    accessToken,
  });
}

export async function setMatchWinnerApi(
  slug: string,
  matchId: string,
  winnerParticipantId: string,
  accessToken: string,
): Promise<TournamentPayload> {
  return apiFetch<TournamentPayload>(tournamentMatchUrl(slug, matchId), {
    method: 'PATCH',
    accessToken,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ winner_participant_id: winnerParticipantId }),
  });
}

export async function uploadTournamentImage(
  slug: string,
  file: File,
  accessToken: string,
): Promise<TournamentPayload> {
  const form = new FormData();
  form.set('image', file);
  return apiFetch<TournamentPayload>(tournamentImageUrl(slug), {
    method: 'POST',
    accessToken,
    body: form,
  });
}