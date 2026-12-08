export type TournamentStatus = 'draft' | 'locked' | 'finished';

export type TournamentParticipant = {
  id: string;
  seed_order: number;
  display_name: string;
};

export type TournamentMatch = {
  id: string;
  round: number;
  position: number;
  participant_a_id: string | null;
  participant_b_id: string | null;
  winner_participant_id: string | null;
};

export type TournamentMeta = {
  slug: string;
  name: string;
  status: TournamentStatus;
  bracket_size: number | null;
  image_url: string | null;
  created_at: string;
  updated_at: string;
  is_creator: boolean;
};

export type TournamentPayload = {
  tournament: TournamentMeta;
  participants: TournamentParticipant[];
  matches: TournamentMatch[];
};

export type TournamentListItem = {
  slug: string;
  name: string;
  status: TournamentStatus;
  image_url: string | null;
  bracket_size: number | null;
  created_at: string;
  updated_at: string;
};