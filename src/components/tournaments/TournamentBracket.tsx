import type { TournamentMatch, TournamentParticipant } from '../../lib/tournamentTypes';

type Props = {
  bracketSize: number;
  participants: TournamentParticipant[];
  matches: TournamentMatch[];
  editable: boolean;
  onPickWinner?: (matchId: string, winnerParticipantId: string) => void;
  busyMatchId?: string | null;
};

function nameById(participants: TournamentParticipant[], id: string | null): string {
  if (!id) return '—';
  return participants.find((p) => p.id === id)?.display_name ?? '—';
}

function roundLabel(round: number, totalRounds: number): string {
  if (round === totalRounds) return '決勝';
  if (round === totalRounds - 1) return '準決勝';
  return `R${round}`;
}

export default function TournamentBracket({
  bracketSize,
  participants,
  matches,
  editable,
  onPickWinner,
  busyMatchId,
}: Props) {
  const totalRounds = Math.log2(bracketSize);
  const rounds = Array.from({ length: totalRounds }, (_, i) => i + 1);

  return (
    <div className="tournament-bracket-scroll">
      <div
        className="tournament-bracket"
        style={{ '--tournament-rounds': totalRounds } as React.CSSProperties}
      >
        {rounds.map((round) => {
          const roundMatches = matches
            .filter((m) => m.round === round)
            .sort((a, b) => a.position - b.position);
          return (
            <div key={round} className="tournament-bracket-round">
              <p className="tournament-bracket-round-label">{roundLabel(round, totalRounds)}</p>
              <div className="tournament-bracket-round-matches">
                {roundMatches.map((m) => {
                  const aName = nameById(participants, m.participant_a_id);
                  const bName = nameById(participants, m.participant_b_id);
                  const hasBoth = Boolean(m.participant_a_id && m.participant_b_id);
                  const winner = m.winner_participant_id;
                  const busy = busyMatchId === m.id;

                  return (
                    <div
                      key={m.id}
                      className="tournament-match-card"
                      aria-label={`${roundLabel(round, totalRounds)} ${m.position + 1}試合目`}
                    >
                      <SlotRow
                        label={aName}
                        isWinner={winner === m.participant_a_id}
                        canPick={editable && hasBoth && !!m.participant_a_id}
                        onPick={() =>
                          m.participant_a_id && onPickWinner?.(m.id, m.participant_a_id)
                        }
                        disabled={busy}
                      />
                      <SlotRow
                        label={bName}
                        isWinner={winner === m.participant_b_id}
                        canPick={editable && hasBoth && !!m.participant_b_id}
                        onPick={() =>
                          m.participant_b_id && onPickWinner?.(m.id, m.participant_b_id)
                        }
                        disabled={busy}
                      />
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function SlotRow({
  label,
  isWinner,
  canPick,
  onPick,
  disabled,
}: {
  label: string;
  isWinner: boolean;
  canPick: boolean;
  onPick: () => void;
  disabled: boolean;
}) {
  if (canPick) {
    return (
      <button
        type="button"
        className={`tournament-match-slot tournament-match-slot--btn${isWinner ? ' is-winner' : ''}`}
        onClick={onPick}
        disabled={disabled}
      >
        {label}
      </button>
    );
  }
  return (
    <div
      className={`tournament-match-slot${isWinner ? ' is-winner' : ''}${label === '—' ? ' is-empty' : ''}`}
    >
      {label === '—' ? 'BYE' : label}
    </div>
  );
}