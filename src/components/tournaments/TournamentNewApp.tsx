import { useState } from 'react';
import { useEventSession } from '../events/useEventSession';
import { createTournament } from '../../lib/tournamentApi';

type Props = {
  game: string;
  manageHrefBase: string;
  listHref: string;
};

export default function TournamentNewApp({ game, manageHrefBase, listHref }: Props) {
  const { accessToken, loading: authLoading, signInWithGoogle, supabase } = useEventSession();
  const [name, setName] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!supabase) {
    return (
      <p className="event-error">
        Supabase が未設定です（.env の PUBLIC_SUPABASE_* を確認してください）。
      </p>
    );
  }

  if (authLoading) return <p className="event-muted">読み込み中…</p>;

  if (!accessToken) {
    return (
      <div className="event-panel event-panel--hero">
        <p className="event-lead">Google ログインで大会を作成できます（作成者だけが編集できます）。</p>
        <button type="button" className="event-btn event-btn--primary" onClick={() => void signInWithGoogle()}>
          Google でログイン
        </button>
        <p className="event-muted" style={{ marginTop: '1rem' }}>
          <a href={listHref}>大会一覧へ</a>
        </p>
      </div>
    );
  }

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const { slug } = await createTournament(name.trim(), game, accessToken);
      window.location.href = `${manageHrefBase}?slug=${encodeURIComponent(slug)}`;
    } catch (err) {
      setError(err instanceof Error ? err.message : '作成に失敗しました');
      setBusy(false);
    }
  };

  return (
    <div className="tournament-shell">
      <form className="event-panel event-form" onSubmit={(e) => void submit(e)}>
        <h2 className="event-panel-title">新規大会</h2>
        <label>
          大会名
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            maxLength={80}
            required
            placeholder="例: ブレイズクラウン非公式杯 #1"
          />
        </label>
        <p className="event-muted">
          作成後に参加者・画像を登録し、トーナメント表を確定します。非公式大会である旨を参加者にも共有してください。
        </p>
        {error && <p className="event-error">{error}</p>}
        <div className="event-cta-row">
          <button type="submit" className="event-btn event-btn--primary" disabled={busy || !name.trim()}>
            {busy ? '作成中…' : '作成する'}
          </button>
          <a href={listHref} className="event-btn event-btn--ghost">
            一覧へ
          </a>
        </div>
      </form>
    </div>
  );
}