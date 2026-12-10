import { useCallback, useEffect, useState } from 'react';
import type { PageSubmissionCharacterLite, PageSubmissionRow, PageSubmissionStatus } from '../shared/types';
import { fetchPageSubmission, fetchPageSubmissions, patchPageSubmission } from './api';
import { pageSubmissionDocumentToHtml } from './documentToHtml';
import { DocumentPreview } from './DocumentPreview';
import { PreviewViewportSwitch, type PreviewViewport } from './PreviewViewportSwitch';
import { useAdminSession } from './useAdminSession';

const STATUS_LABEL: Record<PageSubmissionStatus, string> = {
  pending: '未確認',
  reviewed: '確認済み',
  rejected: '差し戻し',
};

function formatWhen(iso: string): string {
  try {
    return new Date(iso).toLocaleString('ja-JP');
  } catch {
    return iso;
  }
}

type AdminProps = {
  characters?: PageSubmissionCharacterLite[];
};

export default function PageSubmissionAdminApp({ characters = [] }: AdminProps) {
  const { session, accessToken, loading: authLoading, signInWithGoogle, signOut, supabase } =
    useAdminSession();
  const [filter, setFilter] = useState<PageSubmissionStatus | 'all'>('pending');
  const [rows, setRows] = useState<PageSubmissionRow[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [detail, setDetail] = useState<PageSubmissionRow | null>(null);
  const [reviewerNote, setReviewerNote] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [copyMessage, setCopyMessage] = useState<string | null>(null);
  const [previewViewport, setPreviewViewport] = useState<PreviewViewport>('desktop');

  async function copyDocumentHtml() {
    if (!detail) return;
    const html = pageSubmissionDocumentToHtml(detail.document, characters);
    try {
      await navigator.clipboard.writeText(html);
      setCopyMessage('HTMLをコピーしました');
    } catch {
      setCopyMessage('コピーに失敗しました');
    }
    window.setTimeout(() => setCopyMessage(null), 2000);
  }

  const loadList = useCallback(async () => {
    if (!accessToken) return;
    setLoading(true);
    setError(null);
    try {
      setRows(await fetchPageSubmissions(accessToken, filter));
    } catch (e) {
      setError(e instanceof Error ? e.message : '読み込みに失敗しました');
    } finally {
      setLoading(false);
    }
  }, [accessToken, filter]);

  useEffect(() => {
    void loadList();
  }, [loadList]);

  useEffect(() => {
    if (!accessToken || !selectedId) {
      setDetail(null);
      return;
    }
    void (async () => {
      try {
        const row = await fetchPageSubmission(accessToken, selectedId);
        setDetail(row);
        setReviewerNote(row.reviewer_note ?? '');
      } catch (e) {
        setError(e instanceof Error ? e.message : '詳細の取得に失敗しました');
      }
    })();
  }, [accessToken, selectedId]);

  async function updateStatus(status: PageSubmissionStatus) {
    if (!accessToken || !selectedId) return;
    setSaving(true);
    setError(null);
    try {
      const updated = await patchPageSubmission(accessToken, selectedId, {
        status,
        reviewer_note: reviewerNote.trim() || null,
      });
      setDetail(updated);
      await loadList();
    } catch (e) {
      setError(e instanceof Error ? e.message : '更新に失敗しました');
    } finally {
      setSaving(false);
    }
  }

  if (!supabase) {
    return <p className="ps-muted">Supabase が未設定のため管理画面を利用できません。</p>;
  }

  if (authLoading) {
    return <p className="ps-muted">読み込み中…</p>;
  }

  if (!session || !accessToken) {
    return (
      <div className="content-panel ps-admin-login">
        <p className="ps-lead">運営者用 Google アカウントでログインしてください（EVENT_ADMIN_EMAILS）。</p>
        <button type="button" className="btn-primary" onClick={() => void signInWithGoogle()}>
          Google でログイン
        </button>
      </div>
    );
  }

  return (
    <div className="ps-page ps-admin">
      <div className="ps-admin-toolbar content-panel">
        <p className="ps-admin-user m-0 text-sm text-[#666]">
          ログイン中: {session.user.email}
        </p>
        <div className="ps-admin-toolbar-actions">
          <label className="text-sm font-bold">
            表示
            <select
              className="ml-2 rounded border border-[#ccc] px-2 py-1 text-sm"
              value={filter}
              onChange={(e) => setFilter(e.target.value as PageSubmissionStatus | 'all')}
            >
              <option value="pending">未確認のみ</option>
              <option value="all">すべて</option>
              <option value="reviewed">確認済み</option>
              <option value="rejected">差し戻し</option>
            </select>
          </label>
          <button type="button" className="ps-btn" onClick={() => void loadList()} disabled={loading}>
            再読み込み
          </button>
          <button type="button" className="ps-btn ps-btn--ghost" onClick={() => void signOut()}>
            ログアウト
          </button>
        </div>
      </div>

      {error && <p className="ps-error">{error}</p>}

      <div className="ps-admin-layout">
        <div className="content-panel ps-admin-list">
          <h2 className="ps-section-title">提出一覧</h2>
          {loading && <p className="ps-muted">読み込み中…</p>}
          {!loading && rows.length === 0 && <p className="ps-muted">該当する提出はありません。</p>}
          <ul className="ps-admin-list-ul">
            {rows.map((row) => (
              <li key={row.id}>
                <button
                  type="button"
                  className={`ps-admin-list-item${selectedId === row.id ? ' ps-admin-list-item--active' : ''}`}
                  onClick={() => setSelectedId(row.id)}
                >
                  <span className={`ps-status-badge ps-status-badge--${row.status}`}>
                    {STATUS_LABEL[row.status]}
                  </span>
                  <span className="ps-admin-list-title">{row.document.title}</span>
                  <span className="ps-admin-list-meta">
                    {row.submitter_name} · {formatWhen(row.created_at)}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </div>

        <div className="content-panel ps-admin-detail">
          {!detail ? (
            <p className="ps-muted">左の一覧から提出を選択してください。</p>
          ) : (
            <>
              <div className="ps-admin-meta-row">
                <p className="ps-admin-meta m-0 text-sm text-[#666]">
                  提出者: {detail.submitter_name}（{detail.submitter_email}） /{' '}
                  {formatWhen(detail.created_at)}
                </p>
                <button type="button" className="ps-btn" onClick={() => void copyDocumentHtml()}>
                  HTMLをコピー
                </button>
                {copyMessage ? <span className="ps-admin-copy-status text-xs text-[#666]">{copyMessage}</span> : null}
              </div>
              <div className="ps-admin-preview-bar mt-4">
                <PreviewViewportSwitch value={previewViewport} onChange={setPreviewViewport} />
              </div>
              <DocumentPreview
                document={detail.document}
                viewport={previewViewport}
                characters={characters}
                className="mt-3"
              />
              <label className="ps-label mt-4 block">
                運営メモ（任意）
                <textarea
                  className="mt-1 w-full rounded border border-[#ccc] px-3 py-2 text-sm"
                  rows={3}
                  value={reviewerNote}
                  onChange={(e) => setReviewerNote(e.target.value)}
                  maxLength={2000}
                />
              </label>
              <div className="ps-admin-actions">
                <button
                  type="button"
                  className="btn-primary"
                  disabled={saving}
                  onClick={() => void updateStatus('reviewed')}
                >
                  確認済みにする
                </button>
                <button
                  type="button"
                  className="ps-btn"
                  disabled={saving}
                  onClick={() => void updateStatus('rejected')}
                >
                  差し戻し
                </button>
                <button
                  type="button"
                  className="ps-btn ps-btn--ghost"
                  disabled={saving}
                  onClick={() => void updateStatus('pending')}
                >
                  未確認に戻す
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}