import { useCallback, useEffect, useMemo, useState } from 'react';
import { useEventSession } from '../events/useEventSession';
import {
  fetchTournament,
  lockTournament,
  saveTournamentDraft,
  setMatchWinnerApi,
  uploadTournamentImage,
} from '../../lib/tournamentApi';
import type { TournamentPayload } from '../../lib/tournamentTypes';
import TournamentBracket from './TournamentBracket';

type Props = {
  slug: string | null;
  listHref: string;
  viewHrefBase: string;
  editableOnly?: boolean;
};

export default function TournamentDetailApp({
  slug,
  listHref,
  viewHrefBase,
  editableOnly = false,
}: Props) {
  const { accessToken, loading: authLoading, signInWithGoogle, supabase } = useEventSession();
  const [data, setData] = useState<TournamentPayload | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [busyMatchId, setBusyMatchId] = useState<string | null>(null);

  const [draftName, setDraftName] = useState('');
  const [draftParticipantsText, setDraftParticipantsText] = useState('');

  const load = useCallback(async () => {
    if (!slug) {
      setLoading(false);
      setError('大会が指定されていません（URL に ?slug= を付けてください）');
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const payload = await fetchTournament(slug, accessToken);
      setData(payload);
      if (payload.tournament.status === 'draft') {
        setDraftName(payload.tournament.name);
        setDraftParticipantsText(payload.participants.map((p) => p.display_name).join('\n'));
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : '読み込みに失敗しました');
      setData(null);
    } finally {
      setLoading(false);
    }
  }, [slug, accessToken]);

  useEffect(() => {
    if (!authLoading) void load();
  }, [load, authLoading]);

  const isCreator = data?.tournament.is_creator ?? false;
  const canEdit = isCreator && data?.tournament.status === 'draft';
  const canReport = isCreator && data?.tournament.status !== 'draft' && !!data?.tournament.bracket_size;

  const shareUrl = useMemo(() => {
    if (!slug || typeof window === 'undefined') return '';
    const u = new URL(window.location.href);
    u.searchParams.set('slug', slug);
    u.pathname = u.pathname.replace(/\/manage\/?$/, '/view/');
    return u.toString();
  }, [slug]);

  if (!slug) {
    return <p className="event-error">URL に ?slug= を指定してください。</p>;
  }

  if (loading || authLoading) return <p className="event-muted">読み込み中…</p>;
  if (error && !data) return <p className="event-error">{error}</p>;
  if (!data) return null;

  if (editableOnly && !authLoading && !accessToken) {
    return (
      <div className="event-panel event-panel--hero">
        <p className="event-lead">大会を編集するには、作成時と同じ Google アカウントでログインしてください。</p>
        <button type="button" className="event-btn event-btn--primary" onClick={() => void signInWithGoogle()}>
          Google でログイン
        </button>
      </div>
    );
  }

  if (editableOnly && !authLoading && accessToken && data && !isCreator) {
    return (
      <div className="event-panel">
        <p className="event-error">このページは作成者専用です。</p>
        <p>
          <a href={`${viewHrefBase}?slug=${encodeURIComponent(slug)}`}>公開ページを見る</a>
        </p>
      </div>
    );
  }

  const saveDraft = async () => {
    if (!accessToken || !canEdit) return;
    setBusy(true);
    setError(null);
    const names = draftParticipantsText
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter(Boolean);
    try {
      const payload = await saveTournamentDraft(
        slug,
        { name: draftName.trim(), participants: names.map((display_name) => ({ display_name })) },
        accessToken,
      );
      setData(payload);
    } catch (e) {
      setError(e instanceof Error ? e.message : '保存に失敗しました');
    } finally {
      setBusy(false);
    }
  };

  const onLock = async () => {
    if (!accessToken || !canEdit) return;
    if (!window.confirm('トーナメント表を確定します。参加者の変更はできなくなります。')) return;
    setBusy(true);
    setError(null);
    const names = draftParticipantsText
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter(Boolean);
    try {
      await saveTournamentDraft(
        slug,
        { name: draftName.trim(), participants: names.map((display_name) => ({ display_name })) },
        accessToken,
      );
      const payload = await lockTournament(slug, accessToken);
      setData(payload);
    } catch (e) {
      setError(e instanceof Error ? e.message : '確定に失敗しました');
    } finally {
      setBusy(false);
    }
  };

  const onImage = async (file: File | null) => {
    if (!file || !accessToken || !canEdit) return;
    setBusy(true);
    setError(null);
    try {
      const payload = await uploadTournamentImage(slug, file, accessToken);
      setData(payload);
    } catch (e) {
      setError(e instanceof Error ? e.message : '画像のアップロードに失敗しました');
    } finally {
      setBusy(false);
    }
  };

  const onPickWinner = async (matchId: string, winnerParticipantId: string) => {
    if (!accessToken || !canReport) return;
    setBusyMatchId(matchId);
    setError(null);
    try {
      const payload = await setMatchWinnerApi(slug, matchId, winnerParticipantId, accessToken);
      setData(payload);
    } catch (e) {
      setError(e instanceof Error ? e.message : '勝敗の保存に失敗しました');
    } finally {
      setBusyMatchId(null);
    }
  };

  const { tournament, participants, matches } = data;

  return (
    <div className="tournament-shell">
      <header className="tournament-detail-header">
        {tournament.image_url ? (
          <img src={tournament.image_url} alt="" width={120} height={120} className="tournament-detail-image" />
        ) : (
          <div className="tournament-detail-image tournament-detail-image--placeholder" aria-hidden />
        )}
        <div>
          <h1 className="tournament-detail-title">{tournament.name}</h1>
          <p className="event-muted">
            {statusJa(tournament.status)}
            {tournament.bracket_size ? ` · ${tournament.bracket_size}枠` : ''}
          </p>
          {isCreator && shareUrl && (
            <p className="tournament-share">
              共有URL:{' '}
              <a href={shareUrl} className="tournament-share-link">
                {shareUrl}
              </a>
            </p>
          )}
        </div>
      </header>

      {error && <p className="event-error">{error}</p>}

      {canEdit && (
        <section className="event-panel event-panel--wide">
          <h2 className="event-panel-title">大会の準備（作成者のみ）</h2>
          {!accessToken ? (
            <>
              <p className="event-muted">編集するにはログインしてください。</p>
              <button type="button" className="event-btn event-btn--primary" onClick={() => void signInWithGoogle()}>
                Google でログイン
              </button>
            </>
          ) : (
            <div className="event-form">
              <label>
                大会名
                <input
                  type="text"
                  value={draftName}
                  onChange={(e) => setDraftName(e.target.value)}
                  maxLength={80}
                />
              </label>
              <label>
                参加者（1行1名・2〜32名・登録順がシード）
                <textarea
                  value={draftParticipantsText}
                  onChange={(e) => setDraftParticipantsText(e.target.value)}
                  rows={8}
                  className="tournament-participants-textarea"
                />
              </label>
              <label>
                大会画像（任意）
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  disabled={busy}
                  onChange={(e) => void onImage(e.target.files?.[0] ?? null)}
                />
              </label>
              <div className="event-cta-row">
                <button type="button" className="event-btn event-btn--secondary" disabled={busy} onClick={() => void saveDraft()}>
                  下書き保存
                </button>
                <button type="button" className="event-btn event-btn--primary" disabled={busy} onClick={() => void onLock()}>
                  トーナメント表を確定
                </button>
              </div>
            </div>
          )}
        </section>
      )}

      {tournament.status === 'draft' && !canEdit && (
        <p className="event-muted event-panel">この大会はまだ準備中です。</p>
      )}

      {tournament.bracket_size && matches.length > 0 && (
        <section className="event-panel event-panel--wide">
          <h2 className="event-panel-title">トーナメント表</h2>
          {canReport ? (
            <p className="event-muted">対戦カードの名前をタップして勝者を記録します（作成者のみ）。</p>
          ) : (
            <p className="event-muted">閲覧専用です。</p>
          )}
          <TournamentBracket
            bracketSize={tournament.bracket_size}
            participants={participants}
            matches={matches}
            editable={Boolean(canReport && accessToken)}
            onPickWinner={(matchId, winnerId) => void onPickWinner(matchId, winnerId)}
            busyMatchId={busyMatchId}
          />
        </section>
      )}

      <p className="event-muted tournament-back">
        <a href={listHref}>大会一覧へ</a>
      </p>
    </div>
  );
}

function statusJa(status: TournamentPayload['tournament']['status']): string {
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
