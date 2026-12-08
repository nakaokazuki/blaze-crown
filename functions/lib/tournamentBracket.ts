/** シングルエリミネーション用（8 / 16 / 32） */

export function computeBracketSize(participantCount: number): number {
  const n = Math.max(participantCount, 2);
  let size = 8;
  while (size < n) size *= 2;
  return Math.min(size, 32) as 8 | 16 | 32;
}

export function roundCount(bracketSize: number): number {
  return Math.log2(bracketSize);
}

export function matchesInRound(bracketSize: number, round: number): number {
  return bracketSize / 2 ** round;
}

export type BracketMatchCoords = { round: number; position: number };

export function listAllMatchCoords(bracketSize: number): BracketMatchCoords[] {
  const out: BracketMatchCoords[] = [];
  const rounds = roundCount(bracketSize);
  for (let round = 1; round <= rounds; round++) {
    const count = matchesInRound(bracketSize, round);
    for (let position = 0; position < count; position++) {
      out.push({ round, position });
    }
  }
  return out;
}

export function nextMatchCoords(
  round: number,
  position: number,
): { round: number; position: number; side: 'a' | 'b' } | null {
  const nextRound = round + 1;
  return {
    round: nextRound,
    position: Math.floor(position / 2),
    side: position % 2 === 0 ? 'a' : 'b',
  };
}

/** シード順 index → 初戦の (round=1) position と a/b */
export function seedSlotIndices(bracketSize: number, seedIndex: number): {
  matchPosition: number;
  side: 'a' | 'b';
} {
  const matchPosition = Math.floor(seedIndex / 2);
  const side = seedIndex % 2 === 0 ? 'a' : 'b';
  if (matchPosition >= bracketSize / 2) {
    throw new Error('seed index out of bracket');
  }
  return { matchPosition, side };
}

export type ParticipantSlot = string | null;

/** round=1 の participant_a/b ID を埋める（欠席スロットは null） */
export function initialRoundOneSides(
  orderedParticipantIds: string[],
  bracketSize: number,
): Map<number, { a: ParticipantSlot; b: ParticipantSlot }> {
  const slots: (string | null)[] = [];
  for (let i = 0; i < bracketSize; i++) {
    slots.push(orderedParticipantIds[i] ?? null);
  }
  const map = new Map<number, { a: ParticipantSlot; b: ParticipantSlot }>();
  for (let pos = 0; pos < bracketSize / 2; pos++) {
    map.set(pos, { a: slots[pos * 2] ?? null, b: slots[pos * 2 + 1] ?? null });
  }
  return map;
}

export function singleSidedWinner(
  a: ParticipantSlot,
  b: ParticipantSlot,
): ParticipantSlot {
  if (a && !b) return a;
  if (!a && b) return b;
  return null;
}