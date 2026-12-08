import { useCallback, useEffect, useState } from 'react';
import { fetchTournamentList } from '../../lib/tournamentApi';
import type { TournamentListItem } from '../../lib/tournamentTypes';

type Props = {
  game: string;
  newHref: string;
  viewHrefBase: string;
};

export default function TournamentListApp({ game, newHref, viewHrefBase }: Props) {
  const [items, setItems] = useState<TournamentListItem[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      setItems(await fetchTournamentList(game));
    } catch (e) {
      setError(e instanceof Error ? e.message : '読み込みに失敗しました');
    } finally {
      setLoading(false);
    }
  }, [game]);

  useEffect(() => {
    void load();
  }, [load]);

  return (
    <div className="tournament-shell">
      <div className="tournament-toolbar">
        <a href={newHref} className="event-btn event-btn--primary">
          大会を作成
        </a>
      </div>
      {loading && <p className="event-muted">読み込み中…</p>}
      {error && <p className="event-error">{error}</p>}
      {!loading && !error && items.length === 0 && (
        <p className="event-muted">まだ大会がありません。最初の大会を作成してください。</p>
      )}
      <ul className="tournament-list">
        {items.map((t) => (
          <li key={t.slug}>
            <a href={`${viewHrefBase}?slug=${encodeURIComponent(t.slug)}`} className="tournament-list-card">
              {t.image_url ? (
                <img src={t.image_url} alt="" width={96} height={96} className="tournament-list-thumb" />
              ) : (
                <div className="tournament-list-thumb tournament-list-thumb--placeholder" aria-hidden />
              )}
              <div className="tournament-list-body">
                <p className="tournament-list-name">{t.name}</p>
                <p className="event-muted tournament-list-meta">
                  {statusLabel(t.status)}
                  {t.bracket_size ? ` · ${t.bracket_size}枠` : ''}
                </p>
              </div>
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}

function statusLabel(status: TournamentListItem['status']): string {
  switch (status) {
    case 'draft':
      return '準備中';
    case 'locked':
      return '開催中';
    case 'finished':
      return '終了';
    default:
      return status;
  }
}