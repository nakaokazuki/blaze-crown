import type { TournamentMatch, TournamentParticipant } from '../../lib/tournamentTypes';

/** 一覧が空のときの見本（クリック不可・API 非連携） */
export const TOURNAMENT_LIST_EXAMPLE = {
  name: '非公式フレンドリー杯（表示例）',
  statusLabel: '開催中',
  bracketSize: 8 as const,
};

const P = {
  lumina: 'ex-lumina',
  dan: 'ex-dan',
  frei: 'ex-frei',
  tsubaki: 'ex-tsubaki',
  murasame: 'ex-murasame',
  noel: 'ex-noel',
  leonis: 'ex-leonis',
  zaphiel: 'ex-zaphiel',
} as const;

export const exampleParticipants: TournamentParticipant[] = [
  { id: P.lumina, seed_order: 0, display_name: 'ルミナ' },
  { id: P.dan, seed_order: 1, display_name: 'ダン' },
  { id: P.frei, seed_order: 2, display_name: 'フレイ' },
  { id: P.tsubaki, seed_order: 3, display_name: 'ツバキ' },
  { id: P.murasame, seed_order: 4, display_name: 'ムラサメ' },
  { id: P.noel, seed_order: 5, display_name: 'ノエル' },
  { id: P.leonis, seed_order: 6, display_name: 'レオニス' },
  { id: P.zaphiel, seed_order: 7, display_name: 'ザフィール' },
];

export const exampleMatches: TournamentMatch[] = [
  {
    id: 'ex-m1',
    round: 1,
    position: 0,
    participant_a_id: P.lumina,
    participant_b_id: P.dan,
    winner_participant_id: P.lumina,
  },
  {
    id: 'ex-m2',
    round: 1,
    position: 1,
    participant_a_id: P.frei,
    participant_b_id: P.tsubaki,
    winner_participant_id: P.frei,
  },
  {
    id: 'ex-m3',
    round: 1,
    position: 2,
    participant_a_id: P.murasame,
    participant_b_id: P.noel,
    winner_participant_id: P.murasame,
  },
  {
    id: 'ex-m4',
    round: 1,
    position: 3,
    participant_a_id: P.leonis,
    participant_b_id: P.zaphiel,
    winner_participant_id: P.leonis,
  },
  {
    id: 'ex-m5',
    round: 2,
    position: 0,
    participant_a_id: P.lumina,
    participant_b_id: P.frei,
    winner_participant_id: P.lumina,
  },
  {
    id: 'ex-m6',
    round: 2,
    position: 1,
    participant_a_id: P.murasame,
    participant_b_id: P.leonis,
    winner_participant_id: P.murasame,
  },
  {
    id: 'ex-m7',
    round: 3,
    position: 0,
    participant_a_id: P.lumina,
    participant_b_id: P.murasame,
    winner_participant_id: P.lumina,
  },
];